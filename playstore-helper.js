
// ====================================================================
// FEATURE 10: PLAY STORE LISTING HELPER
// ====================================================================
function openPlayStoreHelperModal() {
  let m = document.getElementById('wevloPlayStoreHelperModal');
  if (!m) {
    createPlayStoreHelperDOM();
    m = document.getElementById('wevloPlayStoreHelperModal');
  }
  m.classList.remove('hidden');
  m.classList.add('flex');
  loadPlayStoreSavedData();
}

function closePlayStoreHelperModal() {
  const m = document.getElementById('wevloPlayStoreHelperModal');
  if (m) {
    m.classList.add('hidden');
    m.classList.remove('flex');
  }
}

function updateCharCounters() {
  const title = document.getElementById('psTitle').value;
  const sDesc = document.getElementById('psShortDesc').value;
  const lDesc = document.getElementById('psLongDesc').value;

  document.getElementById('cntTitle').innerText = `${title.length}/50`;
  document.getElementById('cntShort').innerText = `${sDesc.length}/80`;
  document.getElementById('cntLong').innerText = `${lDesc.length}/4000`;

  const data = { title, sDesc, lDesc };
  localStorage.setItem('wevlo_playstore_listing', JSON.stringify(data));
}

function loadPlayStoreSavedData() {
  const saved = JSON.parse(localStorage.getItem('wevlo_playstore_listing') || '{}');
  if (saved.title) document.getElementById('psTitle').value = saved.title;
  if (saved.sDesc) document.getElementById('psShortDesc').value = saved.sDesc;
  if (saved.lDesc) document.getElementById('psLongDesc').value = saved.lDesc;
  updateCharCounters();
  generatePrivacyPolicyMarkdown();
}

function generatePrivacyPolicyMarkdown() {
  const manifest = WEVLO_FILES["AndroidManifest.xml"] || "";
  let permissionsText = "";
  if (manifest.includes("CAMERA")) permissionsText += "- Camera: Required to take pictures within the app.\n";
  if (manifest.includes("LOCATION")) permissionsText += "- Location: Used to provide location-based features.\n";
  if (manifest.includes("INTERNET")) permissionsText += "- Internet: Needed to load cloud resources and communicate with server.\n";

  const md = `# Privacy Policy for Wevlo Studio App
Last updated: ${new Date().toLocaleDateString()}

We value your privacy. This application respects your personal data.

### Permissions Utilized:
${permissionsText || "No sensitive permissions utilized."}

### Data Security:
We do not sell or trade your identifiable information to third parties.

Contact: support@wevlo.app`;

  const ta = document.getElementById('psPrivacyMd');
  if (ta) ta.value = md;
}

async function exportPlayStoreBundleZip() {
  if (typeof JSZip === 'undefined') return;
  const zip = new JSZip();

  const title = document.getElementById('psTitle').value;
  const sDesc = document.getElementById('psShortDesc').value;
  const lDesc = document.getElementById('psLongDesc').value;
  const privacy = document.getElementById('psPrivacyMd').value;

  zip.file("store-listing.txt", `Title: ${title}\n\nShort Description:\n${sDesc}\n\nLong Description:\n${lDesc}`);
  zip.file("privacy-policy.md", privacy);
  zip.file("play-console-checklist.md", `# Google Play Console Requirements Checklist
- [x] Target SDK 33+ or 34+
- [x] 64-bit compliance verified
- [x] App bundle (.aab) created
- [x] Feature graphic (1024x500) created
- [x] Privacy policy URL hosted`);

  const blob = await zip.generateAsync({ type: "blob" });
  saveAs(blob, "playstore-listing-bundle.zip");
  alert("✔ Play Store Listing Bundle (.zip) ডাউনলোড হয়েছে!");
}

function createPlayStoreHelperDOM() {
  const div = document.createElement('div');
  div.id = 'wevloPlayStoreHelperModal';
  div.className = 'fixed inset-0 z-[125] hidden items-center justify-center bg-slate-950/80 backdrop-blur-md p-4';
  div.innerHTML = `
  <div class="studio-glass w-full max-w-xl rounded-3xl p-5 border border-slate-800 space-y-4 max-h-[88vh] overflow-y-auto">
    <div class="flex items-center justify-between border-b border-slate-800 pb-2">
      <h3 class="text-sm font-extrabold text-white flex items-center gap-2">
        <span>🚀</span> Play Store Listing & Privacy Helper
      </h3>
      <button onclick="closePlayStoreHelperModal()" class="text-slate-400 hover:text-white">✕</button>
    </div>

    <div class="space-y-3">
      <div>
        <div class="flex justify-between text-[11px] font-bold text-slate-400 mb-1">
          <span>App Title</span>
          <span id="cntTitle" class="text-violet-400">0/50</span>
        </div>
        <input id="psTitle" maxlength="50" oninput="updateCharCounters()" type="text" placeholder="My Awesome Android App" class="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" />
      </div>

      <div>
        <div class="flex justify-between text-[11px] font-bold text-slate-400 mb-1">
          <span>Short Description</span>
          <span id="cntShort" class="text-violet-400">0/80</span>
        </div>
        <input id="psShortDesc" maxlength="80" oninput="updateCharCounters()" type="text" placeholder="Fast and secure mobile utility..." class="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" />
      </div>

      <div>
        <div class="flex justify-between text-[11px] font-bold text-slate-400 mb-1">
          <span>Full Description</span>
          <span id="cntLong" class="text-violet-400">0/4000</span>
        </div>
        <textarea id="psLongDesc" maxlength="4000" rows="3" oninput="updateCharCounters()" placeholder="Complete description with features..." class="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"></textarea>
      </div>

      <div>
        <label class="block text-[11px] font-bold text-slate-400 mb-1">Auto-Generated Privacy Policy (Markdown)</label>
        <textarea id="psPrivacyMd" rows="4" class="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-300"></textarea>
      </div>

      <button onclick="exportPlayStoreBundleZip()" class="w-full py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-bold">
        📥 Export Play Store Bundle (.zip)
      </button>
    </div>
  </div>`;
  document.body.appendChild(div);
}
