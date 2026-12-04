/**
 * Wevlo Studio Pro Engine (Final Production Version)
 * Handles Real Keystore Sync/Download/Import, Auto-VersionCode Bump,
 * Safe Clean Wipe (Preserves Workflows & Keystore), and Cloud Build Terminal.
 */

window.WevloEngine = {
  version: "2.6.0",
  currentZipBlob: null,
  parsedFiles: {},
  activeRepo: null,
  activeOwner: null,

  KEYS: {
    GH_TOKEN: "wevlo_gh_token",
    GH_USER: "wevlo_gh_user",
    CURRENT_REPO: "wevlo_active_repo",
    KEYSTORE_SEED: "wevlo_release_keystore_seed",
    KEYSTORE_BASE64: "wevlo_keystore_binary_base64",
    HAS_CUSTOM_KEYSTORE: "wevlo_has_custom_keystore",
    PROJECT_VERSION: "wevlo_project_version"
  }
};

/* ==========================================================
   1. TOAST NOTIFICATION
   ========================================================== */
window.showToast = function (message, isError = false) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.innerText = message;
  toast.className = `fixed top-20 left-1/2 -translate-x-1/2 z-[75] text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-2xl transition-all duration-300 flex items-center gap-2 ${
    isError ? "bg-rose-600 border border-rose-400" : "bg-violet-700 border border-violet-400"
  }`;
  toast.classList.remove("hidden");

  setTimeout(() => {
    toast.classList.add("hidden");
  }, 3500);
};

/* ==========================================================
   2. REAL KEYSTORE DOWNLOAD & IMPORT
   ========================================================== */
window.downloadKeystoreFile = async function () {
  const customBase64 = localStorage.getItem(window.WevloEngine.KEYS.KEYSTORE_BASE64);
  const hasCustom = localStorage.getItem(window.WevloEngine.KEYS.HAS_CUSTOM_KEYSTORE) === "true";
  const activeRepo = localStorage.getItem(window.WevloEngine.KEYS.CURRENT_REPO) || "wevlo-android-app";
  const token = localStorage.getItem(window.WevloEngine.KEYS.GH_TOKEN);
  const owner = localStorage.getItem(window.WevloEngine.KEYS.GH_USER);

  // ১. যদি ইউজার নিজে কাস্টম .jks ইমপোর্ট করে থাকেন, সরাসরি সেটি ডাউনলোড হবে
  if (hasCustom && customBase64) {
    triggerBinaryDownload(customBase64, `${activeRepo}-release-key.jks`);
    showToast("✓ আপনার ইমপোর্ট করা Keystore (.jks) ডাউনলোড হয়েছে!");
    return;
  }

  // ২. অন্যথায় GitHub-এ সেভ থাকা আসল .jks ফাইলটি নামিয়ে আনবে
  if (!token || !owner) {
    showToast("GitHub connected নেই! আগে Settings থেকে GitHub যুক্ত করুন।", true);
    return;
  }

  showToast("Fetching real Keystore from GitHub...");
  try {
    const res = await fetch(`https://api.github.com/repos/${owner}/${activeRepo}/contents/keystore/wevlo_release.jks`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!res.ok) {
      showToast("GitHub-এ এখনো Keystore তৈরি হয়নি। অন্তত একবার 'Build APK' রান করুন।", true);
      return;
    }

    const data = await res.json();
    const cleanBase64 = (data.content || "").replace(/\n/g, "");
    if (!cleanBase64) {
      showToast("Keystore file is empty on GitHub.", true);
      return;
    }

    triggerBinaryDownload(cleanBase64, `${activeRepo}-release-key.jks`);
    showToast("✓ আসল Keystore (.jks) ডাউনলোড হয়েছে! এটি নিরাপদে সংরক্ষণ করুন।");
  } catch (err) {
    showToast("Keystore ডাউনলোড করতে সমস্যা হয়েছে: " + err.message, true);
  }
};

function triggerBinaryDownload(base64Str, filename) {
  const byteCharacters = atob(base64Str);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const blob = new Blob([new Uint8Array(byteNumbers)], { type: "application/octet-stream" });

  if (typeof saveAs === "function") {
    saveAs(blob, filename);
  } else {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  }
}

window.triggerKeystoreImport = function () {
  const input = document.getElementById("keystoreFileInput");
  if (input) {
    input.value = "";
    input.click();
  }
};

window.handleKeystoreFileSelected = function (event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    const bytes = new Uint8Array(e.target.result);
    let binary = "";
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const base64String = btoa(binary);

    localStorage.setItem(window.WevloEngine.KEYS.KEYSTORE_BASE64, base64String);
    localStorage.setItem(window.WevloEngine.KEYS.HAS_CUSTOM_KEYSTORE, "true");
    showToast("✓ আপনার Keystore (.jks) ইমপোর্ট হয়েছে! পরবর্তী আপডেটে এটি GitHub-এ সেভ হয়ে যাবে।");

    if (window.navigate) window.navigate(window.location.hash);
  };
  reader.readAsArrayBuffer(file);
};

