/**
 * Wevlo Studio — Main Application Router & Controller (ES Module)
 * Connects UI, Modals, Keystore Backup/Import, Version Management, and GitHub Studio.
 */

// Global State
const STATE = {
  theme: localStorage.getItem("wevlo_theme") || "light",
  currentRoute: window.location.hash || "#/",
  modalProjType: "html",
  user: {
    name: localStorage.getItem("wevlo_acc_name") || "Developer",
    email: localStorage.getItem("wevlo_acc_email") || "guest@wevlo.studio",
    avatar: localStorage.getItem("wevlo_acc_avatar") || "W",
    isLoggedIn: !!localStorage.getItem("wevlo_gh_token")
  },
  projects: JSON.parse(localStorage.getItem("wevlo_local_projects") || "[]")
};

const NAV_ITEMS = [
  { path: "#/", label: "Dashboard", icon: "home" },
  { path: "#/github-build", label: "GitHub IDE & Build", icon: "github" },
  { path: "#/projects", label: "My Projects", icon: "folder" },
  { path: "#/settings", label: "Settings & Keys", icon: "settings" }
];

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderSidebarNav();
  handleRouteChange();
  updateUserUI();

  window.addEventListener("hashchange", () => {
    STATE.currentRoute = window.location.hash || "#/";
    handleRouteChange();
  });
});

/* ==========================================================
   THEME CONTROLLER
   ========================================================== */
function initTheme() {
  document.documentElement.setAttribute("data-theme", STATE.theme);
  updateThemeIcons();
}

window.toggleTheme = function () {
  STATE.theme = STATE.theme === "light" ? "dark" : "light";
  localStorage.setItem("wevlo_theme", STATE.theme);
  document.documentElement.setAttribute("data-theme", STATE.theme);
  updateThemeIcons();
};

function updateThemeIcons() {
  const icon = document.getElementById("themeIcon");
  const label = document.getElementById("themeLabel");
  const isDark = STATE.theme === "dark";

  if (icon) icon.setAttribute("data-lucide", isDark ? "moon" : "sun");
  if (label) label.innerText = isDark ? "Dark" : "Light";
  refreshLucide();
}

/* ==========================================================
   NAVIGATION & DRAWER CONTROLLER
   ========================================================== */
window.navigate = function (path) {
  window.location.hash = path;
};

window.toggleDrawer = function (open) {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("drawerOverlay");
  if (!sidebar || !overlay) return;

  if (open) {
    sidebar.classList.remove("-translate-x-full");
    overlay.classList.remove("hidden");
  } else {
    sidebar.classList.add("-translate-x-full");
    overlay.classList.add("hidden");
  }
};

function renderSidebarNav() {
  const navContainer = document.getElementById("sidebarNav");
  if (!navContainer) return;

  navContainer.innerHTML = NAV_ITEMS.map(item => `
    <a href="${item.path}" onclick="navigate('${item.path}'); toggleDrawer(false); return false;"
       class="nav-link flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition ${
         STATE.currentRoute === item.path
           ? "bg-violet-600/10 text-violet-600 font-bold"
           : "text-muted hover:bg-violet-500/5 hover:text-main"
       }">
      <i data-lucide="${item.icon}" class="w-4 h-4"></i>
      <span>${item.label}</span>
    </a>
  `).join("");
}

function updateBottomNav() {
  document.querySelectorAll("[data-bnav]").forEach(btn => {
    const target = btn.getAttribute("data-bnav");
    if (target === STATE.currentRoute) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });
}

function handleRouteChange() {
  const path = STATE.currentRoute;
  const appContent = document.getElementById("appContent");
  const headerLeft = document.getElementById("headerLeft");
  if (!appContent) return;

  renderSidebarNav();
  updateBottomNav();

  if (headerLeft) {
    headerLeft.innerHTML = `
      <button onclick="toggleDrawer(true)" class="lg:hidden p-2 rounded-xl border border-soft text-muted hover:text-violet-600">
        <i data-lucide="menu" class="w-5 h-5"></i>
      </button>
      <div class="flex items-center gap-2">
        <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
        <h2 class="font-extrabold text-sm sm:text-base capitalize">${path.replace("#/", "") || "Dashboard"}</h2>
      </div>
    `;
  }

  if (path === "#/") {
    renderHomeView(appContent);
  } else if (path === "#/github-build") {
    renderGithubBuildView(appContent);
  } else if (path === "#/projects") {
    renderProjectsView(appContent);
  } else if (path === "#/settings") {
    renderSettingsView(appContent);
  } else {
    renderHomeView(appContent);
  }

  refreshLucide();
}

