
// ====================================================================
// WEVLO MOBILE-FIRST STUDIO SUITE ENGINE
// ====================================================================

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
        android:text="Welcome to Wevlo Mobile App!"
        android:textSize="18sp"
        android:textStyle="bold" />

</LinearLayout>`,
  "AndroidManifest.xml": `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="com.wevlo.app">
    <uses-permission android:name="android.permission.INTERNET" />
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
let currentMobileView = "editor";
let visualCounter = 1;

// মোবাইল ভিউ সুইচিং (Editor / Designer / Tools / Logcat)
function switchMobileView(viewName) {
  currentMobileView = viewName;
  ['editor', 'designer', 'tools', 'logcat'].forEach(v => {
    const pane = document.getElementById(`pane_${v}`);
    const chip = document.getElementById(`chip_${v}`);
    if (pane) pane.style.display = (v === viewName ? 'flex' : 'none');
    if (chip) {
      if (v === viewName) chip.classList.add('active');
      else chip.classList.remove('active');
    }
  });

  if (viewName === 'editor') renderMobileTabs();
}

// ফাইল ট্যাব রেন্ডার
function renderMobileTabs() {
  const container = document.getElementById('mobileFileTabs');
  if (!container) return;
  container.innerHTML = "";

  Object.keys(WEVLO_FILES).forEach(fn => {
    const btn = document.createElement('button');
    btn.className = `px-3 py-1.5 text-xs font-mono font-bold rounded-lg whitespace-nowrap transition ${fn === activeFileName ? 'bg-violet-600 text-white' : 'bg-slate-900 text-slate-400'}`;
    btn.innerText = fn;
    btn.onclick = () => {
      saveCurrentEditorText();
      activeFileName = fn;
      renderMobileTabs();
    };
    container.appendChild(btn);
  });

  const ta = document.getElementById('mobileCodeArea');
  if (ta) ta.value = WEVLO_FILES[activeFileName] || "";
}

function saveCurrentEditorText() {
  const ta = document.getElementById('mobileCodeArea');
  if (ta) {
    WEVLO_FILES[activeFileName] = ta.value;
    localStorage.setItem('wevlo_mob_snapshot', JSON.stringify(WEVLO_FILES));
    const badge = document.getElementById('mobSaveBadge');
    if (badge) badge.innerText = "Saved: " + new Date().toLocaleTimeString();
  }
}

// মোবাইলের শর্টকাট সিম্বল ইনজেকশন
function insertSymbol(sym) {
  const ta = document.getElementById('mobileCodeArea');
  if (!ta) return;

  const start = ta.selectionStart;
  const end = ta.selectionEnd;
  const text = ta.value;

  if (sym === 'Tab') sym = "    ";

  ta.value = text.substring(0, start) + sym + text.substring(end);
  ta.selectionStart = ta.selectionEnd = start + sym.length;
  ta.focus();
  saveCurrentEditorText();
}

// ভিজ্যুয়াল UI উপাদান যুক্ত করা
function addMobileWidget(type) {
  const canvas = document.getElementById('mobVisualCanvas');
  if (!canvas) return;

  const num = visualCounter++;
  let widgetXml = "";
  const el = document.createElement('div');
  el.className = "mb-3 w-full";

  if (type === 'button') {
    el.innerHTML = `<button class="w-full py-2.5 bg-violet-600 text-white rounded-xl font-bold text-xs shadow-md">Button ${num}</button>`;
    widgetXml = `\n    <Button\n        android:id="@+id/btnAction${num}"\n        android:layout_width="match_parent"\n        android:layout_height="wrap_content"\n        android:text="Button ${num}" />`;
  } else if (type === 'input') {
    el.innerHTML = `<input type="text" placeholder="Input text..." class="w-full p-2.5 border border-slate-300 rounded-xl text-xs bg-white text-slate-900" />`;
    widgetXml = `\n    <EditText\n        android:id="@+id/etInput${num}"\n        android:layout_width="match_parent"\n        android:layout_height="wrap_content"\n        android:hint="Enter text..." />`;
  } else if (type === 'card') {
    el.innerHTML = `<div class="p-3 bg-violet-50 rounded-xl border border-violet-200 text-left"><p class="text-xs font-bold text-violet-900">Card Header ${num}</p><p class="text-[10px] text-slate-600">Sample Card content.</p></div>`;
    widgetXml = `\n    <androidx.cardview.widget.CardView\n        android:layout_width="match_parent"\n        android:layout_height="wrap_content"\n        android:layout_marginBottom="8dp" />`;
  }

  canvas.appendChild(el);

  let xml = WEVLO_FILES["activity_main.xml"];
  xml = xml.replace("</LinearLayout>", widgetXml + "\n</LinearLayout>");
  WEVLO_FILES["activity_main.xml"] = xml;

  logcatEmit("INFO", `Added visual ${type} to XML`);
  alert(`✔ ${type.toUpperCase()} মোবাইল লেআউটে এবং activity_main.xml-এ যুক্ত হয়েছে!`);
}

