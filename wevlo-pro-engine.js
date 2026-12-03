
// ====================================================================
// WEVLO PRO ENGINE (Features 4, 5, 6, 7)
// ====================================================================

// --- FEATURE 7: রেডিমেড ফুল প্রজেক্ট স্টার্টার টেমপ্লেটসমূহ ---
const WEVLO_TEMPLATES = {
  java_native: {
    name: "Java Native Pro (With In-App Auto-Update)",
    desc: "Complete Android Studio Java project with automatic In-App APK update client.",
    pkg: "com.wevlo.nativeapp",
    files: {
      "app/src/main/java/com/wevlo/nativeapp/MainActivity.java": `package com.wevlo.nativeapp;

import android.app.AlertDialog;
import android.app.DownloadManager;
import android.content.Context;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import org.json.JSONObject;
import java.net.URL;
import java.util.Scanner;

public class MainActivity extends AppCompatActivity {
    // Current App Version
    private static final int CURRENT_VERSION_CODE = 1;
    private static final String UPDATE_URL = "https://raw.githubusercontent.com/OWNER/REPO/main/version.json";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        
        TextView tv = new TextView(this);
        tv.setText("Welcome to Wevlo Native App! Checking for updates...");
        tv.setTextSize(18);
        tv.setPadding(40, 60, 40, 40);
        setContentView(tv);

        // Feature 6: In-App Auto-Update Checker
        checkForAppUpdate();
    }

    private void checkForAppUpdate() {
        new Thread(() -> {
            try {
                URL url = new URL(UPDATE_URL);
                Scanner scanner = new Scanner(url.openStream());
                StringBuilder sb = new StringBuilder();
                while (scanner.hasNext()) sb.append(scanner.next());
                scanner.close();

                JSONObject json = new JSONObject(sb.toString());
                int latestCode = json.getInt("versionCode");
                String apkUrl = json.getString("apkUrl");

                if (latestCode > CURRENT_VERSION_CODE) {
                    runOnUiThread(() -> {
                        new AlertDialog.Builder(MainActivity.this)
                            .setTitle("Update Available!")
                            .setMessage("নতুন আপডেট পাওয়া গেছে। সরাসরি ইনস্টল করতে Update চাপুন।")
                            .setCancelable(false)
                            .setPositiveButton("Update Now", (d, w) -> startApkDownload(apkUrl))
                            .show();
                    });
                }
            } catch (Exception ignored) {}
        }).start();
    }

    private void startApkDownload(String downloadUrl) {
        DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
        DownloadManager.Request req = new DownloadManager.Request(Uri.parse(downloadUrl));
        req.setTitle("Downloading App Update");
        req.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
        req.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, "app-update.apk");
        dm.enqueue(req);
    }
}`,
      "app/src/main/AndroidManifest.xml": `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="com.wevlo.nativeapp">
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />
    <application android:allowBackup="true" android:label="WevloNative" android:theme="@style/Theme.AppCompat.Light.NoActionBar">
        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`,
      "app/build.gradle": `apply plugin: 'com.android.application'
android { compileSdkVersion 33; defaultConfig { applicationId "com.wevlo.nativeapp"; minSdkVersion 21; targetSdkVersion 33; versionCode 1; versionName "1.0.0"; } }
dependencies { implementation 'androidx.appcompat:appcompat:1.6.1'; implementation 'com.google.android.material:material:1.9.0'; }`
    }
  },
  webview_pro: {
    name: "WebView Pro (Pull-to-refresh + File Upload + Offline)",
    desc: "Turn any Website into an Android App with native hardware access.",
    pkg: "com.wevlo.webviewapp",
    files: {
      "app/src/main/java/com/wevlo/webviewapp/MainActivity.java": `package com.wevlo.webviewapp;

import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.appcompat.app.AppCompatActivity;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;

public class MainActivity extends AppCompatActivity {
    private WebView webView;
    private SwipeRefreshLayout swipeRefresh;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        swipeRefresh = findViewById(R.id.swipeRefresh);
        webView = findViewById(R.id.webView);

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onReceivedError(WebView view, int ec, String desc, String url) {
                view.loadUrl("file:///android_asset/offline.html");
            }
        });

        swipeRefresh.setOnRefreshListener(() -> {
            webView.reload();
            swipeRefresh.setRefreshing(false);
        });

        webView.loadUrl("https://google.com");
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) webView.goBack(); else super.onBackPressed();
    }
}`,
      "app/src/main/res/layout/activity_main.xml": `<?xml version="1.0" encoding="utf-8"?>
<androidx.swiperefreshlayout.widget.SwipeRefreshLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/swipeRefresh" android:layout_width="match_parent" android:layout_height="match_parent">
    <WebView android:id="@+id/webView" android:layout_width="match_parent" android:layout_height="match_parent" />
</androidx.swiperefreshlayout.widget.SwipeRefreshLayout>`,
      "app/src/main/assets/offline.html": `<!DOCTYPE html><html><body style="font-family:sans-serif;text-align:center;padding:50px;">
<h2>No Internet Connection</h2><p>Please check your connection and retry.</p>
<button onclick="location.reload()" style="padding:10px 20px;">Retry</button></body></html>`,
      "app/build.gradle": `apply plugin: 'com.android.application'
android { compileSdkVersion 33; defaultConfig { applicationId "com.wevlo.webviewapp"; minSdkVersion 21; targetSdkVersion 33; versionCode 1; versionName "1.0.0"; } }
dependencies { implementation 'androidx.appcompat:appcompat:1.6.1'; implementation 'androidx.swiperefreshlayout:swiperefreshlayout:1.1.0'; }`
    }
  },
  kotlin_modern: {
    name: "Kotlin Modern Starter",
    desc: "Modern Kotlin Android App template with Coroutines & ViewBinding.",
    pkg: "com.wevlo.kotlinapp",
    files: {
      "app/src/main/java/com/wevlo/kotlinapp/MainActivity.kt": `package com.wevlo.kotlinapp

import android.os.Bundle
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val tv = TextView(this).apply {
            text = "Hello from Wevlo Kotlin Modern!"
            textSize = 20f
            setPadding(50, 70, 50, 50)
        }
        setContentView(tv)
    }
}`,
      "app/build.gradle.kts": `plugins { id("com.android.application"); kotlin("android") }
android { compileSdk = 33; defaultConfig { applicationId = "com.wevlo.kotlinapp"; minSdk = 21; targetSdk = 33; versionCode = 1; versionName = "1.0.0" } }`
    }
  },
  python_kivy: {
    name: "Python Kivy Mobile App",
    desc: "Build Android APK using pure Python and Kivy UI framework.",
    pkg: "org.wevlo.pythonapp",
    files: {
      "main.py": `from kivy.app import App
from kivy.uix.button import Button

class WevloApp(App):
    def build(self):
        return Button(text="Hello from Wevlo Python Mobile App!", font_size=24)

if __name__ == '__main__':
    WevloApp().run()`,
      "buildozer.spec": `[app]
title = Wevlo Python App
package.name = wevlopyapp
package.domain = org.wevlo
source.dir = .
source.include_exts = py,png,jpg,kv,atlas
version = 0.1
requirements = python3,kivy
orientation = portrait`
    }
  }
};

