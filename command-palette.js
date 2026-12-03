
// ====================================================================
// FEATURE 11: COMMAND PALETTE (Ctrl+K / ⌘)
// ====================================================================
const STUDIO_COMMANDS = [
  { id: "build_apk", title: "Build APK (Cloud Runner)", icon: "▶", action: () => showPreBuildLintModal(() => triggerCloudBuildWithQR()) },
  { id: "build_aab", title: "Build AAB (App Bundle for Play Store)", icon: "📦", action: () => showPreBuildLintModal(() => triggerCloudBuildWithQR()) },
  { id: "file_tree", title: "Open File Tree Explorer", icon: "📁", action: () => { switchStudioTab('editor'); renderFileTreeExplorer(); } },
  { id: "global_search", title: "Global Search & Replace (Ctrl+Shift+F)", icon: "🔎", action: openGlobalSearchModal },
  { id: "git_history", title: "Git Commit History & Diff Viewer", icon: "📜", action: openGitHistoryModal },
  { id: "wizard_firebase", title: "Firebase & AdMob Integration Wizard", icon: "⚡", action: openIntegrationWizard },
  { id: "playstore_helper", title: "Play Store Listing & Privacy Policy", icon: "🚀", action: openPlayStoreHelperModal },
  { id: "export_zip", title: "Export Full Project (.ZIP)", icon: "📥", action: downloadCompleteProjectZip },
  { id: "format_code", title: "Format & Beautify Current Code", icon: "✨", action: formatCurrentCode },
  { id: "new_file", title: "Create New File...", icon: "➕", action: addNewFileToTree },
  { id: "clear_logcat", title: "Clear Logcat Console", icon: "🧹", action: () => { document.getElementById('fullLogBody').innerHTML = ''; } }
];

let selectedCommandIndex = 0;

function openCommandPalette() {
  let m = document.getElementById('wevloCommandPaletteModal');
  if (!m) {
    createCommandPaletteDOM();
    m = document.getElementById('wevloCommandPaletteModal');
  }
  m.classList.remove('hidden');
  m.classList.add('flex');
  selectedCommandIndex = 0;
  const inp = document.getElementById('cmdPaletteInput');
  if (inp) {
    inp.value = "";
    inp.focus();
  }
  filterCommandList();
}

function closeCommandPalette() {
  const m = document.getElementById('wevloCommandPaletteModal');
  if (m) {
    m.classList.add('hidden');
    m.classList.remove('flex');
  }
}

function filterCommandList() {
  const query = (document.getElementById('cmdPaletteInput')?.value || '').toLowerCase();
  const listEl = document.getElementById('cmdPaletteList');
  if (!listEl) return;

  const filtered = STUDIO_COMMANDS.filter(c => c.title.toLowerCase().includes(query));
  listEl.innerHTML = "";

  filtered.forEach((cmd, idx) => {
    const isSel = idx === selectedCommandIndex;
    const btn = document.createElement('div');
    btn.className = `p-2.5 rounded-xl flex items-center justify-between cursor-pointer text-xs ${isSel ? 'bg-violet-600 text-white font-bold' : 'bg-slate-900/60 text-slate-300 hover:bg-slate-800'}`;
    btn.innerHTML = `<div class="flex items-center gap-2"><span>${cmd.icon}</span><span>${cmd.title}</span></div><span class="text-[10px] text-slate-400 font-mono">↵ Run</span>`;
    btn.onclick = () => {
      closeCommandPalette();
      cmd.action();
    };
    listEl.appendChild(btn);
  });
}

// Keyboard shortcuts (Ctrl+K / Cmd+K / Arrows / Enter)
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
    e.preventDefault();
    openCommandPalette();
  }
  const modal = document.getElementById('wevloCommandPaletteModal');
  if (modal && !modal.classList.contains('hidden')) {
    if (e.key === 'Escape') closeCommandPalette();
  }
});

function createCommandPaletteDOM() {
  const div = document.createElement('div');
  div.id = 'wevloCommandPaletteModal';
  div.className = 'fixed inset-0 z-[140] hidden items-start justify-center bg-slate-950/80 backdrop-blur-md pt-16 px-4';
  div.innerHTML = `
  <div class="studio-glass w-full max-w-lg rounded-3xl p-4 border border-violet-500/30 space-y-3 shadow-2xl">
    <div class="relative">
      <input id="cmdPaletteInput" oninput="filterCommandList()" type="text" placeholder="Type a command or jump to feature... (Ctrl+K)" class="w-full p-3 bg-slate-950 border border-slate-800 rounded-2xl text-xs font-mono text-white focus:outline-none focus:border-violet-500" />
    </div>
    <div id="cmdPaletteList" class="space-y-1.5 max-h-72 overflow-y-auto"></div>
  </div>`;
  document.body.appendChild(div);

  // Floating mobile ⌘ button (bottom right)
  if (!document.getElementById('mobileCmdPaletteFloatingBtn')) {
    const fBtn = document.createElement('button');
    fBtn.id = 'mobileCmdPaletteFloatingBtn';
    fBtn.className = 'fixed bottom-20 right-4 z-40 w-11 h-11 rounded-2xl bg-violet-600 text-white font-mono font-black text-lg flex items-center justify-center shadow-2xl border border-violet-400/40 lg:hidden';
    fBtn.innerHTML = "⌘";
    fBtn.onclick = openCommandPalette;
    document.body.appendChild(fBtn);
  }
}