// Wevlo AI মোবাইল অ্যাসিস্ট্যান্ট
function askMobileAI(type) {
  let snippet = "";
  if (type === 'login') {
    snippet = `// Wevlo AI: Login Logic
Button btnLogin = findViewById(R.id.btnLogin);
btnLogin.setOnClickListener(v -> {
    Toast.makeText(this, "Login Clicked!", Toast.LENGTH_SHORT).show();
});`;
  } else if (type === 'camera') {
    snippet = `// Wevlo AI: Camera Launch
Intent intent = new Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE);
startActivityForResult(intent, 101);`;
  }

  const ta = document.getElementById('mobileCodeArea');
  ta.value += "\n\n" + snippet;
  saveCurrentEditorText();
  switchMobileView('editor');
  alert("✨ Wevlo AI কোড এডিটরে পেস্ট করে দিয়েছে!");
}

// পারমিশন টগল
function toggleMobilePerm(perm, chk) {
  let xml = WEVLO_FILES["AndroidManifest.xml"];
  const line = `    <uses-permission android:name="android.permission.${perm}" />`;
  if (chk) {
    if (!xml.includes(line)) xml = xml.replace("<application", `${line}\n    <application`);
  } else {
    xml = xml.replace(line + "\n", "");
  }
  WEVLO_FILES["AndroidManifest.xml"] = xml;
  logcatEmit("WARN", `Permission ${perm} toggled: ${chk}`);
}

// লগক্যাট
function logcatEmit(tag, msg) {
  const container = document.getElementById('mobLogcatBody');
  if (!container) return;
  const d = document.createElement('div');
  d.className = "py-0.5 border-b border-slate-900 text-[11px] font-mono";
  d.innerHTML = `<span class="text-slate-500">${new Date().toLocaleTimeString()}</span> <span class="text-violet-400 font-bold">[${tag}]</span> <span class="text-slate-300">${msg}</span>`;
  container.appendChild(d);
  container.scrollTop = container.scrollHeight;
}

// মোডাল লঞ্চার
function openMegaStudioSuite() {
  let dom = document.getElementById('mobileStudioApp');
  if (!dom) {
    createMobileStudioDOM();
    dom = document.getElementById('mobileStudioApp');
  }
  dom.classList.remove('hidden');
  switchMobileView('editor');
  logcatEmit("SYSTEM", "Wevlo Mobile Studio Initialized.");
}

function closeMegaStudioSuite() {
  const dom = document.getElementById('mobileStudioApp');
  if (dom) dom.classList.add('hidden');
}

