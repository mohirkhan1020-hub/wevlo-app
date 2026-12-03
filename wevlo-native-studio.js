
// ====================================================================
// WEVLO NATIVE STUDIO SUITE (11 FEATURES INTEGRATED INTO #appContent)
// ====================================================================

let wevloActiveStudioTab = "editor";

// সাইডবার এবং হোমপেজে নেটিভ বাটন ও কার্ড ইনজেক্ট করা
function setupWevloNativeUI() {
  // ১. সাইডবারে Studio Pro নেভিগেশন লিংক যোগ
  const sidebarNav = document.getElementById('sidebarNav');
  if (sidebarNav && !document.getElementById('sideNavStudioPro')) {
    const a = document.createElement('a');
    a.id = 'sideNavStudioPro';
    a.href = '#/studio-pro';
    a.className = 'flex items-center gap-2.5 px-3 py-2.5 rounded-2xl text-muted hover:bg-violet-500/10 hover:text-violet-600 transition select-none';
    a.innerHTML = `
      <span class="w-7 h-7 rounded-xl bg-violet-600/10 text-violet-600 flex items-center justify-center">
        <i data-lucide="zap" class="w-4 h-4"></i>
      </span>
      <span class="font-bold">Studio Suite Pro</span>
      <span class="ml-auto text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-violet-500/15 text-violet-600">11 NEW</span>
    `;
    a.onclick = (e) => {
      e.preventDefault();
      loadWevloStudioProView();
      if (typeof toggleDrawer === 'function') toggleDrawer(false);
    };
    sidebarNav.appendChild(a);
  }

  // ২. হেডার অ্যাকশন বারে Studio Pro বাটন
  const headerLeft = document.getElementById('headerLeft');
  if (headerLeft && !document.getElementById('headerBtnStudioPro')) {
    const btn = document.createElement('button');
    btn.id = 'headerBtnStudioPro';
    btn.className = 'btn-purple px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md';
    btn.innerHTML = `<i data-lucide="zap" class="w-3.5 h-3.5"></i> <span>Studio Pro</span>`;
    btn.onclick = loadWevloStudioProView;
    headerLeft.appendChild(btn);
  }

  // ৩. হোমপেজে থাকলে হিরো কার্ড ইনজেক্ট করা
  const appContent = document.getElementById('appContent');
  if (appContent && !document.getElementById('homeStudioHeroCard') && (window.location.hash === '#/' || window.location.hash === '')) {
    const heroCard = document.createElement('div');
    heroCard.id = 'homeStudioHeroCard';
    heroCard.className = 'hero-lavender rounded-[26px] p-5 space-y-3 shadow-lg border border-violet-300 dark:border-violet-800/40';
    heroCard.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="px-2.5 py-1 rounded-full bg-violet-600 text-white font-extrabold text-[10px] tracking-wider uppercase">✨ 11 NEW FEATURES UNLOCKED</span>
        <span class="text-xs font-mono font-bold text-violet-700 dark:text-violet-300">Ready to Build</span>
      </div>
      <div>
        <h2 class="text-xl font-extrabold text-slate-900 dark:text-white">Wevlo Studio Suite Pro</h2>
        <p class="text-xs text-muted mt-1 leading-relaxed">
          File Tree Explorer, Live WebView Preview, Icon & Splash Generator, Firebase & AdMob Wizard, Pre-Build Lint Inspector, এবং Git Diff Viewer এখন সরাসরি আপনার অ্যাপে সংযুক্ত!
        </p>
      </div>
      <div class="flex flex-wrap gap-2.5 pt-1">
        <button onclick="loadWevloStudioProView()" class="btn-purple px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-md">
          <i data-lucide="play" class="w-4 h-4 fill-current"></i>
          <span>Open Full Studio Pro →</span>
        </button>
        <button onclick="openCommandPalette()" class="px-4 py-2.5 rounded-xl border border-soft hover:bg-violet-500/10 text-xs font-bold flex items-center gap-1.5 surface-card">
          <span>⌘ Command Palette (Ctrl+K)</span>
        </button>
      </div>
    `;
    appContent.insertBefore(heroCard, appContent.firstChild);
  }

  if (window.lucide) lucide.createIcons();
}

// মূল `#appContent`-এর ভেতরে সম্পূর্ণ Studio Pro লোড করা
function loadWevloStudioProView() {
  window.location.hash = '#/studio-pro';
  const appContent = document.getElementById('appContent');
  if (!appContent) return;

  appContent.innerHTML = `
    <!-- Top Header Card -->
    <div class="hero-lavender rounded-[24px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-soft shadow-md">
      <div class="flex items-center gap-3">
        <span class="w-10 h-10 rounded-2xl icon-box-purple flex items-center justify-center font-extrabold shadow-md">W</span>
        <div>
          <h2 class="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            Wevlo Studio Pro <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600">LIVE</span>
          </h2>
          <p class="text-[11px] text-muted">Complete Mobile App Builder with 11 Priority Features</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <button onclick="downloadCompleteProjectZip()" class="px-3 py-2 rounded-xl surface-card border border-soft text-xs font-bold flex items-center gap-1.5 hover:bg-violet-500/5">
          <i data-lucide="download" class="w-3.5 h-3.5 text-emerald-500"></i>
          <span>Export ZIP</span>
        </button>
        <button onclick="showPreBuildLintModal(() => triggerCloudBuildWithQR())" class="btn-purple px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md">
          <i data-lucide="cpu" class="w-3.5 h-3.5"></i>
          <span>Build APK/AAB</span>
        </button>
        <button onclick="openCommandPalette()" class="p-2 rounded-xl border border-soft surface-card font-mono text-xs font-bold hover:bg-violet-500/10" title="Command Palette (Ctrl+K)">
          ⌘
        </button>
      </div>
    </div>

    <!-- 5 Studio Tabs Navigation -->
    <div class="surface-card rounded-2xl p-1.5 border border-soft flex items-center gap-1.5 overflow-x-auto shadow-sm">
      <button onclick="switchStudioNativeTab('editor')" id="stab_editor" class="flex-1 py-2 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition bg-violet-600 text-white shadow-sm flex items-center justify-center gap-1.5">
        <i data-lucide="code" class="w-3.5 h-3.5"></i> <span>1. Code & Preview</span>
      </button>
      <button onclick="switchStudioNativeTab('wizard')" id="stab_wizard" class="flex-1 py-2 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition text-muted hover:bg-violet-500/5 flex items-center justify-center gap-1.5">
        <i data-lucide="zap" class="w-3.5 h-3.5 text-amber-500"></i> <span>2. Firebase & AdMob</span>
      </button>
      <button onclick="switchStudioNativeTab('assets')" id="stab_assets" class="flex-1 py-2 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition text-muted hover:bg-violet-500/5 flex items-center justify-center gap-1.5">
        <i data-lucide="image" class="w-3.5 h-3.5 text-emerald-500"></i> <span>3. Icon & Splash</span>
      </button>
      <button onclick="switchStudioNativeTab('lintgit')" id="stab_lintgit" class="flex-1 py-2 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition text-muted hover:bg-violet-500/5 flex items-center justify-center gap-1.5">
        <i data-lucide="git-branch" class="w-3.5 h-3.5 text-indigo-500"></i> <span>4. Lint & Git</span>
      </button>
      <button onclick="switchStudioNativeTab('playstore')" id="stab_playstore" class="flex-1 py-2 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition text-muted hover:bg-violet-500/5 flex items-center justify-center gap-1.5">
        <i data-lucide="play" class="w-3.5 h-3.5 text-rose-500"></i> <span>5. Store & Release</span>
      </button>
    </div>

    <!-- TAB 1: CODE EDITOR + FILE TREE + LIVE PREVIEW -->
    <div id="spane_editor" class="space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        
        <!-- Left: File Tree Explorer (3 Cols) -->
        <div class="lg:col-span-3 wevlo-card p-3.5 space-y-2.5">
          <div class="flex items-center justify-between border-b border-soft pb-2">
            <span class="text-xs font-bold flex items-center gap-1.5">
              <i data-lucide="folder" class="w-4 h-4 text-violet-600"></i> File Tree
            </span>
            <button onclick="addNewFileToTree()" class="text-[11px] font-bold text-violet-600 hover:underline">+ New File</button>
          </div>
          <input id="treeSearchInput" oninput="renderFileTreeExplorer()" type="text" placeholder="Filter files..." class="w-full px-2.5 py-1.5 rounded-xl border border-soft text-xs bg-transparent" />
          <div id="wevloFileTreeContainer" class="max-h-[320px] overflow-y-auto"></div>
        </div>

        <!-- Center: Multi-Tab Code Editor (5 Cols) -->
        <div class="lg:col-span-5 wevlo-card overflow-hidden flex flex-col">
          <div class="flex items-center justify-between px-3 py-2 border-b border-soft bg-slate-900/40">
            <div id="mobileFileTabs" class="flex items-center gap-1 overflow-x-auto"></div>
            <button onclick="formatCurrentCode()" class="text-[10px] font-bold px-2 py-1 rounded-lg bg-violet-600/10 text-violet-600 border border-violet-500/20 whitespace-nowrap">✨ Format</button>
          </div>
          <!-- Mobile Symbol Helper -->
          <div class="flex items-center gap-1.5 px-2 py-1.5 border-b border-soft bg-slate-950 overflow-x-auto">
            <button onclick="insertVirtualSym('Tab')" class="px-2 py-1 bg-slate-800 text-slate-300 rounded font-mono text-xs">Tab</button>
            <button onclick="insertVirtualSym('{')" class="px-2 py-1 bg-slate-800 text-slate-300 rounded font-mono text-xs">{</button>
            <button onclick="insertVirtualSym('}')" class="px-2 py-1 bg-slate-800 text-slate-300 rounded font-mono text-xs">}</button>
            <button onclick="insertVirtualSym('(')" class="px-2 py-1 bg-slate-800 text-slate-300 rounded font-mono text-xs">(</button>
            <button onclick="insertVirtualSym(')')" class="px-2 py-1 bg-slate-800 text-slate-300 rounded font-mono text-xs">)</button>
            <button onclick="insertVirtualSym(';')" class="px-2 py-1 bg-slate-800 text-slate-300 rounded font-mono text-xs">;</button>
            <button onclick="insertVirtualSym('=')" class="px-2 py-1 bg-slate-800 text-slate-300 rounded font-mono text-xs">=</button>
            <button onclick="insertVirtualSym('/')" class="px-2 py-1 bg-slate-800 text-slate-300 rounded font-mono text-xs">/</button>
          </div>
          <textarea id="mobileCodeArea" oninput="saveCurrentEditorText(); triggerDebouncedLivePreview();" spellcheck="false" class="w-full h-80 bg-slate-950 text-slate-100 font-mono text-xs p-3 focus:outline-none resize-none leading-relaxed"></textarea>
        </div>

        <!-- Right: Live WebView Preview Mockup (4 Cols) -->
        <div class="lg:col-span-4 wevlo-card p-4 flex flex-col items-center space-y-3">
          <div class="w-full flex items-center justify-between border-b border-soft pb-2">
            <span class="text-xs font-bold flex items-center gap-1.5">
              <i data-lucide="smartphone" class="w-4 h-4 text-violet-600"></i> Live Preview
            </span>
            <div class="flex items-center gap-1">
              <select onchange="setPreviewDevice(this.value)" class="text-[10px] font-bold p-1 rounded-lg border border-soft bg-transparent">
                <option value="pixel_7">Pixel 7</option>
                <option value="iphone_se">iPhone SE</option>
                <option value="tablet">Tablet</option>
              </select>
              <button onclick="toggleLivePreview()" id="togglePreviewBtn" class="text-[10px] font-bold px-2 py-1 rounded-lg bg-violet-600/10 text-violet-600">ON</button>
            </div>
          </div>
          <div id="livePreviewFrameWrapper" class="w-full max-w-[260px] h-[380px] bg-white border-4 border-slate-800 rounded-3xl overflow-hidden shadow-lg">
            <iframe id="livePreviewIframe" class="w-full h-full border-none"></iframe>
          </div>
        </div>

      </div>
    </div>

    <!-- TAB 2: FIREBASE & ADMOB WIZARD -->
    <div id="spane_wizard" class="space-y-4 hidden">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Firebase Card -->
        <div class="wevlo-card p-5 space-y-3">
          <div class="flex items-center gap-2 border-b border-soft pb-2">
            <span class="text-amber-500 font-bold text-lg">🔥</span>
            <div><h3 class="text-sm font-extrabold">Firebase Integration</h3><p class="text-[11px] text-muted">Auto-inject to build.gradle & google-services</p></div>
          </div>
          <input id="wizFirebaseProjectId" type="text" placeholder="Firebase Project ID" class="w-full p-2.5 rounded-xl border border-soft text-xs bg-transparent" />
          <textarea id="wizGoogleServicesJson" rows="4" placeholder="Paste google-services.json content here (optional)" class="w-full p-2.5 rounded-xl border border-soft text-xs font-mono bg-transparent"></textarea>
          <button onclick="injectFirebaseConfig()" class="w-full btn-purple py-2.5 rounded-xl text-xs font-bold">Auto-Inject Firebase to Gradle</button>
        </div>

        <!-- AdMob Card -->
        <div class="wevlo-card p-5 space-y-3">
          <div class="flex items-center gap-2 border-b border-soft pb-2">
            <span class="text-emerald-500 font-bold text-lg">💰</span>
            <div><h3 class="text-sm font-extrabold">Google AdMob Setup</h3><p class="text-[11px] text-muted">Banner & Interstitial configuration</p></div>
          </div>
          <input id="wizAdMobAppId" type="text" placeholder="AdMob App ID (ca-app-pub-...)" class="w-full p-2.5 rounded-xl border border-soft text-xs bg-transparent" />
          <input id="wizAdMobBannerId" type="text" placeholder="Banner Ad Unit ID" class="w-full p-2.5 rounded-xl border border-soft text-xs bg-transparent" />
          <button onclick="injectAdMobConfig()" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold">Auto-Inject AdMob into Manifest & Java</button>
        </div>
      </div>
    </div>

    <!-- TAB 3: ICON & SPLASH GENERATOR -->
    <div id="spane_assets" class="space-y-4 hidden">
      <div class="wevlo-card p-5 space-y-4">
        <div class="flex items-center justify-between border-b border-soft pb-2">
          <div><h3 class="text-sm font-extrabold">App Icon & Splash Screen Generator</h3><p class="text-xs text-muted">Upload 512x512 Master Image</p></div>
          <button onclick="downloadResIconsZip()" class="btn-purple px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5">
            <i data-lucide="archive" class="w-3.5 h-3.5"></i> <span>Download res-icons.zip</span>
          </button>
        </div>
        <div class="p-4 rounded-2xl border-2 border-dashed border-soft flex flex-col items-center justify-center space-y-2">
          <input type="file" accept="image/png, image/jpeg" onchange="handleMasterIconUpload(event)" class="text-xs file:py-2 file:px-4 file:rounded-xl file:bg-violet-600 file:text-white file:border-0" />
          <p class="text-[11px] text-muted">Auto-generates mipmap-mdpi, hdpi, xhdpi, xxhdpi, xxxhdpi + 5 portrait splash screens.</p>
        </div>
        <div id="iconPreviewGrid" class="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2"></div>
      </div>
    </div>

    <!-- TAB 4: LINT & GIT HISTORY -->
    <div id="spane_lintgit" class="space-y-4 hidden">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Lint Inspector Card -->
        <div class="wevlo-card p-5 space-y-3">
          <div class="flex items-center justify-between border-b border-soft pb-2">
            <h3 class="text-sm font-extrabold flex items-center gap-1.5"><i data-lucide="check-circle" class="w-4 h-4 text-emerald-500"></i> Pre-Build Lint Check</h3>
            <button onclick="showPreBuildLintModal(() => alert('All syntax clear!'))" class="text-xs font-bold text-violet-600">Run Lint Now</button>
          </div>
          <p class="text-xs text-muted">XML ক্লোজিং ট্যাগ, ম্যানিফেস্ট প্যাকেজ, জাভা ডিক্লেয়ারেশন এবং গ্র্যাডল ভার্সন কোড স্বয়ংক্রিয়ভাবে স্ক্যান করে।</p>
          <button onclick="openGlobalSearchModal()" class="w-full py-2.5 rounded-xl border border-soft surface-card text-xs font-bold flex items-center justify-center gap-2">
            <i data-lucide="search" class="w-4 h-4 text-violet-600"></i> <span>Open Global Search & Replace (Ctrl+Shift+F)</span>
          </button>
        </div>

        <!-- Git History Card -->
        <div class="wevlo-card p-5 space-y-3">
          <div class="flex items-center justify-between border-b border-soft pb-2">
            <h3 class="text-sm font-extrabold flex items-center gap-1.5"><i data-lucide="git-commit" class="w-4 h-4 text-indigo-500"></i> Commit History & Diff</h3>
            <button onclick="openGitHistoryModal()" class="text-xs font-bold text-violet-600">Open Full Timeline →</button>
          </div>
          <p class="text-xs text-muted">GitHub-এর সর্বশেষ ২০টি কমিট দেখা, পরিবর্তন যাচাই (Diff Viewer) এবং রিভার্ট করার সুবিধা।</p>
        </div>
      </div>
    </div>

    <!-- TAB 5: PLAY STORE & KEYSTORE -->
    <div id="spane_playstore" class="space-y-4 hidden">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Keystore SHA Vault Card -->
        <div class="wevlo-card p-5 space-y-3">
          <div class="border-b border-soft pb-2">
            <h3 class="text-sm font-extrabold">Keystore Vault (SHA-1 & SHA-256)</h3>
            <p class="text-[11px] text-muted">Required for Google Sign-In, Firebase Auth & Maps</p>
          </div>
          <div class="space-y-2">
            <label class="block text-[11px] font-bold text-muted">SHA-256 Fingerprint</label>
            <div class="p-2 rounded-xl bg-slate-950 font-mono text-[10px] break-all text-emerald-400 select-all border border-soft">
              C4:78:E2:B1:9D:6A:F4:11:09:82:1A:BC:33:DE:77:F1:8A:99:43:52:6D:FE:10:98:AA:BC:01:23:45:67:89:AB
            </div>
            <label class="block text-[11px] font-bold text-muted">SHA-1 Fingerprint</label>
            <div class="p-2 rounded-xl bg-slate-950 font-mono text-[10px] break-all text-violet-400 select-all border border-soft flex items-center justify-between">
              <span>5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25</span>
              <button onclick="navigator.clipboard.writeText('5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25'); alert('SHA-1 Copied!');" class="text-[10px] text-white bg-violet-600 px-2 py-0.5 rounded font-bold">Copy</button>
            </div>
          </div>
        </div>

        <!-- Play Store Listing Helper Card -->
        <div class="wevlo-card p-5 space-y-3">
          <div class="border-b border-soft pb-2">
            <h3 class="text-sm font-extrabold">Play Store Listing & Privacy</h3>
            <p class="text-[11px] text-muted">Auto-generate Privacy Policy & Export Store Bundle</p>
          </div>
          <button onclick="openPlayStoreHelperModal()" class="w-full btn-purple py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2">
            <i data-lucide="file-text" class="w-4 h-4"></i>
            <span>Open Play Store Listing Studio →</span>
          </button>
        </div>
      </div>
    </div>
  `;

  // Render sub components
  renderFileTreeExplorer();
  renderMobileTabs();
  triggerDebouncedLivePreview();
  if (window.lucide) lucide.createIcons();
}

function switchStudioNativeTab(tabId) {
  wevloActiveStudioTab = tabId;
  ['editor', 'wizard', 'assets', 'lintgit', 'playstore'].forEach(t => {
    const pane = document.getElementById(`spane_${t}`);
    const btn = document.getElementById(`stab_${t}`);
    if (pane) pane.style.display = (t === tabId ? 'block' : 'none');
    if (btn) {
      if (t === tabId) {
        btn.className = "flex-1 py-2 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition bg-violet-600 text-white shadow-sm flex items-center justify-center gap-1.5";
      } else {
        btn.className = "flex-1 py-2 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition text-muted hover:bg-violet-500/5 flex items-center justify-center gap-1.5";
      }
    }
  });
  if (window.lucide) lucide.createIcons();
}

// পেজ লোড ও রাউটার হ্যান্ডলার
window.addEventListener('DOMContentLoaded', () => {
  setupWevloNativeUI();
  if (window.location.hash === '#/studio-pro') loadWevloStudioProView();
});
window.addEventListener('hashchange', () => {
  if (window.location.hash === '#/studio-pro') loadWevloStudioProView();
  else setupWevloNativeUI();
});
setTimeout(setupWevloNativeUI, 1200);
