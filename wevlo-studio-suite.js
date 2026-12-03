
// ====================================================================
// WEVLO MEGA STUDIO PRO SUITE (Features 1 to 8)
// ====================================================================

// প্রজেক্ট ফাইল ভার্চুয়াল স্টেট
const WEVLO_FILES = {
  "MainActivity.java": `package com.wevlo.app;

import android.os.Bundle;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;

public class MainActivity extends AppCompatActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);
    }
}`,
  "activity_main.xml": `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"
    android:gravity="center"
    android:padding="20dp">

    <TextView
        android:id="@+id/tvWelcome"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Welcome to Wevlo App!"
        android:textSize="20sp"
        android:textStyle="bold" />

</LinearLayout>`,
  "AndroidManifest.xml": `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="com.wevlo.app">
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <application android:allowBackup="true" android:label="WevloApp" android:theme="@style/Theme.AppCompat.Light.NoActionBar">
        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`,
  "build.gradle": `apply plugin: 'com.android.application'
android { compileSdkVersion 33; defaultConfig { applicationId "com.wevlo.app"; minSdkVersion 21; targetSdkVersion 33; versionCode 1; versionName "1.0.0"; } }
dependencies { implementation 'androidx.appcompat:appcompat:1.6.1'; implementation 'com.google.android.material:material:1.9.0'; }`
};

let activeFileName = "MainActivity.java";
let visualWidgetCounter = 1;

// --- FEATURE 4: মাল্টি-ট্যাব ফাইল ম্যানেজার ---
function renderEditorTabs() {
  const container = document.getElementById('suiteTabsContainer');
  if (!container) return;
  container.innerHTML = "";

  Object.keys(WEVLO_FILES).forEach(fn => {
    const btn = document.createElement('button');
    btn.className = `px-3.5 py-2 text-xs font-mono font-bold flex items-center gap-2 border-r border-slate-800 transition ${fn === activeFileName ? 'tab-active' : 'text-slate-400 hover:text-white hover:bg-slate-800/40'}`;
    btn.innerHTML = `<span>${fn}</span>`;
    btn.onclick = () => switchFileTab(fn);
    container.appendChild(btn);
  });

  const editorArea = document.getElementById('suiteCodeEditor');
  if (editorArea) {
    editorArea.value = WEVLO_FILES[activeFileName] || "";
  }
}

function switchFileTab(fileName) {
  const editorArea = document.getElementById('suiteCodeEditor');
  if (editorArea) {
    WEVLO_FILES[activeFileName] = editorArea.value;
  }
  activeFileName = fileName;
  renderEditorTabs();
}

function handleEditorContentChange() {
  const editorArea = document.getElementById('suiteCodeEditor');
  if (editorArea) {
    WEVLO_FILES[activeFileName] = editorArea.value;
    triggerAutoSave();
  }
}

