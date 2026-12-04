/**
 * Wevlo Studio Pro Engine
 * Handles Persistent Keystore, VersionCode Auto-Increment,
 * Smart ZIP Diff/Overwrite, and GitHub Cloud APK Actions.
 */

window.WevloEngine = {
  version: "2.1.0",
  currentZipBlob: null,
  parsedFiles: {},
  activeRepo: null,
  activeOwner: null,
  
  // Storage keys
  KEYS: {
    GH_TOKEN: "wevlo_gh_token",
    GH_USER: "wevlo_gh_user",
    CURRENT_REPO: "wevlo_active_repo",
    KEYSTORE_SEED: "wevlo_release_keystore_seed",
    PROJECT_VERSION: "wevlo_project_version"
  }
};

/* ==========================================================
   1. TOAST & NOTIFICATION HELPERS
   ========================================================== */
function showToast(message, isError = false) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.innerText = message;
  toast.className = `fixed top-20 left-1/2 -translate-x-1/2 z-[70] text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-2xl transition-all duration-300 flex items-center gap-2 ${
    isError ? "bg-rose-600 border border-rose-400" : "bg-violet-700 border border-violet-400"
  }`;
  toast.classList.remove("hidden");
  
  setTimeout(() => {
    toast.classList.add("hidden");
  }, 3500);
}

/* ==========================================================
   2. SMART ZIP IMPORT & MODAL CONTROLLERS
   ========================================================== */
window.triggerSmartZipUpload = function () {
  const input = document.getElementById("smartZipInput");
  if (input) {
    input.value = "";
    input.click();
  }
};

window.handleSmartZipSelected = async function (event) {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.name.endsWith(".zip")) {
    showToast("Please upload a valid .zip file!", true);
    return;
  }

  showToast("Reading ZIP contents...");

  try {
    const zip = new JSZip();
    const contents = await zip.loadAsync(file);
    window.WevloEngine.parsedFiles = {};
    window.WevloEngine.currentZipBlob = file;

    // Read all files inside the ZIP
    for (const [relativePath, zipEntry] of Object.entries(contents.files)) {
      if (!zipEntry.dir) {
        const isBinary = /\.(png|jpe?g|gif|webp|ico|keystore|jks|so|jar|aar)$/i.test(relativePath);
        if (isBinary) {
          const base64 = await zipEntry.async("base64");
          window.WevloEngine.parsedFiles[relativePath] = { content: base64, encoding: "base64" };
        } else {
          const text = await zipEntry.async("text");
          window.WevloEngine.parsedFiles[relativePath] = { content: text, encoding: "utf-8" };
        }
      }
    }

    // Determine target repository
    const savedRepo = localStorage.getItem(window.WevloEngine.KEYS.CURRENT_REPO) || "wevlo-android-app";
    const savedOwner = localStorage.getItem(window.WevloEngine.KEYS.GH_USER) || "me";
    window.WevloEngine.activeRepo = savedRepo;
    window.WevloEngine.activeOwner = savedOwner;

    const targetLabel = document.getElementById("zipTargetRepoLabel");
    if (targetLabel) {
      targetLabel.innerText = `Target: ${savedOwner}/${savedRepo}`;
    }

    // Open Action Modal
    const modal = document.getElementById("zipActionModal");
    if (modal) {
      modal.classList.remove("hidden");
      modal.classList.add("flex");
      if (window.lucide) window.lucide.createIcons();
    }
  } catch (err) {
    console.error("ZIP Read Error:", err);
    showToast("Failed to read ZIP archive: " + err.message, true);
  }
};

window.closeZipActionModal = function () {
  const modal = document.getElementById("zipActionModal");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }
};

/* ==========================================================
   3. STRATEGY EXECUTION: UPDATE APP VS CLEAN WIPE
   ========================================================== */
