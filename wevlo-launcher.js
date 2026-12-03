
// ====================================================================
// WEVLO 11 PRO FEATURES VISIBLE TOOLBAR & FLOATING LAUNCHER
// ====================================================================

function initProFeaturesUI() {
  // ১. মোবাইল স্ক্রিনে ফ্লোটিং ⌘ বাটন তৈরি (যদি না থাকে)
  if (!document.getElementById('mobileFloatingPaletteBtn')) {
    const fBtn = document.createElement('button');
    fBtn.id = 'mobileFloatingPaletteBtn';
    fBtn.className = 'fixed bottom-20 right-4 z-[999] w-12 h-12 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-mono font-black text-xl flex items-center justify-center shadow-2xl border border-violet-400/50 active:scale-95 transition';
    fBtn.innerHTML = "⌘";
    fBtn.title = "Open 11 Features Palette";
    fBtn.onclick = () => {
      if (typeof openCommandPalette === 'function') openCommandPalette();
      else alert("Loading features...");
    };
    document.body.appendChild(fBtn);
  }

  // ২. টপবারে সরাসরি দৃশ্যমান কুইক অ্যাকশন বাটন যুক্ত করা
  const headerLeft = document.getElementById('headerLeft') || document.querySelector('header .max-w-5xl') || document.querySelector('header');
  if (headerLeft && !document.getElementById('wevloQuickFeaturesBar')) {
    const qBar = document.createElement('div');
    qBar.id = 'wevloQuickFeaturesBar';
    qBar.className = 'flex items-center gap-1.5 overflow-x-auto py-1 px-2 text-xs font-bold shrink-0';
    qBar.innerHTML = `
      <button onclick="openCommandPalette()" class="px-2.5 py-1 rounded-xl bg-violet-600 text-white font-mono flex items-center gap-1 shadow-md whitespace-nowrap">
        <span>⌘</span> <span>Menu</span>
      </button>
      <button onclick="openGlobalSearchModal()" class="px-2 py-1 rounded-xl bg-slate-800 text-slate-300 hover:text-white border border-slate-700 whitespace-nowrap">
        🔍 Search
      </button>
      <button onclick="openIntegrationWizard()" class="px-2 py-1 rounded-xl bg-slate-800 text-slate-300 hover:text-white border border-slate-700 whitespace-nowrap">
        ⚡ Wizard
      </button>
      <button onclick="openGitHistoryModal()" class="px-2 py-1 rounded-xl bg-slate-800 text-slate-300 hover:text-white border border-slate-700 whitespace-nowrap">
        📜 Git
      </button>
      <button onclick="openPlayStoreHelperModal()" class="px-2 py-1 rounded-xl bg-slate-800 text-slate-300 hover:text-white border border-slate-700 whitespace-nowrap">
        🚀 Store
      </button>
    `;
    headerLeft.appendChild(qBar);
  }
}

// পেজ লোড হওয়ার সাথে সাথে দৃশ্যমান করা
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initProFeaturesUI);
} else {
  initProFeaturesUI();
}
setTimeout(initProFeaturesUI, 1000);
