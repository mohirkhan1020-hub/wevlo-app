
// ====================================================================
// FEATURE 4: FIREBASE + ADMOB INTEGRATION WIZARD
// ====================================================================
function openIntegrationWizard() {
  let m = document.getElementById('wevloIntegrationWizardModal');
  if (!m) {
    createIntegrationWizardDOM();
    m = document.getElementById('wevloIntegrationWizardModal');
  }
  m.classList.remove('hidden');
  m.classList.add('flex');
}

function closeIntegrationWizard() {
  const m = document.getElementById('wevloIntegrationWizardModal');
  if (m) {
    m.classList.add('hidden');
    m.classList.remove('flex');
  }
}

function injectFirebaseConfig() {
  const jsonText = document.getElementById('wizGoogleServicesJson').value.trim();
  const projId = document.getElementById('wizFirebaseProjectId').value.trim() || 'my-firebase-app';

  if (jsonText) {
    WEVLO_FILES["app/google-services.json"] = jsonText;
  }

  // Update build.gradle
  let gradle = WEVLO_FILES["build.gradle"] || "";
  if (!gradle.includes("com.google.gms:google-services")) {
    gradle = `buildscript {
    dependencies {
        classpath 'com.google.gms:google-services:4.4.0'
    }
}\n` + gradle;
  }
  if (!gradle.includes("apply plugin: 'com.google.gms.google-services'")) {
    gradle += `\napply plugin: 'com.google.gms.google-services'\n`;
  }
  if (!gradle.includes("firebase-bom")) {
    gradle += `\ndependencies {
    implementation platform('com.google.firebase:firebase-bom:32.7.0')
    implementation 'com.google.firebase:firebase-analytics'
    implementation 'com.google.firebase:firebase-auth'
    implementation 'com.google.firebase:firebase-firestore'
}\n`;
  }
  WEVLO_FILES["build.gradle"] = gradle;
  logcatEmit("INTEGRATION", `Firebase configured for project: ${projId}`);
  alert("✔ Firebase Dependencies এবং google-services কনফিগ build.gradle-এ ইনজেক্ট করা হয়েছে!");
  closeIntegrationWizard();
}

function injectAdMobConfig() {
  const appId = document.getElementById('wizAdMobAppId').value.trim() || 'ca-app-pub-3940256099942544~3347511713';
  const bannerId = document.getElementById('wizAdMobBannerId').value.trim() || 'ca-app-pub-3940256099942544/6300978111';

  // 1. Manifest
  let manifest = WEVLO_FILES["AndroidManifest.xml"] || "";
  const metaTag = `        <meta-data
            android:name="com.google.android.gms.ads.APPLICATION_ID"
            android:value="${appId}"/>`;
  if (!manifest.includes("com.google.android.gms.ads.APPLICATION_ID")) {
    manifest = manifest.replace("</application>", `${metaTag}\n    </application>`);
    WEVLO_FILES["AndroidManifest.xml"] = manifest;
  }

  // 2. Gradle
  let gradle = WEVLO_FILES["build.gradle"] || "";
  if (!gradle.includes("play-services-ads")) {
    gradle += `\ndependencies {\n    implementation 'com.google.android.gms:play-services-ads:22.6.0'\n}\n`;
    WEVLO_FILES["build.gradle"] = gradle;
  }

  // 3. Java Starter Snippet
  let java = WEVLO_FILES["MainActivity.java"] || "";
  if (!java.includes("MobileAds.initialize")) {
    const initCode = `\n        // AdMob Initialized by Wizard\n        com.google.android.gms.ads.MobileAds.initialize(this, status -> {});\n`;
    java = java.replace("super.onCreate(savedInstanceState);", "super.onCreate(savedInstanceState);" + initCode);
    WEVLO_FILES["MainActivity.java"] = java;
  }

  logcatEmit("INTEGRATION", `AdMob App ID ${appId} injected into Manifest & Gradle`);
  alert("✔ AdMob Application ID এবং Play Services Ads লাইব্রেরি সফলভাবে যুক্ত হয়েছে!");
  closeIntegrationWizard();
}

function createIntegrationWizardDOM() {
  const div = document.createElement('div');
  div.id = 'wevloIntegrationWizardModal';
  div.className = 'fixed inset-0 z-[120] hidden items-center justify-center bg-slate-950/80 backdrop-blur-md p-4';
  div.innerHTML = `
  <div class="studio-glass w-full max-w-lg rounded-3xl p-5 border border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
    <div class="flex items-center justify-between border-b border-slate-800 pb-3">
      <h3 class="text-sm font-extrabold text-white flex items-center gap-2">
        <span>⚡</span> Firebase & AdMob Integration Wizard
      </h3>
      <button onclick="closeIntegrationWizard()" class="text-slate-400 hover:text-white font-bold">✕</button>
    </div>

    <!-- Tabs -->
    <div class="space-y-4">
      <div class="p-3 bg-slate-900 rounded-2xl border border-slate-800 space-y-2">
        <h4 class="text-xs font-bold text-amber-400">🔥 Firebase Setup</h4>
        <input id="wizFirebaseProjectId" type="text" placeholder="Firebase Project ID" class="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" />
        <textarea id="wizGoogleServicesJson" placeholder="Paste google-services.json content here (optional)" rows="3" class="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-300"></textarea>
        <button onclick="injectFirebaseConfig()" class="w-full py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold">Auto-Inject Firebase to Gradle</button>
      </div>

      <div class="p-3 bg-slate-900 rounded-2xl border border-slate-800 space-y-2">
        <h4 class="text-xs font-bold text-emerald-400">💰 Google AdMob Setup</h4>
        <input id="wizAdMobAppId" type="text" placeholder="AdMob App ID (ca-app-pub-...)" class="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" />
        <input id="wizAdMobBannerId" type="text" placeholder="Banner Unit ID" class="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white" />
        <button onclick="injectAdMobConfig()" class="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold">Auto-Inject AdMob to Manifest & Java</button>
      </div>
    </div>
  </div>`;
  document.body.appendChild(div);
}