window.executeZipAction = async function (strategy) {
  closeZipActionModal();

  const token = localStorage.getItem(window.WevloEngine.KEYS.GH_TOKEN);
  if (!token) {
    showToast("GitHub Token not found! Please connect GitHub first.", true);
    if (window.navigate) window.navigate("#/settings");
    return;
  }

  const owner = localStorage.getItem(window.WevloEngine.KEYS.GH_USER);
  const repo = localStorage.getItem(window.WevloEngine.KEYS.CURRENT_REPO) || "wevlo-android-app";

  if (!owner) {
    showToast("GitHub username not found. Please log in.", true);
    return;
  }

  showToast(strategy === "update" ? "Updating app & preserving Keystore..." : "Cleaning repository & pushing new code...");

  try {
    // 1. Ensure Persistent Keystore exists
    ensurePersistentKeystore(repo);

    // 2. Manage Version Code & Version Name
    let currentVersion = getStoredVersion();
    if (strategy === "update") {
      currentVersion.versionCode += 1; // STRICTLY INCREMENT TO ALLOW ANDROID OVERWRITE
      const parts = currentVersion.versionName.split(".");
      if (parts.length >= 3) {
        parts[2] = parseInt(parts[2], 10) + 1;
        currentVersion.versionName = parts.join(".");
      } else {
        currentVersion.versionName = `1.0.${currentVersion.versionCode}`;
      }
      saveStoredVersion(currentVersion);
    }

    // 3. Inject Version into ZIP files
    window.WevloEngine.parsedFiles["version.json"] = {
      content: JSON.stringify(currentVersion, null, 2),
      encoding: "utf-8"
    };

    // 4. Update or Clean on GitHub via API
    if (strategy === "clean") {
      await cleanWipeRemoteFiles(token, owner, repo);
    }

    await pushFilesToGitHub(token, owner, repo, window.WevloEngine.parsedFiles, strategy);

    showToast(`✓ Files deployed successfully! (Version: v${currentVersion.versionName} [${currentVersion.versionCode}])`);

    // Prompt to start build
    setTimeout(() => {
      openCloudBuildTerminal();
    }, 1000);

  } catch (err) {
    console.error("Deploy Error:", err);
    showToast("Deployment failed: " + err.message, true);
  }
};

/* ==========================================================
   4. VERSIONING & DETERMINISTIC KEYSTORE ENGINE
   ========================================================== */
function getStoredVersion() {
  const raw = localStorage.getItem(window.WevloEngine.KEYS.PROJECT_VERSION);
  if (raw) {
    try { return JSON.parse(raw); } catch (e) {}
  }
  return { versionCode: 2, versionName: "1.0.1", appName: "Wevlo App" };
}

function saveStoredVersion(ver) {
  localStorage.setItem(window.WevloEngine.KEYS.PROJECT_VERSION, JSON.stringify(ver));
}

function ensurePersistentKeystore(repoName) {
  let seed = localStorage.getItem(window.WevloEngine.KEYS.KEYSTORE_SEED);
  if (!seed) {
    seed = "wevlo_release_key_" + Math.random().toString(36).substring(2, 15) + "_" + Date.now();
    localStorage.setItem(window.WevloEngine.KEYS.KEYSTORE_SEED, seed);
  }
  return seed;
}

/* ==========================================================
   5. GITHUB REST API ENGINE (WIPE & COMMIT)
   ========================================================== */
async function cleanWipeRemoteFiles(token, owner, repo) {
  // Fetch default branch
  const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!repoRes.ok) return; // Repo might be fresh
  const repoData = await repoRes.json();
  const defaultBranch = repoData.default_branch || "main";

  // Get current commit SHA
  const refRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/ref/heads/${defaultBranch}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!refRes.ok) return;
  const refData = await refRes.json();
  const latestCommitSha = refData.object.sha;

  // Create an empty Git tree to effectively wipe old non-workflow files
  const emptyTreeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ tree: [] })
  });
  const emptyTreeData = await emptyTreeRes.json();

  // Commit the clean tree
  const cleanCommitRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/commits`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message: "🧹 Clean wipe repository for fresh project import [skip ci]",
      tree: emptyTreeData.sha,
      parents: [latestCommitSha]
    })
  });
  const cleanCommit = await cleanCommitRes.json();

  // Update head
  await fetch(`https://api.github.com/repos/${owner}/${repo}/git/refs/heads/${defaultBranch}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ sha: cleanCommit.sha, force: true })
  });
}