/* ==========================================================
   VIEW 1: HOME (DASHBOARD)
   ========================================================== */
function renderHomeView(container) {
  const ver = JSON.parse(localStorage.getItem("wevlo_project_version") || '{"versionCode":2,"versionName":"1.0.1"}');
  const activeRepo = localStorage.getItem("wevlo_active_repo") || "wevlo-android-app";

  container.innerHTML = `
    <div class="hero-lavender rounded-[28px] p-6 sm:p-8 space-y-4 relative overflow-hidden">
      <div class="max-w-xl space-y-2">
        <span class="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-violet-600/15 text-violet-700">
          Seamless In-Place App Updates Active
        </span>
        <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Build &amp; Update Mobile Apps Directly from Web
        </h1>
        <p class="text-xs sm:text-sm text-muted leading-relaxed">
          আগের অ্যাপ ডিলিট না করেই এক ক্লিকে ফোনে আপডেট করুন। ফিক্সড রিলিজ কি এবং অটোমেটিক ভার্সন কোড বৃদ্ধি সক্রিয় আছে।
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-3 pt-2">
        <button onclick="openNewProjectModal()" class="btn-purple px-5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2">
          <i data-lucide="plus" class="w-4 h-4"></i> Create New Project
        </button>
        <button onclick="triggerSmartZipUpload()" class="surface-card px-4 py-2.5 rounded-2xl text-xs font-bold border border-soft hover:bg-violet-500/10 flex items-center gap-2">
          <i data-lucide="upload-cloud" class="w-4 h-4 text-violet-600"></i> Import ZIP &amp; Deploy
        </button>
        <button onclick="openCloudBuildTerminal()" class="surface-card px-4 py-2.5 rounded-2xl text-xs font-bold border border-soft hover:bg-violet-500/10 flex items-center gap-2">
          <i data-lucide="cpu" class="w-4 h-4 text-emerald-500"></i> Build APK
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="wevlo-card p-4 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-muted">Target Repository</span>
          <i data-lucide="git-branch" class="w-4 h-4 text-violet-600"></i>
        </div>
        <p class="font-extrabold text-sm truncate text-main">${activeRepo}</p>
        <p class="text-[10px] text-muted">Connected for update &amp; clean push</p>
      </div>

      <div class="wevlo-card p-4 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-muted">App Release Version</span>
          <span class="badge-version">v${ver.versionName}</span>
        </div>
        <p class="font-extrabold text-sm text-main">Version Code: #${ver.versionCode}</p>
        <p class="text-[10px] text-emerald-600 font-semibold">✓ Auto-increments on every update</p>
      </div>

      <div class="wevlo-card p-4 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-muted">Android Signature</span>
          <span class="badge-keystore">SYNCED</span>
        </div>
        <p class="font-extrabold text-sm text-main">Persistent Keystore</p>
        <p class="text-[10px] text-muted">Prevents uninstall prompts on update</p>
      </div>
    </div>
  `;
}

/* ==========================================================
   VIEW 2: GITHUB BUILD & CLOUD IDE (WITH KEYSTORE CARD)
   ========================================================== */
