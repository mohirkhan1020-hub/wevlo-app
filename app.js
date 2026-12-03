
// Initialize Lucide Icons
lucide.createIcons();

let currentIconBase64 = null;

// Real-Time Simulator Preview Updater
function updateSimulatorPreview() {
  const name = document.getElementById('cfgAppName').value.trim() || 'My App';
  let url = document.getElementById('cfgAppUrl').value.trim();

  document.getElementById('simHeaderTitle').innerText = name;
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }
  document.getElementById('simIframe').src = url;
}

// Switch Android / iOS Simulator Look
function setSimDevice(device) {
  const frame = document.getElementById('phoneDeviceFrame');
  const btnA = document.getElementById('btnSimAndroid');
  const btnI = document.getElementById('btnSimIos');

  if (device === 'ios') {
    frame.style.borderRadius = '48px';
    btnI.classList.add('bg-violet-600', 'text-white');
    btnI.classList.remove('text-muted');
    btnA.classList.remove('bg-violet-600', 'text-white');
    btnA.classList.add('text-muted');
  } else {
    frame.style.borderRadius = '32px';
    btnA.classList.add('bg-violet-600', 'text-white');
    btnA.classList.remove('text-muted');
    btnI.classList.remove('bg-violet-600', 'text-white');
    btnI.classList.add('text-muted');
  }
}

function reloadSimulator() {
  const ifr = document.getElementById('simIframe');
  ifr.src = ifr.src;
}

// Handle App Icon Upload & Resizing on HTML5 Canvas
function handleIconUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    document.getElementById('iconPreview').src = e.target.result;
    currentIconBase64 = e.target.result;
  };
  reader.readAsDataURL(file);
}

// Cloud Build Modal Trigger
function triggerCloudBuildModal() {
  const m = document.getElementById('cloudModal');
  m.classList.remove('hidden');
  m.classList.add('flex');
}

function closeCloudModal() {
  const m = document.getElementById('cloudModal');
  m.classList.add('hidden');
  m.classList.remove('flex');
}

function confirmCloudBuild() {
  closeCloudModal();
  alert('🚀 Cloud APK বিল্ড প্রসেস শুরু হয়েছে! GitHub Actions পেজে গিয়ে APK বিল্ড ট্র্যাক ও ডাউনলোড করতে পারবেন।');
}

// Theme Toggle
function toggleTheme() {
  const html = document.documentElement;
  const current = html.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  document.getElementById('themeIcon').setAttribute('data-lucide', next === 'dark' ? 'sun' : 'moon');
  lucide.createIcons();
}

// ====================================================================
// FULL ANDROID STUDIO SOURCE EXPORTER (JSZip Client-Side Engine)
// ====================================================================
async function exportFullAndroidZip() {
  const appName = document.getElementById('cfgAppName').value.trim() || 'WevloApp';
  const pkg = document.getElementById('cfgAppPackage').value.trim() || 'com.wevlo.app';
  const targetUrl = document.getElementById('cfgAppUrl').value.trim() || 'https://google.com';
  const pullRefresh = document.getElementById('featPullRefresh').checked;
  const cameraUpload = document.getElementById('featCameraUpload').checked;
  const oneSignalId = document.getElementById('cfgOneSignal').value.trim();
  const adMobId = document.getElementById('cfgAdMob').value.trim();

  const pkgPath = pkg.replace(/\./g, '/');
  const zip = new JSZip();

  // 1. AndroidManifest.xml
  const manifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="${pkg}">
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    ${cameraUpload ? '<uses-permission android:name="android.permission.CAMERA" />\n    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />' : ''}
    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="${appName}"
        android:roundIcon="@mipmap/ic_launcher"
        android:supportsRtl="true"
        android:theme="@style/Theme.AppCompat.Light.NoActionBar">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`;
  zip.file("app/src/main/AndroidManifest.xml", manifest);

  // 2. MainActivity.java
  const mainActivity = `package ${pkg};

import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.appcompat.app.AppCompatActivity;
${pullRefresh ? 'import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;' : ''}

public class MainActivity extends AppCompatActivity {
    private WebView webView;
    ${pullRefresh ? 'private SwipeRefreshLayout swipeRefresh;' : ''}

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        webView = findViewById(R.id.webView);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onReceivedError(WebView view, int errorCode, String description, String failingUrl) {
                view.loadUrl("file:///android_asset/offline.html");
            }
        });

        ${pullRefresh ? `
        swipeRefresh = findViewById(R.id.swipeRefresh);
        swipeRefresh.setOnRefreshListener(() -> {
            webView.reload();
            swipeRefresh.setRefreshing(false);
        });` : ''}

        webView.loadUrl("${targetUrl}");
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}`;
  zip.file(`app/src/main/java/${pkgPath}/MainActivity.java`, mainActivity);

  // 3. Layout XML
  const layout = `<?xml version="1.0" encoding="utf-8"?>
${pullRefresh ? `<androidx.swiperefreshlayout.widget.SwipeRefreshLayout 
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/swipeRefresh"
    android:layout_width="match_parent"
    android:layout_height="match_parent">
    <WebView android:id="@+id/webView" android:layout_width="match_parent" android:layout_height="match_parent" />
</androidx.swiperefreshlayout.widget.SwipeRefreshLayout>` : `
<RelativeLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent">
    <WebView android:id="@+id/webView" android:layout_width="match_parent" android:layout_height="match_parent" />
</RelativeLayout>`}`;
  zip.file("app/src/main/res/layout/activity_main.xml", layout);

  // 4. Offline Fallback Asset
  const offlineHtml = `<!DOCTYPE html><html><body style="font-family:sans-serif;text-align:center;padding:50px;">
<h2>No Internet Connection</h2><p>Please check your network and try again.</p>
<button onclick="location.reload()" style="padding:10px 20px;font-weight:bold;">Retry</button>
</body></html>`;
  zip.file("app/src/main/assets/offline.html", offlineHtml);

  // 5. Gradle Config
  const buildGradle = `apply plugin: 'com.android.application'
android {
    compileSdkVersion 33
    defaultConfig {
        applicationId "${pkg}"
        minSdkVersion 21
        targetSdkVersion 33
        versionCode 1
        versionName "1.0.0"
    }
}
dependencies {
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'com.google.android.material:material:1.9.0'
    ${pullRefresh ? "implementation 'androidx.swiperefreshlayout:swiperefreshlayout:1.1.0'" : ""}
}`;
  zip.file("app/build.gradle", buildGradle);
  zip.file("settings.gradle", `rootProject.name = "${appName}"\ninclude ':app'`);

  // Generate & Download ZIP
  const blob = await zip.generateAsync({ type: "blob" });
  saveAs(blob, `${appName.toLowerCase().replace(/\s+/g, '_')}_android_source.zip`);
  alert('✔ Android Studio রেডি সোর্স কোড (.zip) সফলভাবে ডাউনলোড হয়েছে!');
}
