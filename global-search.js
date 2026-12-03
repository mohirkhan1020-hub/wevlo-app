
// ====================================================================
// FEATURE 9: GLOBAL SEARCH ACROSS ALL FILES
// ====================================================================
function openGlobalSearchModal() {
  let m = document.getElementById('wevloGlobalSearchModal');
  if (!m) {
    createGlobalSearchDOM();
    m = document.getElementById('wevloGlobalSearchModal');
  }
  m.classList.remove('hidden');
  m.classList.add('flex');
  document.getElementById('globalSearchQuery')?.focus();
}

function closeGlobalSearchModal() {
  const m = document.getElementById('wevloGlobalSearchModal');
  if (m) {
    m.classList.add('hidden');
    m.classList.remove('flex');
  }
}

function executeGlobalSearch() {
  const query = document.getElementById('globalSearchQuery').value;
  const isCase = document.getElementById('globalSearchCase').checked;
  const isRegex = document.getElementById('globalSearchRegex').checked;
  const resultsBox = document.getElementById('globalSearchResults');

  if (!query) {
    resultsBox.innerHTML = "<p class='text-xs text-slate-500'>Enter search keyword.</p>";
    return;
  }

  let pattern;
  try {
    pattern = isRegex ? new RegExp(query, isCase ? 'g' : 'gi') : null;
  } catch(e) {
    resultsBox.innerHTML = `<p class='text-xs text-rose-400'>Invalid Regex: ${e.message}</p>`;
    return;
  }

  resultsBox.innerHTML = "";
  let totalMatches = 0;

  for (const [path, content] of Object.entries(WEVLO_FILES)) {
    const lines = content.split('\n');
    const matchedLines = [];

    lines.forEach((line, idx) => {
      let match = false;
      if (pattern) {
        match = pattern.test(line);
      } else {
        match = isCase ? line.includes(query) : line.toLowerCase().includes(query.toLowerCase());
      }
      if (match) {
        matchedLines.push({ lineNum: idx + 1, text: line.trim() });
        totalMatches++;
      }
    });

    if (matchedLines.length > 0) {
      const fileCard = document.createElement('div');
      fileCard.className = "p-2.5 bg-slate-900 rounded-xl border border-slate-800 space-y-1.5";
      fileCard.innerHTML = `<p class="font-bold text-xs text-violet-400">📄 ${path} (${matchedLines.length})</p>`;

      matchedLines.forEach(m => {
        const item = document.createElement('div');
        item.className = "p-1.5 bg-slate-950 rounded hover:bg-slate-800 cursor-pointer font-mono text-[11px] text-slate-300 truncate";
        item.innerHTML = `<span class="text-slate-500 font-bold">${m.lineNum}:</span> ${m.text}`;
        item.onclick = () => {
          closeGlobalSearchModal();
          openFileFromTree(path);
        };
        fileCard.appendChild(item);
      });
      resultsBox.appendChild(fileCard);
    }
  }

  if (totalMatches === 0) {
    resultsBox.innerHTML = "<p class='text-xs text-slate-500'>No matches found.</p>";
  }
}

function executeGlobalReplaceAll() {
  const searchQ = document.getElementById('globalSearchQuery').value;
  const replaceQ = document.getElementById('globalReplaceQuery').value;
  if (!searchQ) return;

  if (confirm(`Are you sure you want to replace '${searchQ}' with '${replaceQ}' across all files?`)) {
    let replacedCount = 0;
    for (const [path, content] of Object.entries(WEVLO_FILES)) {
      if (content.includes(searchQ)) {
        WEVLO_FILES[path] = content.split(searchQ).join(replaceQ);
        replacedCount++;
      }
    }
    saveCurrentEditorText();
    renderMobileTabs();
    alert(`✔ Replacement completed in ${replacedCount} files!`);
    executeGlobalSearch();
  }
}

// ⌘/Ctrl+Shift+F shortcut
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'F' || e.key === 'f')) {
    e.preventDefault();
    openGlobalSearchModal();
  }
});

function createGlobalSearchDOM() {
  const div = document.createElement('div');
  div.id = 'wevloGlobalSearchModal';
  div.className = 'fixed inset-0 z-[125] hidden items-center justify-center bg-slate-950/80 backdrop-blur-md p-4';
  div.innerHTML = `
  <div class="studio-glass w-full max-w-xl rounded-3xl p-5 border border-slate-800 space-y-4 max-h-[85vh] flex flex-col">
    <div class="flex items-center justify-between border-b border-slate-800 pb-2 shrink-0">
      <h3 class="text-sm font-extrabold text-white flex items-center gap-2">
        <span>🔎</span> Global Search & Replace (Ctrl+Shift+F)
      </h3>
      <button onclick="closeGlobalSearchModal()" class="text-slate-400 hover:text-white">✕</button>
    </div>
    <div class="space-y-2 shrink-0">
      <input id="globalSearchQuery" oninput="executeGlobalSearch()" type="text" placeholder="Search across all project files..." class="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" />
      <div class="flex gap-2">
        <input id="globalReplaceQuery" type="text" placeholder="Replace with..." class="flex-1 p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" />
        <button onclick="executeGlobalReplaceAll()" class="px-3 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold whitespace-nowrap">Replace All</button>
      </div>
      <div class="flex items-center gap-4 text-[11px] text-slate-400 pt-1">
        <label class="flex items-center gap-1 cursor-pointer"><input id="globalSearchCase" type="checkbox" onchange="executeGlobalSearch()" /> Match Case</label>
        <label class="flex items-center gap-1 cursor-pointer"><input id="globalSearchRegex" type="checkbox" onchange="executeGlobalSearch()" /> Regex</label>
      </div>
    </div>
    <div id="globalSearchResults" class="flex-1 overflow-y-auto space-y-2 pt-2 border-t border-slate-800"></div>
  </div>`;
  document.body.appendChild(div);
}