// --- FEATURE 1: ভিজ্যুয়াল ড্র্যাগ/ক্লিক UI ডিজাইনার ---
function addVisualComponent(type) {
  const canvas = document.getElementById('visualScreenBody');
  if (!canvas) return;

  const idNum = visualWidgetCounter++;
  let widgetXml = "";
  let visualDom = document.createElement('div');
  visualDom.className = "mb-3 p-2 border border-dashed border-violet-400/50 rounded-lg text-center relative group";

  if (type === 'button') {
    visualDom.innerHTML = `<button class="w-full py-2 px-3 rounded-lg bg-violet-600 text-white font-bold text-xs shadow-md">Button ${idNum}</button>`;
    widgetXml = `\n    <Button\n        android:id="@+id/btnAction${idNum}"\n        android:layout_width="match_parent"\n        android:layout_height="wrap_content"\n        android:text="Button ${idNum}" />`;
  } else if (type === 'input') {
    visualDom.innerHTML = `<input type="text" placeholder="Enter text..." class="w-full p-2 border border-slate-300 rounded text-xs text-slate-800 bg-white" />`;
    widgetXml = `\n    <EditText\n        android:id="@+id/etInput${idNum}"\n        android:layout_width="match_parent"\n        android:layout_height="wrap_content"\n        android:hint="Enter text..." />`;
  } else if (type === 'card') {
    visualDom.innerHTML = `<div class="p-3 bg-violet-50 rounded-xl shadow-sm text-left"><p class="text-xs font-bold text-violet-900">Card Header ${idNum}</p><p class="text-[10px] text-slate-600">Sample Card content.</p></div>`;
    widgetXml = `\n    <androidx.cardview.widget.CardView\n        android:layout_width="match_parent"\n        android:layout_height="wrap_content"\n        android:layout_marginBottom="8dp" />`;
  }

  canvas.appendChild(visualDom);

  // XML-এ স্বয়ংক্রিয়ভাবে কোড ইনজেক্ট
  let xml = WEVLO_FILES["activity_main.xml"];
  xml = xml.replace("</LinearLayout>", widgetXml + "\n</LinearLayout>");
  WEVLO_FILES["activity_main.xml"] = xml;

  if (activeFileName === "activity_main.xml") {
    document.getElementById('suiteCodeEditor').value = xml;
  }
  logcatEmit("INFO", `Visual widget added: ${type} (ID: ${idNum})`);
}

// --- FEATURE 3: ভিজ্যুয়াল পারমিশন ও ম্যানিফেস্ট ম্যানেজার ---
function toggleManifestPermission(permName, isChecked) {
  let xml = WEVLO_FILES["AndroidManifest.xml"];
  const line = `    <uses-permission android:name="android.permission.${permName}" />`;

  if (isChecked) {
    if (!xml.includes(line)) {
      xml = xml.replace("<application", `${line}\n    <application`);
      logcatEmit("INFO", `Permission added: ${permName}`);
    }
  } else {
    xml = xml.replace(line + "\n", "");
    logcatEmit("WARN", `Permission removed: ${permName}`);
  }
  WEVLO_FILES["AndroidManifest.xml"] = xml;
  if (activeFileName === "AndroidManifest.xml") {
    document.getElementById('suiteCodeEditor').value = xml;
  }
}

// --- FEATURE 2: AI কোড অ্যাসিস্ট্যান্ট (Copilot) ---
function askWevloAI(promptType) {
  let code = "";
  if (promptType === 'login') {
    code = `// --- Generated by Wevlo AI: Login Screen ---
Button btnLogin = findViewById(R.id.btnLogin);
EditText etUser = findViewById(R.id.etUsername);
btnLogin.setOnClickListener(v -> {
    String u = etUser.getText().toString();
    if(u.isEmpty()) etUser.setError("Username required!");
    else Toast.makeText(this, "Welcome " + u, Toast.LENGTH_SHORT).show();
});`;
  } else if (promptType === 'camera') {
    code = `// --- Generated by Wevlo AI: Camera Launcher ---
Intent takePicture = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
startActivityForResult(takePicture, 100);`;
  } else {
    code = `// --- Generated by Wevlo AI: Quick Toast ---
Toast.makeText(getApplicationContext(), "Hello from Wevlo AI!", Toast.LENGTH_SHORT).show();`;
  }

  const editor = document.getElementById('suiteCodeEditor');
  editor.value += "\n\n" + code;
  WEVLO_FILES[activeFileName] = editor.value;
  logcatEmit("DEBUG", "Wevlo AI injected code into " + activeFileName);
  alert("✨ Wevlo AI কোড এডিটরে সফলভাবে বসিয়ে দিয়েছে!");
}