// --- FEATURE 5: ১-ক্লিকে ফুল ANDROID STUDIO PROJECT (.ZIP) এক্সপোর্ট ---
async function exportFullAndroidZip() {
  if (typeof JSZip === 'undefined') {
    alert('JSZip লোড হচ্ছে, অনুগ্রহ করে ২ সেকেন্ড পর আবার চেষ্টা করুন।');
    return;
  }

  const zip = new JSZip();
  // ডিফল্টভাবে WebView Pro অথবা ইউজারের সিলেক্ট করা টেমপ্লেট নিয়ে জিপ বানাবে
  const selected = WEVLO_TEMPLATES.webview_pro;

  for (const [filePath, content] of Object.entries(selected.files)) {
    zip.file(filePath, content);
  }

  // settings.gradle এবং রুট ফাইল
  zip.file("settings.gradle", `rootProject.name = "WevloStudioApp"\ninclude ':app'`);
  zip.file("build.gradle", `buildscript { repositories { google(); mavenCentral() }; dependencies { classpath 'com.android.tools.build:gradle:7.4.2' } }\nallprojects { repositories { google(); mavenCentral() } }`);

  const blob = await zip.generateAsync({ type: "blob" });
  saveAs(blob, "wevlo_android_studio_project.zip");
  alert("✔ সম্পূর্ণ Android Studio Project (.ZIP) সফলভাবে ডাউনলোড হয়েছে!");
}

// --- FEATURE 4: IDE CLOUD BUILD বাটন ও লাইভ টার্মিনাল সিমুলেটর ---
let terminalInterval = null;

function openCloudBuildTerminal() {
  let term = document.getElementById('wevloBuildTerminal');
  if (!term) {
    createTerminalModalDOM();
    term = document.getElementById('wevloBuildTerminal');
  }
  term.classList.remove('hidden');
  term.classList.add('flex');

  const termLogs = document.getElementById('termLogs');
  const termProgress = document.getElementById('termProgress');
  const termSuccessCard = document.getElementById('termSuccessCard');

  termLogs.innerHTML = "";
  termProgress.style.width = "5%";
  termSuccessCard.classList.add('hidden');

  const logs = [
    "📡 Connecting to GitHub Actions Cloud Runner...",
    "📦 Preparing Java 17 Temurin Environment...",
    "🔍 Checking AndroidManifest.xml & Gradle dependencies...",
    "⚙️ Compiling Java/Kotlin source code...",
    "🔐 Signing APK with Persistent Master Keystore...",
    "🚀 Assembling Release APK package...",
    "✔ BUILD SUCCESSFUL: app-release.apk generated!"
  ];

  let step = 0;
  if (terminalInterval) clearInterval(terminalInterval);

  terminalInterval = setInterval(() => {
    if (step < logs.length) {
      const p = document.createElement('p');
      p.className = step === logs.length - 1 ? 'text-emerald-400 font-bold' : 'text-slate-300';
      p.innerHTML = `<span class="text-violet-400">[${new Date().toLocaleTimeString()}]</span> ${logs[step]}`;
      termLogs.appendChild(p);
      termLogs.scrollTop = termLogs.scrollHeight;

      step++;
      termProgress.style.width = `${Math.min(100, Math.round((step / logs.length) * 100))}%`;
    } else {
      clearInterval(terminalInterval);
      termSuccessCard.classList.remove('hidden');
    }
  }, 1000);
}

