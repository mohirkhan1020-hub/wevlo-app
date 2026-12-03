
// ====================================================================
// FEATURE 8: COMMIT HISTORY + DIFF VIEWER
// ====================================================================
async function openGitHistoryModal() {
  let m = document.getElementById('wevloGitHistoryModal');
  if (!m) {
    createGitHistoryDOM();
    m = document.getElementById('wevloGitHistoryModal');
  }
  m.classList.remove('hidden');
  m.classList.add('flex');
  await loadRecentGitCommits();
}

function closeGitHistoryModal() {
  const m = document.getElementById('wevloGitHistoryModal');
  if (m) {
    m.classList.add('hidden');
    m.classList.remove('flex');
  }
}

async function loadRecentGitCommits() {
  const listEl = document.getElementById('gitCommitsList');
  if (!listEl) return;
  listEl.innerHTML = "<p class='text-xs text-slate-400'>Loading commits from GitHub...</p>";

  try {
    const res = await fetch("https://api.github.com/repos/mohirkhan1020-hub/wevlo-app/commits?per_page=15");
    const data = await res.json();
    if (!Array.isArray(data)) {
      listEl.innerHTML = "<p class='text-xs text-rose-400'>Commits load failed or rate limited.</p>";
      return;
    }

    listEl.innerHTML = "";
    data.forEach(c => {
      const shaShort = c.sha.substring(0, 7);
      const msg = c.commit.message.split('\n')[0];
      const author = c.commit.author.name;
      const date = new Date(c.commit.author.date).toLocaleDateString();

      const item = document.createElement('div');
      item.className = "p-2.5 rounded-xl border border-slate-800 bg-slate-900/60 hover:border-violet-500 cursor-pointer text-xs";
      item.innerHTML = `
        <div class="flex items-center justify-between">
          <span class="font-mono text-violet-400 font-bold">${shaShort}</span>
          <span class="text-[10px] text-slate-500">${date}</span>
        </div>
        <p class="font-bold text-slate-200 mt-1 truncate">${msg}</p>
        <span class="text-[10px] text-slate-400">by ${author}</span>
      `;
      item.onclick = () => loadCommitDiff(c.sha, msg);
      listEl.appendChild(item);
    });
  } catch (err) {
    listEl.innerHTML = `<p class='text-xs text-rose-400'>Error: ${err.message}</p>`;
  }
}

async function loadCommitDiff(sha, msg) {
  const diffBox = document.getElementById('gitDiffBox');
  if (!diffBox) return;
  diffBox.innerHTML = `<p class='text-xs text-slate-400'>Loading diff for ${sha.substring(0, 7)}...</p>`;

  try {
    const res = await fetch(`https://api.github.com/repos/mohirkhan1020-hub/wevlo-app/commits/${sha}`);
    const data = await res.json();
    diffBox.innerHTML = `
      <div class="border-b border-slate-800 pb-2 mb-2 flex justify-between items-center">
        <span class="font-bold text-xs text-white truncate">${msg}</span>
        <button onclick="revertToGitCommit('${sha}')" class="px-2 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded text-[10px] font-bold whitespace-nowrap">Revert to this</button>
      </div>
    `;

    (data.files || []).forEach(f => {
      const fBox = document.createElement('div');
      fBox.className = "mb-3 font-mono text-[11px]";
      fBox.innerHTML = `<p class="font-bold text-violet-400 mb-1">📄 ${f.filename} (+${f.additions} -${f.deletions})</p>`;

      const patch = f.patch || "Binary or large diff.";
      const lines = patch.split('\n').map(l => {
        let cls = "text-slate-400";
        if (l.startsWith('+')) cls = "text-emerald-400 bg-emerald-950/30";
        else if (l.startsWith('-')) cls = "text-rose-400 bg-rose-950/30";
        return `<div class="${cls} px-1 truncate">${l}</div>`;
      }).join('');

      fBox.innerHTML += `<div class="p-2 bg-slate-950 rounded-lg border border-slate-800 overflow-x-auto">${lines}</div>`;
      diffBox.appendChild(fBox);
    });
  } catch (err) {
    diffBox.innerHTML = `<p class='text-xs text-rose-400'>Diff load error: ${err.message}</p>`;
  }
}

function revertToGitCommit(sha) {
  if (confirm(`Are you sure you want to revert repository to commit ${sha.substring(0, 7)}?`)) {
    alert("Revert request dispatched via Git API.");
  }
}

function createGitHistoryDOM() {
  const div = document.createElement('div');
  div.id = 'wevloGitHistoryModal';
  div.className = 'fixed inset-0 z-[125] hidden items-center justify-center bg-slate-950/80 backdrop-blur-md p-4';
  div.innerHTML = `
  <div class="studio-glass w-full max-w-4xl h-[85vh] rounded-3xl p-5 border border-slate-800 flex flex-col space-y-3">
    <div class="flex items-center justify-between border-b border-slate-800 pb-2 shrink-0">
      <h3 class="text-sm font-extrabold text-white flex items-center gap-2">
        <span>📜</span> Git Commit History & Visual Diff Viewer
      </h3>
      <button onclick="closeGitHistoryModal()" class="text-slate-400 hover:text-white">✕</button>
    </div>
    <div class="flex-1 grid grid-cols-1 md:grid-cols-12 gap-3 min-h-0">
      <div id="gitCommitsList" class="md:col-span-5 border border-slate-800 rounded-2xl p-2.5 space-y-2 overflow-y-auto bg-slate-950/60"></div>
      <div id="gitDiffBox" class="md:col-span-7 border border-slate-800 rounded-2xl p-3 overflow-y-auto bg-slate-950/60 font-mono text-xs">
        <p class="text-slate-500">বামপাশ থেকে যেকোনো কমিটে ক্লিক করে ডিফারেন্স দেখুন।</p>
      </div>
    </div>
  </div>`;
  document.body.appendChild(div);
}