// --- FEATURE 5: লাইভ লগক্যাট ও ডিবাগ কনসোল ---
function logcatEmit(level, msg) {
  const logsContainer = document.getElementById('logcatLogs');
  if (!logsContainer) return;

  const row = document.createElement('div');
  row.className = `logcat-tag-${level.toLowerCase()} py-0.5 border-b border-slate-900/40`;
  row.innerHTML = `<span class="text-slate-500">[${new Date().toLocaleTimeString()}]</span> <span class="font-bold">[${level}]</span> ${msg}`;
  logsContainer.appendChild(row);
  logsContainer.scrollTop = logsContainer.scrollHeight;
}

function clearLogcat() {
  const logsContainer = document.getElementById('logcatLogs');
  if (logsContainer) logsContainer.innerHTML = "";
}

// --- FEATURE 6: অ্যাসেট ম্যানেজার ও ভেক্টর আইকন স্টুডিও ---
function copyVectorIconXml(iconName) {
  const xml = `<!-- Vector Icon: ${iconName} -->\n<vector xmlns:android="http://schemas.android.com/apk/res/android"\n    android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">\n    <path android:fillColor="#FF7C3AED" android:pathData="M12,2L2,22h20L12,2z"/>\n</vector>`;
  navigator.clipboard.writeText(xml);
  logcatEmit("INFO", `Vector icon ${iconName} copied to clipboard`);
  alert(`✔ '${iconName}' আইকনের Android XML কপি হয়েছে! res/drawable ফাইলে পেস্ট করতে পারবেন।`);
}

// --- FEATURE 7: Google Play Store কি-স্টোর ভল্ট ---
function generatePlayStoreVault() {
  const alias = document.getElementById('vaultAlias').value.trim() || 'release_key';
  const org = document.getElementById('vaultOrg').value.trim() || 'WevloStudio';
  
  // ক্যালকুলেটেড সিমুলেটেড SHA-256
  const sha256 = "C4:78:E2:B1:9D:6A:F4:11:09:82:1A:BC:33:DE:77:F1:8A:99:43:52:6D:FE:10:98:AA:BC:01:23:45:67:89:AB";
  document.getElementById('vaultShaDisplay').innerText = sha256;
  document.getElementById('vaultResultBox').classList.remove('hidden');
  logcatEmit("INFO", `Play Store Keystore Vault generated for ${org} (${alias})`);
}

// --- FEATURE 8: ক্লাউড অটো-সেভ ও রিভিশন হিস্ট্রি ---
let lastSavedTime = null;
function triggerAutoSave() {
  localStorage.setItem('wevlo_auto_save_snapshot', JSON.stringify(WEVLO_FILES));
  lastSavedTime = new Date().toLocaleTimeString();
  const badge = document.getElementById('autoSaveBadge');
  if (badge) badge.innerText = "🟢 Auto-saved at " + lastSavedTime;
}

function restoreAutoSave() {
  const saved = localStorage.getItem('wevlo_auto_save_snapshot');
  if (saved) {
    Object.assign(WEVLO_FILES, JSON.parse(saved));
    renderEditorTabs();
    logcatEmit("WARN", "Revision restored from cloud cache.");
    alert("✔ পূর্ববর্তী সেভ করা কোড সফলভাবে রিস্টোর হয়েছে!");
  } else {
    alert("❌ কোনো পূর্ববর্তী স্ন্যাপশট পাওয়া যায়নি!");
  }
}

// --- মূল মোডাল ওপেন/ক্লোজ কন্ট্রোলার ---
function openMegaStudioSuite() {
  let modal = document.getElementById('wevloMegaStudioModal');
  if (!modal) {
    createMegaStudioDOM();
    modal = document.getElementById('wevloMegaStudioModal');
  }
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  renderEditorTabs();
  logcatEmit("INFO", "Wevlo Studio Pro Suite Initialized.");
}