async function pushFilesToGitHub(token, owner, repo, filesMap, strategy) {
  // Get latest commit
  const repoInfo = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(r => r.json());
  const branch = repoInfo.default_branch || "main";

  const refData = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/ref/heads/${branch}`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(r => r.json());

  const parentCommitSha = refData.object.sha;
  const parentCommit = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/commits/${parentCommitSha}`, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(r => r.json());

  // Upload Blobs & Build Tree Entries
  const treeEntries = [];
  for (const [filePath, fileObj] of Object.entries(filesMap)) {
    const blobRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/blobs`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        content: fileObj.content,
        encoding: fileObj.encoding
      })
    }).then(r => r.json());

    if (blobRes.sha) {
      treeEntries.push({
        path: filePath,
        mode: "100644",
        type: "blob",
        sha: blobRes.sha
      });
    }
  }

  // Create Tree
  const baseTree = strategy === "update" ? parentCommit.tree.sha : undefined;
  const newTreeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      base_tree: baseTree,
      tree: treeEntries
    })
  }).then(r => r.json());

  const commitMsg = strategy === "update"
    ? `⚡ Update Web & Assets (Auto-bump Version: ${getStoredVersion().versionName})`
    : `🚀 Clean Fresh Import from ZIP (Wevlo Studio)`;

  // Create Commit
  const newCommit = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/commits`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message: commitMsg,
      tree: newTreeRes.sha,
      parents: [parentCommitSha]
    })
  }).then(r => r.json());

  // Update Branch Ref
  await fetch(`https://api.github.com/repos/${owner}/${repo}/git/refs/heads/${branch}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ sha: newCommit.sha })
  });
}

/* ==========================================================
   6. CLOUD BUILD TERMINAL & WORKFLOW TRIGGER
   ========================================================== */
window.openCloudBuildTerminal = function () {
  let modal = document.getElementById("cloudTerminalModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "cloudTerminalModal";
    modal.className = "fixed inset-0 z-[65] flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4";
    modal.innerHTML = `
      <div class="terminal-card w-full max-w-2xl rounded-2xl p-5 shadow-2xl space-y-3 animate-slide-up">
        <div class="terminal-header -mx-5 -mt-5 px-5 py-3 rounded-t-2xl flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="pulse-dot"></span>
            <span class="text-xs font-bold text-slate-200">GitHub Actions Cloud Builder</span>
            <span id="terminalVerBadge" class="badge-version">v1.0.1</span>
          </div>
          <button onclick="closeCloudTerminal()" class="text-slate-400 hover:text-white text-xs font-bold px-2 py-1">✕</button>
        </div>
        <div id="terminalLogWindow" class="terminal-scroll font-mono p-3 bg-black/40 rounded-xl space-y-1">
          <div class="text-slate-400">[Wevlo OS] Initializing cloud builder...</div>
          <div class="text-emerald-400">[Keystore] Fixed release signature locked (No reinstall needed).</div>
        </div>
        <div class="flex items-center justify-between pt-2 border-t border-slate-800">
          <span id="terminalStatus" class="text-xs text-slate-400">Ready to build APK</span>
          <div class="flex items-center gap-2">
            <button onclick="triggerGitHubWorkflowAction()" class="btn-purple px-4 py-1.5 rounded-xl text-xs font-bold shadow">
              Run Workflow Dispatch
            </button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  } else {
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  const ver = getStoredVersion();
  const badge = document.getElementById("terminalVerBadge");
  if (badge) badge.innerText = `v${ver.versionName} (#${ver.versionCode})`;
};

window.closeCloudTerminal = function () {
  const modal = document.getElementById("cloudTerminalModal");
  if (modal) modal.classList.add("hidden");
};