/* ==========================================================
   3. SMART ZIP IMPORT & MODAL CONTROLLERS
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

  showToast("Reading ZIP archive contents...");

  try {
    const zip = new JSZip();
    const contents = await zip.loadAsync(file);
    window.WevloEngine.parsedFiles = {};
    window.WevloEngine.currentZipBlob = file;

    for (const [relativePath, zipEntry] of Object.entries(contents.files)) {
      if (!zipEntry.dir) {
        const isBinary = /\.(png|jpe?g|gif|webp|ico|keystore|jks|so|jar|aar|ttf|woff2?|mp3|mp4|pdf)$/i.test(relativePath);
        if (isBinary) {
          const base64 = await zipEntry.async("base64");
          window.WevloEngine.parsedFiles[relativePath] = { content: base64, encoding: "base64" };
        } else {
          const text = await zipEntry.async("text");
          window.WevloEngine.parsedFiles[relativePath] = { content: text, encoding: "utf-8" };
        }
      }
    }

    const savedRepo = localStorage.getItem(window.WevloEngine.KEYS.CURRENT_REPO) || "wevlo-android-app";
    const savedOwner = localStorage.getItem(window.WevloEngine.KEYS.GH_USER) || "me";
    window.WevloEngine.activeRepo = savedRepo;
    window.WevloEngine.activeOwner = savedOwner;

    const targetLabel = document.getElementById("zipTargetRepoLabel");
    if (targetLabel) {
      targetLabel.innerText = `Target: ${savedOwner}/${savedRepo}`;
    }

    const modal = document.getElementById("zipActionModal");
    if (modal) {
      modal.classList.remove("hidden");
      modal.classList.add("flex");
      if (window.lucide) window.lucide.createIcons();
    }
  } catch (err) {
    console.error("ZIP Read Error:", err);
    showToast("Failed to read ZIP: " + err.message, true);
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
   4. DEPLOY STRATEGIES: UPDATE APP VS SAFE CLEAN WIPE
   ========================================================== */
window.executeZipAction = async function (strategy) {
  closeZipActionModal();

  const token = localStorage.getItem(window.WevloEngine.KEYS.GH_TOKEN);
  const owner = localStorage.getItem(window.WevloEngine.KEYS.GH_USER);
  const repo = localStorage.getItem(window.WevloEngine.KEYS.CURRENT_REPO) || "wevlo-android-app";

  if (!token || !owner) {
    showToast("GitHub Token or Username not found! Please check Settings.", true);
    if (window.navigate) window.navigate("#/settings");
    return;
  }

  showToast(strategy === "update" ? "Updating app & incrementing Version..." : "Cleaning old files (preserving Keystore & Workflows)...");

  try {
    let currentVersion = getStoredVersion();

    if (strategy === "update") {
      currentVersion.versionCode += 1;
      const parts = (currentVersion.versionName || "1.0.0").split(".");
      if (parts.length >= 3) {
        parts[2] = parseInt(parts[2], 10) + 1;
        currentVersion.versionName = parts.join(".");
      } else {
        currentVersion.versionName = `1.0.${currentVersion.versionCode}`;
      }
    }

    currentVersion.apkUrl = `https://github.com/${owner}/${repo}/releases/latest/download/app-release.apk`;
    saveStoredVersion(currentVersion);

    // version.json যোগ করা
    window.WevloEngine.parsedFiles["version.json"] = {
      content: JSON.stringify(currentVersion, null, 2),
      encoding: "utf-8"
    };

    // ইউজার যদি কাস্টম .jks ইমপোর্ট করে থাকেন তবে সেটি পুশ করা হবে
    const hasCustom = localStorage.getItem(window.WevloEngine.KEYS.HAS_CUSTOM_KEYSTORE) === "true";
    const customBase64 = localStorage.getItem(window.WevloEngine.KEYS.KEYSTORE_BASE64);
    if (hasCustom && customBase64) {
      window.WevloEngine.parsedFiles["keystore/wevlo_release.jks"] = {
        content: customBase64,
        encoding: "base64"
      };
    }

    await pushFilesToGitHub(token, owner, repo, window.WevloEngine.parsedFiles, strategy);

    showToast(`✓ Deployed! Version v${currentVersion.versionName} (#${currentVersion.versionCode}) Ready.`);

    setTimeout(() => {
      openCloudBuildTerminal();
    }, 1000);

  } catch (err) {
    console.error("Deployment Error:", err);
    showToast("Deployment failed: " + err.message, true);
  }
};

/* ==========================================================
   5. VERSIONING HELPERS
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

/* ==========================================================
   6. GITHUB ATOMIC PUSH (SAFE CLEAN WIPE & UPDATE)
   ========================================================== */