function renderGithubBuildView(container) {
  const token = localStorage.getItem("wevlo_gh_token") || "";
  const repo = localStorage.getItem("wevlo_active_repo") || "wevlo-android-app";
  const ver = JSON.parse(localStorage.getItem("wevlo_project_version") || '{"versionCode":2,"versionName":"1.0.1"}');

  container.innerHTML = `
    <div class="wevlo-card p-6 space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-soft pb-4">
        <div>
          <h3 class="text-lg font-extrabold">GitHub Cloud IDE &amp; APK Release Hub</h3>
          <p class="text-xs text-muted">Configure repository, manage Keystore backups, and build updateable APKs.</p>
        </div>
        <button onclick="openCloudBuildTerminal()" class="btn-purple px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 self-start">
          <i data-lucide="play" class="w-3.5 h-3.5"></i> Launch Terminal
        </button>
      </div>

      <!-- KEYSTORE MANAGEMENT CARD -->
      <div class="wevlo-card p-5 space-y-4 border border-violet-500/30 bg-violet-500/5 rounded-2xl">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-soft pb-3">
          <div>
            <div class="flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <h4 class="font-extrabold text-sm text-main">App Signing Keystore (চাবি সংরক্ষণ ও ব্যাকআপ)</h4>
            </div>
            <p class="text-[11px] text-muted mt-0.5">অ্যাপ আপডেটের জন্য এই Keystore আপনার কাছে অথবা GitHub-এ সেভ থাকা বাধ্যতামূলক।</p>
          </div>
          <span class="badge-keystore self-start">PROTECTED &amp; SYNCED</span>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <!-- Download Keystore -->
          <button onclick="downloadKeystoreFile()" class="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold flex items-center gap-2 shadow-sm transition">
            <i data-lucide="download" class="w-4 h-4"></i>
            Download Keystore (.jks)
          </button>

          <!-- Import Keystore -->
          <button onclick="triggerKeystoreImport()" class="px-4 py-2 rounded-xl surface-card border border-soft text-main hover:bg-violet-500/10 text-xs font-bold flex items-center gap-2 transition">
            <i data-lucide="upload" class="w-4 h-4 text-violet-600"></i>
            Import Existing Keystore
          </button>
          <input type="file" id="keystoreFileInput" accept=".jks,.keystore" class="hidden" onchange="handleKeystoreFileSelected(event)" />
        </div>

        <div class="text-[11px] text-slate-500 dark:text-slate-400 bg-black/5 dark:bg-white/5 p-3 rounded-xl font-mono space-y-1">
          <div class="flex justify-between"><span>Alias:</span> <strong class="text-main">wevlokey</strong></div>
          <div class="flex justify-between"><span>Path on GitHub:</span> <strong class="text-main">keystore/wevlo_release.jks</strong></div>
          <div class="flex justify-between"><span>Status:</span> <span class="text-emerald-500 font-bold">Auto-preserved on GitHub commits</span></div>
        </div>
      </div>

      <!-- REPO & VERSION CONTROLLER -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="space-y-1.5">
          <label class="text-xs font-bold text-muted">Target GitHub Repository Name</label>
          <input id="ghRepoInput" type="text" value="${repo}" class="w-full px-4 py-3 rounded-xl border border-soft surface-card text-xs font-medium focus:outline-none focus:border-violet-600" />
        </div>
        <div class="space-y-1.5">
          <label class="text-xs font-bold text-muted">GitHub Personal Access Token (PAT)</label>
          <input id="ghTokenInput" type="password" value="${token}" placeholder="ghp_xxxxxxxxxxxx" class="w-full px-4 py-3 rounded-xl border border-soft surface-card text-xs font-medium focus:outline-none focus:border-violet-600" />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <div class="space-y-1.5">
          <label class="text-xs font-bold text-muted">Version Name</label>
          <input id="verNameInput" type="text" value="${ver.versionName}" class="w-full px-4 py-2.5 rounded-xl border border-soft surface-card text-xs font-bold" />
        </div>
        <div class="space-y-1.5">
          <label class="text-xs font-bold text-muted">Version Code (Auto-bumps on Update)</label>
          <input id="verCodeInput" type="number" value="${ver.versionCode}" class="w-full px-4 py-2.5 rounded-xl border border-soft surface-card text-xs font-bold" />
        </div>
        <div class="flex items-end">
          <button onclick="saveGithubBuildSettings()" class="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow">
            Save Config &amp; Version
          </button>
        </div>
      </div>
    </div>
  `;
}