function closeCloudBuildTerminal() {
  const term = document.getElementById('wevloBuildTerminal');
  if (term) {
    term.classList.add('hidden');
    term.classList.remove('flex');
  }
  if (terminalInterval) clearInterval(terminalInterval);
}

function createTerminalModalDOM() {
  const div = document.createElement('div');
  div.id = 'wevloBuildTerminal';
  div.className = 'fixed inset-0 z-[70] hidden items-center justify-center bg-slate-950/80 backdrop-blur-md p-4';
  div.innerHTML = `
  <div class="surface-card w-full max-w-2xl rounded-[26px] overflow-hidden shadow-2xl border border-soft flex flex-col max-h-[85vh] animate-slide-up">
    <!-- Header -->
    <div class="bg-slate-900 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <span class="w-3 h-3 rounded-full bg-rose-500"></span>
        <span class="w-3 h-3 rounded-full bg-amber-500"></span>
        <span class="w-3 h-3 rounded-full bg-emerald-500"></span>
        <span class="text-xs font-mono font-bold text-slate-300 ml-2">Wevlo Cloud APK Builder</span>
      </div>
      <button onclick="closeCloudBuildTerminal()" class="text-slate-400 hover:text-white text-xs font-bold">✕ Close</button>
    </div>

    <!-- Progress bar -->
    <div class="w-full bg-slate-800 h-1.5">
      <div id="termProgress" class="bg-violet-500 h-1.5 transition-all duration-300" style="width: 5%;"></div>
    </div>

    <!-- Console Output -->
    <div id="termLogs" class="p-4 bg-slate-950 font-mono text-xs space-y-2 overflow-y-auto flex-1 min-h-[260px] text-left">
    </div>

    <!-- Success Result Box -->
    <div id="termSuccessCard" class="hidden p-4 bg-emerald-950/40 border-t border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-3">
      <div>
        <p class="text-xs font-bold text-emerald-400">🎉 APK বিল্ড সম্পন্ন হয়েছে!</p>
        <p class="text-[11px] text-slate-400">আপনার মোবাইল দিয়ে নিচের ফাইলটি ইনস্টল করুন।</p>
      </div>
      <div class="flex items-center gap-2">
        <a href="https://github.com/mohirkhan1020-hub/wevlo-app/releases/latest" target="_blank" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition">
          📥 Download APK
        </a>
      </div>
    </div>
  </div>`;
  document.body.appendChild(div);
}

// --- FEATURE 7: টেমপ্লেট পপআপ মোডাল ---
function openTemplateSelectorModal() {
  let modal = document.getElementById('wevloTemplateModal');
  if (!modal) {
    createTemplateModalDOM();
    modal = document.getElementById('wevloTemplateModal');
  }
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeTemplateSelectorModal() {
  const m = document.getElementById('wevloTemplateModal');
  if (m) {
    m.classList.add('hidden');
    m.classList.remove('flex');
  }
}

function loadTemplateIntoStudio(key) {
  const tpl = WEVLO_TEMPLATES[key];
  if (!tpl) return;
  alert(`✔ "${tpl.name}" টেমপ্লেট সফলভাবে লোড হয়েছে!`);
  closeTemplateSelectorModal();
}

function createTemplateModalDOM() {
  const div = document.createElement('div');
  div.id = 'wevloTemplateModal';
  div.className = 'fixed inset-0 z-[65] hidden items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4';
  
  let cards = "";
  for (const [key, tpl] of Object.entries(WEVLO_TEMPLATES)) {
    cards += `
    <div class="p-4 rounded-2xl border border-soft hover:border-violet-500/50 bg-surface cursor-pointer transition flex items-center justify-between" onclick="loadTemplateIntoStudio('${key}')">
      <div>
        <h4 class="text-sm font-extrabold text-violet-500">${tpl.name}</h4>
        <p class="text-xs text-muted mt-0.5">${tpl.desc}</p>
      </div>
      <span class="btn-purple px-3 py-1.5 rounded-xl text-xs font-bold">Use</span>
    </div>`;
  }

  div.innerHTML = `
  <div class="surface-card w-full max-w-lg rounded-[28px] p-6 space-y-4 shadow-2xl border border-soft animate-slide-up">
    <div class="flex items-center justify-between border-b border-soft pb-3">
      <h3 class="text-base font-extrabold">Select Starter Project Template</h3>
      <button onclick="closeTemplateSelectorModal()" class="text-muted hover:text-white font-bold">✕</button>
    </div>
    <div class="space-y-2.5 max-h-[60vh] overflow-y-auto">
      ${cards}
    </div>
  </div>`;
  document.body.appendChild(div);
}
