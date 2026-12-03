
// ====================================================================
// FEATURE 1: FILE TREE EXPLORER
// ====================================================================
let fileTreeExpandedFolders = JSON.parse(localStorage.getItem('wevlo_tree_state') || '["app", "src", "main", "java"]');

function renderFileTreeExplorer() {
  const container = document.getElementById('wevloFileTreeContainer');
  if (!container) return;
  const filter = (document.getElementById('treeSearchInput')?.value || '').toLowerCase();

  const paths = Object.keys(WEVLO_FILES);
  const tree = {};

  paths.forEach(p => {
    if (filter && !p.toLowerCase().includes(filter)) return;
    const parts = p.split('/');
    let curr = tree;
    parts.forEach((part, idx) => {
      if (idx === parts.length - 1) {
        curr[part] = null; // file
      } else {
        if (!curr[part]) curr[part] = {};
        curr = curr[part];
      }
    });
  });

  function buildHtml(node, currentPath = '') {
    let html = '<ul class="pl-2 space-y-1 text-xs font-mono">';
    for (const key of Object.keys(node).sort()) {
      const fullPath = currentPath ? `${currentPath}/${key}` : key;
      const isFolder = node[key] !== null;

      if (isFolder) {
        const isExp = fileTreeExpandedFolders.includes(fullPath);
        html += `
          <li class="select-none">
            <div class="flex items-center gap-1.5 py-1 px-1.5 rounded-lg hover:bg-slate-800/60 cursor-pointer text-slate-300" onclick="toggleTreeFolder('${fullPath}')">
              <span class="text-[10px] text-violet-400 font-bold">${isExp ? '▼' : '▶'}</span>
              <span class="text-amber-400">📁</span>
              <span class="font-bold truncate">${key}</span>
            </div>
            ${isExp ? buildHtml(node[key], fullPath) : ''}
          </li>`;
      } else {
        const isAct = fullPath === activeFileName;
        html += `
          <li class="select-none flex items-center justify-between py-1 px-2 rounded-lg hover:bg-slate-800 cursor-pointer ${isAct ? 'bg-violet-600/20 text-violet-300 font-bold border border-violet-500/40' : 'text-slate-400'}" onclick="openFileFromTree('${fullPath}')">
            <div class="flex items-center gap-1.5 truncate">
              <span>📄</span>
              <span class="truncate">${key}</span>
            </div>
            <button onclick="event.stopPropagation(); showFileContextMenu('${fullPath}')" class="text-slate-500 hover:text-white px-1">⋮</button>
          </li>`;
      }
    }
    html += '</ul>';
    return html;
  }

  container.innerHTML = buildHtml(tree);
}

function toggleTreeFolder(path) {
  if (fileTreeExpandedFolders.includes(path)) {
    fileTreeExpandedFolders = fileTreeExpandedFolders.filter(f => f !== path);
  } else {
    fileTreeExpandedFolders.push(path);
  }
  localStorage.setItem('wevlo_tree_state', JSON.stringify(fileTreeExpandedFolders));
  renderFileTreeExplorer();
}

function openFileFromTree(path) {
  saveCurrentEditorText();
  activeFileName = path;
  renderMobileTabs();
  renderFileTreeExplorer();
  switchMobileView('editor');
}

function showFileContextMenu(path) {
  const act = prompt(`Action for ${path}:\n1 = Rename\n2 = Delete\n3 = Cancel`, "1");
  if (act === "1") {
    const newName = prompt("Enter new path/name:", path);
    if (newName && newName !== path) {
      WEVLO_FILES[newName] = WEVLO_FILES[path];
      delete WEVLO_FILES[path];
      if (activeFileName === path) activeFileName = newName;
      renderFileTreeExplorer();
      renderMobileTabs();
    }
  } else if (act === "2") {
    if (confirm(`Delete ${path}?`)) {
      delete WEVLO_FILES[path];
      const remaining = Object.keys(WEVLO_FILES);
      if (activeFileName === path && remaining.length > 0) activeFileName = remaining[0];
      renderFileTreeExplorer();
      renderMobileTabs();
    }
  }
}

function addNewFileToTree() {
  const p = prompt("New file path (e.g., app/src/main/res/values/strings.xml):");
  if (p) {
    if (!WEVLO_FILES[p]) WEVLO_FILES[p] = "";
    activeFileName = p;
    renderFileTreeExplorer();
    renderMobileTabs();
  }
}