window.saveGithubBuildSettings = function () {
  const repo = document.getElementById("ghRepoInput").value.trim();
  const token = document.getElementById("ghTokenInput").value.trim();
  const vName = document.getElementById("verNameInput").value.trim();
  const vCode = parseInt(document.getElementById("verCodeInput").value.trim(), 10) || 1;

  if (repo) localStorage.setItem("wevlo_active_repo", repo);
  if (token) localStorage.setItem("wevlo_gh_token", token);

  const ver = { versionCode: vCode, versionName: vName };
  localStorage.setItem("wevlo_project_version", JSON.stringify(ver));

  if (window.showToast) {
    window.showToast("✓ Settings and Version details saved!");
  }
};

/* ==========================================================
   VIEW 3: PROJECTS
   ========================================================== */
function renderProjectsView(container) {
  const projects = STATE.projects;

  container.innerHTML = `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-extrabold">My Workspace Projects</h3>
          <p class="text-xs text-muted">Manage your web and hybrid mobile projects</p>
        </div>
        <button onclick="openNewProjectModal()" class="btn-purple px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2">
          <i data-lucide="plus" class="w-4 h-4"></i> New Project
        </button>
      </div>

      ${projects.length === 0 ? `
        <div class="wevlo-card p-12 text-center space-y-3">
          <span class="w-12 h-12 rounded-2xl icon-box-purple mx-auto flex items-center justify-center">
            <i data-lucide="folder-plus" class="w-6 h-6"></i>
          </span>
          <h4 class="font-extrabold text-sm">No Projects Created Yet</h4>
          <p class="text-xs text-muted max-w-sm mx-auto">Click "New Project" to start an HTML, Multi-File, or WebView APK application.</p>
        </div>
      ` : `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${projects.map((p, idx) => `
            <div class="wevlo-card p-4 space-y-3">
              <div class="flex items-center justify-between">
                <span class="font-extrabold text-sm">${p.name}</span>
                <span class="badge-version">${p.type.toUpperCase()}</span>
              </div>
              <p class="text-[11px] text-muted">Created: ${new Date(p.created).toLocaleDateString()}</p>
              <div class="flex gap-2 pt-2 border-t border-soft">
                <button onclick="deleteProject(${idx})" class="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl text-xs">
                  <i data-lucide="trash" class="w-4 h-4"></i>
                </button>
                <button onclick="exportFullAndroidZip()" class="flex-1 py-1.5 rounded-xl border border-soft text-xs font-bold hover:bg-violet-500/10">
                  Export ZIP
                </button>
              </div>
            </div>
          `).join("")}
        </div>
      `}
    </div>
  `;
}

/* ==========================================================
   VIEW 4: SETTINGS & KEYS
   ========================================================== */
function renderSettingsView(container) {
  const token = localStorage.getItem("wevlo_gh_token") || "";
  const ghUser = localStorage.getItem("wevlo_gh_user") || "";
  const seed = localStorage.getItem("wevlo_release_keystore_seed") || "wevlo_permanent_key_2026";

  container.innerHTML = `
    <div class="wevlo-card p-6 space-y-6 max-w-2xl mx-auto">
      <div class="border-b border-soft pb-3">
        <h3 class="text-lg font-extrabold">Studio Settings &amp; Security</h3>
        <p class="text-xs text-muted">Manage authentication, repository keys, and digital signatures</p>
      </div>

      <div class="space-y-4">
        <div class="space-y-1.5">
          <label class="text-xs font-bold text-muted">GitHub Personal Access Token (repo, workflow)</label>
          <input id="setGhToken" type="password" value="${token}" placeholder="ghp_..." class="w-full px-4 py-3 rounded-xl border border-soft surface-card text-xs" />
        </div>

        <div class="space-y-1.5">
          <label class="text-xs font-bold text-muted">GitHub Username</label>
          <input id="setGhUser" type="text" value="${ghUser}" placeholder="e.g. mohirkhan1020-hub" class="w-full px-4 py-3 rounded-xl border border-soft surface-card text-xs" />
        </div>

        <div class="space-y-1.5">
          <label class="text-xs font-bold text-muted">Keystore Signature Seed</label>
          <input type="text" disabled value="${seed}" class="w-full px-4 py-3 rounded-xl border border-soft bg-black/5 text-muted text-xs font-mono" />
          <p class="text-[10px] text-emerald-600 font-medium">✓ This seed keeps the digital signature consistent so updates install without app deletion.</p>
        </div>

        <div class="pt-3">
          <button onclick="saveUserSettings()" class="btn-purple px-6 py-2.5 rounded-xl text-xs font-bold">
            Save Settings
          </button>
        </div>
      </div>
    </div>
  `;
}