async function pushFilesToGitHub(token, owner, repo, filesMap, strategy) {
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

  const treeEntries = [];
  const uploadedPaths = new Set();

  // ১. নতুন ফাইলগুলো Blob হিসেবে আপলোড
  for (const [filePath, fileObj] of Object.entries(filesMap)) {
    const cleanPath = filePath.replace(/^\/+/, "");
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
        path: cleanPath,
        mode: "100644",
        type: "blob",
        sha: blobRes.sha
      });
      uploadedPaths.add(cleanPath);
    }
  }

  // ২. যদি "Clean Wipe" হয়, তবে পুরোনো সব ফাইল বাদ দিয়ে শুধু .github/ এবং keystore/ রক্ষা করা হবে
  let baseTreeSha = parentCommit.tree.sha;
  if (strategy === "clean") {
    baseTreeSha = undefined; // base_tree না দিলে পুরোনো সব অপ্রয়োজনীয় ফাইল একসাথে ডিলিট হয়ে যাবে!
    const existingTreeRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/git/trees/${parentCommit.tree.sha}?recursive=1`,
      { headers: { Authorization: `Bearer ${token}` } }
    ).then(r => r.json());

    if (existingTreeRes && Array.isArray(existingTreeRes.tree)) {
      for (const item of existingTreeRes.tree) {
        if (
          item.type === "blob" &&
          !uploadedPaths.has(item.path) &&
          (item.path.startsWith(".github/") || item.path.startsWith("keystore/"))
        ) {
          treeEntries.push({
            path: item.path,
            mode: item.mode || "100644",
            type: "blob",
            sha: item.sha
          });
        }
      }
    }
  }

  // ৩. নতুন Tree এবং Commit তৈরি
  const newTreeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      base_tree: baseTreeSha,
      tree: treeEntries
    })
  }).then(r => r.json());

  const commitMsg = strategy === "update"
    ? `⚡ In-Place App Update (v${getStoredVersion().versionName} [#${getStoredVersion().versionCode}])`
    : `🧹 Clean Fresh Push (Workflow & Keystore Preserved)`;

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
   7. CLOUD TERMINAL & WORKFLOW RUNNER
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
          <div class="text-slate-400">[Wevlo Engine] Cloud Build Terminal ready.</div>
          <div class="text-emerald-400">[Keystore] Real signing certificate preserved on GitHub.</div>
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

  appendTerminalLog(`Dispatching workflow on repo: ${owner}/${repo}...`, "text-yellow-400");
  const statusLabel = document.getElementById("terminalStatus");
  if (statusLabel) statusLabel.innerText = "Triggering workflow...";

  try {
    const repoInfo = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(r => r.json());
    const defaultBranch = repoInfo.default_branch || "main";

    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/actions/workflows/build-apk.yml/dispatches`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json"
      },
      body: JSON.stringify({ ref: defaultBranch })
    });

    if (res.status === 204 || res.ok) {
      appendTerminalLog("✓ Workflow dispatched! Compiling APK with persistent Keystore...", "text-emerald-400");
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
    if (count > 35) {
      clearInterval(interval);
      appendTerminalLog("Build is still running on GitHub. Check Actions tab.", "text-yellow-400");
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
            appendTerminalLog("🎉 APK Build Successful! Seamless in-place update ready.", "text-emerald-400");
            appendTerminalLog(`Direct APK Download: https://github.com/${owner}/${repo}/releases/latest/download/app-release.apk`, "text-violet-300");
          } else {
            appendTerminalLog(`Build failed: ${latestRun.conclusion}`, "text-rose-400");
          }
        } else {
          appendTerminalLog(`Building on cloud... (${latestRun.status})`, "text-slate-400");
        }
      }
    } catch (e) {}
  }, 7000);
}

/* ==========================================================
   8. EXPORT STANDALONE ZIP & TEMPLATES
   ========================================================== */
window.exportFullAndroidZip = async function () {
  showToast("Packaging complete project ZIP...");
  try {
    const zip = new JSZip();
    const ver = getStoredVersion();

    zip.file("version.json", JSON.stringify(ver, null, 2));
    const customBase64 = localStorage.getItem(window.WevloEngine.KEYS.KEYSTORE_BASE64);
    if (customBase64 && localStorage.getItem(window.WevloEngine.KEYS.HAS_CUSTOM_KEYSTORE) === "true") {
      zip.file("keystore/wevlo_release.jks", customBase64, { base64: true });
    }
    zip.file("www/index.html", `<!DOCTYPE html><html><head><title>${ver.appName || "Wevlo"}</title></head><body><h1>${ver.appName || "Wevlo"}</h1><p>Version: ${ver.versionName}</p></body></html>`);

    const blob = await zip.generateAsync({ type: "blob" });
    if (typeof saveAs === "function") {
      saveAs(blob, `wevlo-project-v${ver.versionName}.zip`);
    }
    showToast("✓ ZIP downloaded successfully!");
  } catch (e) {
    showToast("Export failed: " + e.message, true);
  }
};

window.openTemplateSelectorModal = function () {
  showToast("Templates active: HTML, Multi-File, WebView");
};