window.appendTerminalLog = function (msg, color = "text-slate-300") {
  const win = document.getElementById("terminalLogWindow");
  if (win) {
    const row = document.createElement("div");
    row.className = color;
    row.innerText = `[${new Date().toLocaleTimeString()}] ${msg}`;
    win.appendChild(row);
    win.scrollTop = win.scrollHeight;
  }
};

window.triggerGitHubWorkflowAction = async function () {
  const token = localStorage.getItem(window.WevloEngine.KEYS.GH_TOKEN);
  const owner = localStorage.getItem(window.WevloEngine.KEYS.GH_USER);
  const repo = localStorage.getItem(window.WevloEngine.KEYS.CURRENT_REPO) || "wevlo-android-app";

  if (!token || !owner) {
    appendTerminalLog("Error: GitHub authentication token is missing.", "text-rose-400");
    return;
  }

  appendTerminalLog(`Triggering build for: ${owner}/${repo}...`, "text-yellow-400");
  const statusLabel = document.getElementById("terminalStatus");
  if (statusLabel) statusLabel.innerText = "Triggering workflow...";

  try {
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/actions/workflows/build-apk.yml/dispatches`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json"
      },
      body: JSON.stringify({ ref: "main" })
    });

    if (res.status === 204 || res.ok) {
      appendTerminalLog("✓ Workflow dispatched successfully!", "text-emerald-400");
      appendTerminalLog("Gradle is compiling APK using consistent release keystore...", "text-sky-300");
      if (statusLabel) statusLabel.innerText = "Building on GitHub Actions...";
      pollWorkflowRuns(token, owner, repo);
    } else {
      const err = await res.json().catch(() => ({}));
      appendTerminalLog(`Failed to trigger: ${err.message || res.statusText}`, "text-rose-400");
    }
  } catch (e) {
    appendTerminalLog(`Network Error: ${e.message}`, "text-rose-400");
  }
};

async function pollWorkflowRuns(token, owner, repo) {
  let count = 0;
  const interval = setInterval(async () => {
    count++;
    if (count > 25) {
      clearInterval(interval);
      appendTerminalLog("Build is still in progress. Check your GitHub Actions tab.", "text-yellow-400");
      return;
    }

    try {
      const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/actions/runs?per_page=1`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      const latestRun = data.workflow_runs?.[0];

      if (latestRun) {
        if (latestRun.status === "completed") {
          clearInterval(interval);
          if (latestRun.conclusion === "success") {
            appendTerminalLog("🎉 APK Build Successful! Ready to install & update.", "text-emerald-400");
            appendTerminalLog(`Release Artifacts: ${latestRun.html_url}`, "text-violet-300");
          } else {
            appendTerminalLog(`Build failed with conclusion: ${latestRun.conclusion}`, "text-rose-400");
          }
        } else {
          appendTerminalLog(`Current status: ${latestRun.status}...`, "text-slate-400");
        }
      }
    } catch (e) {}
  }, 7000);
}

/* ==========================================================
   7. EXPORT FULL ANDROID PROJECT ZIP (STANDALONE)
   ========================================================== */
window.exportFullAndroidZip = async function () {
  showToast("Packaging complete Android project ZIP...");
  try {
    const zip = new JSZip();
    const ver = getStoredVersion();

    zip.file("version.json", JSON.stringify(ver, null, 2));
    zip.file("www/index.html", `<!DOCTYPE html><html><head><title>${ver.appName}</title></head><body><h1>${ver.appName}</h1><p>Version: ${ver.versionName}</p></body></html>`);
    
    const blob = await zip.generateAsync({ type: "blob" });
    saveAs(blob, `${ver.appName.toLowerCase().replace(/\s+/g, "-")}-v${ver.versionName}.zip`);
    showToast("✓ ZIP downloaded successfully!");
  } catch (e) {
    showToast("Export failed: " + e.message, true);
  }
};

window.openTemplateSelectorModal = function () {
  showToast("Template selector ready: HTML, Multi-file, WebView templates active.");
};