window.saveUserSettings = function () {
  const token = document.getElementById("setGhToken").value.trim();
  const user = document.getElementById("setGhUser").value.trim();

  if (token) localStorage.setItem("wevlo_gh_token", token);
  if (user) localStorage.setItem("wevlo_gh_user", user);

  STATE.user.isLoggedIn = !!token;
  updateUserUI();

  if (window.showToast) {
    window.showToast("✓ Settings updated successfully!");
  }
};

/* ==========================================================
   MODALS & AUTH
   ========================================================== */
window.openNewProjectModal = function () {
  const modal = document.getElementById("newProjectModal");
  if (modal) {
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }
};

window.closeNewProjectModal = function () {
  const modal = document.getElementById("newProjectModal");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }
};

window.selectModalType = function (type) {
  STATE.modalProjType = type;
  document.querySelectorAll("[data-ptype]").forEach(card => {
    if (card.getAttribute("data-ptype") === type) {
      card.classList.add("active");
    } else {
      card.classList.remove("active");
    }
  });
};

window.confirmCreateProject = function () {
  const nameInput = document.getElementById("modalProjName");
  const name = nameInput ? nameInput.value.trim() : "My App";
  if (!name) return;

  const newProj = {
    id: "proj_" + Date.now(),
    name: name,
    type: STATE.modalProjType,
    created: new Date().toISOString()
  };

  STATE.projects.unshift(newProj);
  localStorage.setItem("wevlo_local_projects", JSON.stringify(STATE.projects));

  closeNewProjectModal();
  if (nameInput) nameInput.value = "";
  if (window.showToast) window.showToast(`✓ Project "${name}" created!`);

  navigate("#/projects");
};

window.deleteProject = function (idx) {
  STATE.projects.splice(idx, 1);
  localStorage.setItem("wevlo_local_projects", JSON.stringify(STATE.projects));
  renderProjectsView(document.getElementById("appContent"));
  refreshLucide();
};

window.toggleAccountMenu = function () {
  const menu = document.getElementById("accountMenu");
  if (menu) menu.classList.toggle("hidden");
};

function updateUserUI() {
  const accName = document.getElementById("accName");
  const accEmail = document.getElementById("accEmail");
  const ghLabel = document.getElementById("ghMenuLabel");
  const btnLogout = document.getElementById("btnLogoutMenu");

  const ghUser = localStorage.getItem("wevlo_gh_user");
  const token = localStorage.getItem("wevlo_gh_token");

  if (token && ghUser) {
    if (accName) accName.innerText = ghUser;
    if (accEmail) accEmail.innerText = "GitHub Connected";
    if (ghLabel) ghLabel.innerText = "Switch GitHub Account";
    if (btnLogout) btnLogout.classList.remove("hidden");
  } else {
    if (accName) accName.innerText = "Not Signed In";
    if (accEmail) accEmail.innerText = "Connect GitHub";
    if (btnLogout) btnLogout.classList.add("hidden");
  }
}

window.loginWithGithub = function () {
  const user = prompt("Enter your GitHub username:");
  const token = prompt("Enter your GitHub Personal Access Token (PAT):");
  if (user && token) {
    localStorage.setItem("wevlo_gh_user", user.trim());
    localStorage.setItem("wevlo_gh_token", token.trim());
    updateUserUI();
    if (window.showToast) window.showToast("✓ GitHub connected!");
    toggleAccountMenu();
  }
};

window.loginWithGoogle = function () {
  alert("Google login simulation active for Wevlo Studio.");
};

window.confirmLogout = function () {
  localStorage.removeItem("wevlo_gh_user");
  localStorage.removeItem("wevlo_gh_token");
  updateUserUI();
  toggleAccountMenu();
  if (window.showToast) window.showToast("Logged out.");
};

window.closeConfirmModal = function () {
  const modal = document.getElementById("confirmModal");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }
};

function refreshLucide() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}