function createMobileStudioDOM() {
  const div = document.createElement('div');
  div.id = 'mobileStudioApp';
  div.className = 'mobile-studio-fullscreen hidden text-slate-100 font-sans';
  div.innerHTML = `
    <!-- 1. Ultra-Compact Mobile Header -->
    <div class="h-13 px-3 py-2 bg-slate-950 border-b border-slate-800 flex items-center justify-between shrink-0">
      <div class="flex items-center gap-2">
        <button onclick="closeMegaStudioSuite()" class="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-slate-300 font-bold text-sm">✕</button>
        <div>
          <h2 class="text-xs font-black tracking-tight leading-none text-white">Wevlo Studio</h2>
          <span id="mobSaveBadge" class="text-[9px] text-emerald-400 font-mono">Auto-saved</span>
        </div>
      </div>
      <div class="flex items-center gap-1.5">
        <button onclick="exportFullAndroidZip()" class="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-[11px] font-bold text-slate-200">
          📥 ZIP
        </button>
        <button onclick="openCloudBuildTerminal()" class="px-3 py-1.5 bg-violet-600 hover:bg-violet-500 rounded-lg text-[11px] font-bold text-white shadow-lg">
          ▶ Build
        </button>
      </div>
    </div>

    <!-- 2. Mobile 4-Mode Selector (Horizontal Tabs) -->
    <div class="px-3 py-2 bg-slate-950 border-b border-slate-800 flex items-center gap-2 overflow-x-auto shrink-0">
      <button id="chip_editor" onclick="switchMobileView('editor')" class="mobile-nav-chip active">📝 Code Editor</button>
      <button id="chip_designer" onclick="switchMobileView('designer')" class="mobile-nav-chip">🎨 UI Designer</button>
      <button id="chip_tools" onclick="switchMobileView('tools')" class="mobile-nav-chip">🛠️ Tools & AI</button>
      <button id="chip_logcat" onclick="switchMobileView('logcat')" class="mobile-nav-chip">📟 Logcat</button>
    </div>

    <!-- 3. Dynamic Panes -->
    <div class="flex-1 flex flex-col min-h-0 overflow-hidden relative bg-slate-950">
      
      <!-- PANE 1: CODE EDITOR (Mobile Fullscreen) -->
      <div id="pane_editor" class="flex-1 flex flex-col h-full overflow-hidden">
        <!-- File Tabs -->
        <div id="mobileFileTabs" class="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900/60 overflow-x-auto shrink-0 border-b border-slate-800"></div>
        <!-- Mobile Virtual Keyboard Helper -->
        <div class="mobile-sym-bar shrink-0">
          <button class="mobile-sym-btn" onclick="insertSymbol('Tab')">Tab</button>
          <button class="mobile-sym-btn" onclick="insertSymbol('{')">{</button>
          <button class="mobile-sym-btn" onclick="insertSymbol('}')">}</button>
          <button class="mobile-sym-btn" onclick="insertSymbol('(')">(</button>
          <button class="mobile-sym-btn" onclick="insertSymbol(')')">)</button>
          <button class="mobile-sym-btn" onclick="insertSymbol('<')">&lt;</button>
          <button class="mobile-sym-btn" onclick="insertSymbol('>')">&gt;</button>
          <button class="mobile-sym-btn" onclick="insertSymbol(';')">;</button>
          <button class="mobile-sym-btn" onclick="insertSymbol('=')">=</button>
          <button class="mobile-sym-btn" onclick="insertSymbol('\"')">"</button>
          <button class="mobile-sym-btn" onclick="insertSymbol('/')">/</button>
          <button class="mobile-sym-btn" onclick="insertSymbol(':')">:</button>
          <button class="mobile-sym-btn" onclick="insertSymbol('.')">.</button>
        </div>
        <!-- Textarea Editor -->
        <textarea id="mobileCodeArea" oninput="saveCurrentEditorText()" spellcheck="false" class="flex-1 w-full bg-slate-950 text-slate-100 font-mono text-xs p-3 focus:outline-none resize-none leading-relaxed overflow-y-auto"></textarea>
      </div>

      <!-- PANE 2: UI DESIGNER (Mobile Optimized) -->
      <div id="pane_designer" class="flex-1 flex-col items-center justify-start p-4 overflow-y-auto hidden">
        <div class="w-full max-w-xs mb-3 flex gap-2">
          <button onclick="addMobileWidget('button')" class="flex-1 py-2 rounded-xl bg-violet-600/20 border border-violet-500/40 text-violet-300 font-bold text-xs">+ Button</button>
          <button onclick="addMobileWidget('input')" class="flex-1 py-2 rounded-xl bg-violet-600/20 border border-violet-500/40 text-violet-300 font-bold text-xs">+ Input</button>
          <button onclick="addMobileWidget('card')" class="flex-1 py-2 rounded-xl bg-violet-600/20 border border-violet-500/40 text-violet-300 font-bold text-xs">+ Card</button>
        </div>
        <div class="phone-mobile-preview">
          <div class="p-4 text-center font-bold text-xs text-slate-800 border-b">Mobile Live Preview</div>
          <div id="mobVisualCanvas" class="p-3 text-center">
            <p class="text-xs font-bold text-slate-600 mb-3">Live XML Layout</p>
          </div>
        </div>
      </div>

      <!-- PANE 3: TOOLS & AI (Mobile Touch Cards) -->
      <div id="pane_tools" class="flex-1 p-4 overflow-y-auto space-y-4 hidden">
        <!-- AI Card -->
        <div class="p-3.5 bg-slate-900 rounded-2xl border border-slate-800 space-y-2">
          <p class="text-xs font-bold text-violet-400">🤖 Wevlo AI Copilot</p>
          <button onclick="askMobileAI('login')" class="w-full py-2.5 px-3 rounded-xl bg-violet-600/15 border border-violet-500/30 text-violet-300 text-xs font-bold text-left">✨ Generate Login Logic</button>
          <button onclick="askMobileAI('camera')" class="w-full py-2.5 px-3 rounded-xl bg-violet-600/15 border border-violet-500/30 text-violet-300 text-xs font-bold text-left">📸 Camera Launcher Code</button>
        </div>
        <!-- Permissions -->
        <div class="p-3.5 bg-slate-900 rounded-2xl border border-slate-800 space-y-2.5">
          <p class="text-xs font-bold text-violet-400">🛡️ Android Permissions</p>
          <label class="flex items-center gap-3 text-xs font-bold cursor-pointer">
            <input type="checkbox" onchange="toggleMobilePerm('CAMERA', this.checked)" class="w-4 h-4 rounded text-violet-600"> Camera Access
          </label>
          <label class="flex items-center gap-3 text-xs font-bold cursor-pointer">
            <input type="checkbox" onchange="toggleMobilePerm('ACCESS_FINE_LOCATION', this.checked)" class="w-4 h-4 rounded text-violet-600"> GPS Location
          </label>
          <label class="flex items-center gap-3 text-xs font-bold cursor-pointer">
            <input type="checkbox" onchange="toggleMobilePerm('RECORD_AUDIO', this.checked)" class="w-4 h-4 rounded text-violet-600"> Microphone
          </label>
        </div>
        <!-- Keystore Vault -->
        <div class="p-3.5 bg-slate-900 rounded-2xl border border-slate-800 space-y-2">
          <p class="text-xs font-bold text-violet-400">🔐 Play Store Keystore Vault</p>
          <p class="text-[11px] text-slate-400">Persistent SHA-256 for Firebase & Play Store:</p>
          <div class="p-2 bg-slate-950 rounded-lg border border-slate-800 font-mono text-[9px] break-all text-emerald-400">
            C4:78:E2:B1:9D:6A:F4:11:09:82:1A:BC:33:DE:77:F1:8A:99:43:52:6D:FE:10:98:AA:BC:01:23
          </div>
        </div>
      </div>

      <!-- PANE 4: LOGCAT -->
      <div id="pane_logcat" class="flex-1 flex flex-col h-full bg-slate-950 hidden">
        <div class="p-2 bg-slate-900 flex justify-between items-center text-xs border-b border-slate-800">
          <span class="font-bold text-slate-400 font-mono">📟 Live Debug Console</span>
          <button onclick="document.getElementById('mobLogcatBody').innerHTML=''" class="text-slate-400 font-bold px-2 py-0.5">Clear</button>
        </div>
        <div id="mobLogcatBody" class="flex-1 p-3 overflow-y-auto space-y-1"></div>
      </div>

    </div>
  `;
  document.body.appendChild(div);
}