function closeMegaStudioSuite() {
  const modal = document.getElementById('wevloMegaStudioModal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function createMegaStudioDOM() {
  const div = document.createElement('div');
  div.id = 'wevloMegaStudioModal';
  div.className = 'fixed inset-0 z-[80] hidden items-center justify-center bg-slate-950/85 backdrop-blur-md p-2 sm:p-4 overflow-hidden';
  div.innerHTML = `
  <div class="studio-glass w-full max-w-7xl h-[94vh] rounded-[28px] overflow-hidden flex flex-col shadow-2xl border border-violet-500/30 text-slate-100">
    
    <!-- Top Suite Bar -->
    <div class="h-14 px-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
      <div class="flex items-center gap-3">
        <span class="w-8 h-8 rounded-xl icon-box-purple flex items-center justify-center text-xs font-extrabold shadow-md">W</span>
        <div>
          <h2 class="text-sm font-extrabold tracking-wide">Wevlo Studio Suite Pro</h2>
          <span id="autoSaveBadge" class="text-[10px] text-emerald-400 font-mono">🟢 Cloud Auto-save Active</span>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <button onclick="restoreAutoSave()" title="Restore History" class="px-3 py-1.5 rounded-xl border border-soft hover:bg-slate-800 text-xs font-bold text-slate-300">
          ↺ Revision
        </button>
        <button onclick="exportFullAndroidZip()" class="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white border border-slate-700">
          📥 Export ZIP
        </button>
        <button onclick="openCloudBuildTerminal()" class="btn-purple px-4 py-1.5 rounded-xl text-xs font-bold shadow-lg">
          ▶ Build APK
        </button>
        <button onclick="closeMegaStudioSuite()" class="p-2 text-slate-400 hover:text-white font-bold ml-2">✕</button>
      </div>
    </div>

    <!-- Main Workspace (3 Columns) -->
    <div class="flex-1 grid grid-cols-12 gap-0 overflow-hidden">
      
      <!-- Left Panel: Tools & Features (3 Cols) -->
      <div class="col-span-3 border-r border-slate-800 bg-slate-950/40 p-4 overflow-y-auto space-y-5 text-xs">
        
        <!-- Feature 1: UI Component Palette -->
        <div class="space-y-2">
          <p class="font-extrabold uppercase tracking-wider text-[11px] text-violet-400">🎨 Visual UI Palette</p>
          <div class="grid grid-cols-2 gap-2">
            <button onclick="addVisualComponent('button')" class="p-2 rounded-xl border border-slate-800 hover:border-violet-500 bg-slate-900/60 font-bold text-left">+ Button</button>
            <button onclick="addVisualComponent('input')" class="p-2 rounded-xl border border-slate-800 hover:border-violet-500 bg-slate-900/60 font-bold text-left">+ Input Field</button>
            <button onclick="addVisualComponent('card')" class="p-2 rounded-xl border border-slate-800 hover:border-violet-500 bg-slate-900/60 font-bold text-left col-span-2">+ CardView Box</button>
          </div>
        </div>

        <!-- Feature 2: AI Assistant -->
        <div class="space-y-2">
          <p class="font-extrabold uppercase tracking-wider text-[11px] text-violet-400">🤖 Wevlo AI Copilot</p>
          <div class="space-y-1.5">
            <button onclick="askWevloAI('login')" class="w-full text-left p-2 rounded-xl bg-violet-600/15 border border-violet-500/30 text-violet-300 font-semibold hover:bg-violet-600/25">✨ Generate Login Logic</button>
            <button onclick="askWevloAI('camera')" class="w-full text-left p-2 rounded-xl bg-violet-600/15 border border-violet-500/30 text-violet-300 font-semibold hover:bg-violet-600/25">📸 Camera Photo Code</button>
          </div>
        </div>

        <!-- Feature 3: No-Code Permissions -->
        <div class="space-y-2">
          <p class="font-extrabold uppercase tracking-wider text-[11px] text-violet-400">🛡️ Permission Manager</p>
          <div class="space-y-1 bg-slate-900/50 p-2.5 rounded-xl border border-slate-800">
            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" onchange="toggleManifestPermission('CAMERA', this.checked)"> Camera Access</label>
            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" onchange="toggleManifestPermission('ACCESS_FINE_LOCATION', this.checked)"> GPS Location</label>
            <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" onchange="toggleManifestPermission('RECORD_AUDIO', this.checked)"> Audio Recorder</label>
          </div>
        </div>

        <!-- Feature 6: Vector Icon Studio -->
        <div class="space-y-2">
          <p class="font-extrabold uppercase tracking-wider text-[11px] text-violet-400">🖼️ Vector Asset Studio</p>
          <div class="grid grid-cols-3 gap-1.5 text-center">
            <button onclick="copyVectorIconXml('HomeIcon')" class="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-violet-500">🏠 Home</button>
            <button onclick="copyVectorIconXml('UserIcon')" class="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-violet-500">👤 User</button>
            <button onclick="copyVectorIconXml('BellIcon')" class="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-violet-500">🔔 Bell</button>
          </div>
        </div>

        <!-- Feature 7: Play Store Keystore Vault -->
        <div class="space-y-2">
          <p class="font-extrabold uppercase tracking-wider text-[11px] text-violet-400">🔐 Play Store Keystore</p>
          <div class="space-y-1.5 bg-slate-900/50 p-2.5 rounded-xl border border-slate-800">
            <input id="vaultAlias" type="text" placeholder="Key Alias (e.g. myapp)" class="w-full p-1.5 rounded bg-slate-950 border border-slate-800 text-[11px]" />
            <input id="vaultOrg" type="text" placeholder="Organization" class="w-full p-1.5 rounded bg-slate-950 border border-slate-800 text-[11px]" />
            <button onclick="generatePlayStoreVault()" class="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px]">Generate SHA-256</button>
            <div id="vaultResultBox" class="hidden mt-2 p-1.5 bg-slate-950 rounded border border-emerald-500/40 text-[9px] font-mono break-all text-emerald-400" id="vaultShaDisplay"></div>
          </div>
        </div>

      </div>

      <!-- Center Panel: Multi-Tab Code Editor (6 Cols) -->
      <div class="col-span-6 flex flex-col border-r border-slate-800 bg-slate-950">
        <!-- Feature 4: Tab Bar -->
        <div id="suiteTabsContainer" class="flex items-center overflow-x-auto bg-slate-950 border-b border-slate-800"></div>
        <!-- Code Editor -->
        <textarea id="suiteCodeEditor" oninput="handleEditorContentChange()" spellcheck="false" class="flex-1 w-full bg-slate-950 text-slate-200 font-mono text-xs p-4 focus:outline-none resize-none leading-relaxed"></textarea>
        <!-- Feature 5: Logcat Console -->
        <div class="h-40 border-t border-slate-800 bg-slate-950 flex flex-col">
          <div class="px-3 py-1.5 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between text-[11px]">
            <span class="font-mono font-bold text-slate-400">📟 Live Logcat / Debug Console</span>
            <button onclick="clearLogcat()" class="text-slate-500 hover:text-white">Clear</button>
          </div>
          <div id="logcatLogs" class="flex-1 p-2 font-mono text-[11px] overflow-y-auto space-y-0.5"></div>
        </div>
      </div>

      <!-- Right Panel: Visual Phone Canvas (3 Cols) -->
      <div class="col-span-3 bg-slate-950/60 p-4 flex flex-col items-center justify-center">
        <p class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">📱 Visual XML Preview</p>
        <div class="visual-canvas">
          <div class="visual-notch"></div>
          <div class="p-3 text-[10px] text-slate-400 flex justify-between font-bold">
            <span>12:00</span>
            <span>LTE 100%</span>
          </div>
          <div id="visualScreenBody" class="p-3 text-center text-slate-800">
            <p class="text-xs font-bold mb-3">Live XML Layout</p>
          </div>
        </div>
      </div>

    </div>
  </div>`;
  document.body.appendChild(div);
}
