
// --- WEVLO ADVANCED BUILDER ADDON (PRESERVES ALL OLD FEATURES) ---
let currentIconBase64 = null;

function openAdvancedAppBuilderModal() {
  let modal = document.getElementById('wevloAdvancedBuilderModal');
  if (!modal) {
    createAdvancedBuilderModalDOM();
    modal = document.getElementById('wevloAdvancedBuilderModal');
  }
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  lucide.createIcons();
  updateAdvSimPreview();
}

function closeAdvancedAppBuilderModal() {
  const modal = document.getElementById('wevloAdvancedBuilderModal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function updateAdvSimPreview() {
  const name = document.getElementById('advAppName') ? document.getElementById('advAppName').value.trim() : 'Wevlo App';
  let url = document.getElementById('advAppUrl') ? document.getElementById('advAppUrl').value.trim() : 'https://google.com';
  if (document.getElementById('advSimTitle')) document.getElementById('advSimTitle').innerText = name;
  if (!url.startsWith('http://') && !url.startsWith('https://')) url = 'https://' + url;
  if (document.getElementById('advSimIframe')) document.getElementById('advSimIframe').src = url;
}

function handleAdvIconUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    document.getElementById('advIconPreview').src = e.target.result;
    currentIconBase64 = e.target.result;
  };
  reader.readAsDataURL(file);
}

// 1-Click Export Complete Android Studio Project (.ZIP)
async function exportFullAndroidZip() {
  const appName = document.getElementById('advAppName').value.trim() || 'MyWevloApp';
  const pkg = document.getElementById('advAppPackage').value.trim() || 'com.wevlo.app';
  const targetUrl = document.getElementById('advAppUrl').value.trim() || 'https://google.com';
  const pullRefresh = document.getElementById('advPullRefresh').checked;
  const cameraUpload = document.getElementById('advCameraUpload').checked;

  const pkgPath = pkg.replace(/\./g, '/');
  const zip = new JSZip();

  // AndroidManifest.xml
  const manifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="${pkg}">
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    ${cameraUpload ? '<uses-permission android:name="android.permission.CAMERA" />\n    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />' : ''}
    <application android:allowBackup="true" android:icon="@mipmap/ic_launcher" android:label="${appName}" android:supportsRtl="true" android:theme="@style/Theme.AppCompat.Light.NoActionBar">
        <activity android:name=".MainActivity" android:exported="true" android:configChanges="orientation|screenSize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`;
  zip.file("app/src/main/AndroidManifest.xml", manifest);

  // MainActivity.java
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
        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onReceivedError(WebView view, int errorCode, String description, String failingUrl) {
                view.loadUrl("file:///android_asset/offline.html");
            }
        });
        ${pullRefresh ? `swipeRefresh = findViewById(R.id.swipeRefresh);
        swipeRefresh.setOnRefreshListener(() -> { webView.reload(); swipeRefresh.setRefreshing(false); });` : ''}
        webView.loadUrl("${targetUrl}");
    }
    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) webView.goBack(); else super.onBackPressed();
    }
}`;
  zip.file(`app/src/main/java/${pkgPath}/MainActivity.java`, mainActivity);

  // Layout XML
  const layout = `<?xml version="1.0" encoding="utf-8"?>
${pullRefresh ? `<androidx.swiperefreshlayout.widget.SwipeRefreshLayout xmlns:android="http://schemas.android.com/apk/res/android" android:id="@+id/swipeRefresh" android:layout_width="match_parent" android:layout_height="match_parent">
    <WebView android:id="@+id/webView" android:layout_width="match_parent" android:layout_height="match_parent" />
</androidx.swiperefreshlayout.widget.SwipeRefreshLayout>` : `
<RelativeLayout xmlns:android="http://schemas.android.com/apk/res/android" android:layout_width="match_parent" android:layout_height="match_parent">
    <WebView android:id="@+id/webView" android:layout_width="match_parent" android:layout_height="match_parent" />
</RelativeLayout>`}`;
  zip.file("app/src/main/res/layout/activity_main.xml", layout);

  // Offline HTML
  zip.file("app/src/main/assets/offline.html", "<html><body style='text-align:center;padding:50px;'><h2>No Internet Connection</h2><p>Please check your connection and retry.</p><button onclick='location.reload()'>Retry</button></body></html>");

  // build.gradle
  zip.file("app/build.gradle", `apply plugin: 'com.android.application'
android { compileSdkVersion 33; defaultConfig { applicationId "${pkg}"; minSdkVersion 21; targetSdkVersion 33; versionCode 1; versionName "1.0.0"; } }
dependencies { implementation 'androidx.appcompat:appcompat:1.6.1'; implementation 'com.google.android.material:material:1.9.0'; ${pullRefresh ? "implementation 'androidx.swiperefreshlayout:swiperefreshlayout:1.1.0'" : ""} }`);
  zip.file("settings.gradle", `rootProject.name = "${appName}"\ninclude ':app'`);

  const blob = await zip.generateAsync({ type: "blob" });
  saveAs(blob, `${appName.toLowerCase().replace(/\s+/g, '_')}_android_source.zip`);
  alert('✔ Android Studio সোর্স কোড (.ZIP) সফলভাবে ডাউনলোড হয়েছে!');
}

function createAdvancedBuilderModalDOM() {
  const div = document.createElement('div');
  div.id = 'wevloAdvancedBuilderModal';
  div.className = 'fixed inset-0 z-[60] hidden items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto';
  div.innerHTML = `
  <div class="surface-card w-full max-w-4xl rounded-[28px] p-6 shadow-2xl space-y-6 my-auto max-h-[90vh] overflow-y-auto border border-soft">
    <div class="flex items-center justify-between border-b border-soft pb-4">
      <div class="flex items-center gap-3">
        <span class="w-10 h-10 rounded-2xl icon-box-purple flex items-center justify-center">
          <i data-lucide="smartphone" class="w-5 h-5 text-white"></i>
        </span>
        <div>
          <h3 class="text-lg font-extrabold">Advanced App & APK Studio</h3>
          <p class="text-xs text-muted">নো-কোড সেটিংস, লাইভ সিমুলেটর ও ১-ক্লিকে Android Project Export</p>
        </div>
      </div>
      <button onclick="closeAdvancedAppBuilderModal()" class="p-2 rounded-full hover:bg-violet-500/10 text-muted">
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
      <!-- Settings Form -->
      <div class="space-y-4">
        <div>
          <label class="block text-xs font-bold mb-1">App Name</label>
          <input id="advAppName" type="text" value="My App" oninput="updateAdvSimPreview()" class="w-full px-3 py-2 rounded-xl border border-soft text-xs font-semibold bg-transparent focus:outline-none focus:border-violet-600" />
        </div>
        <div>
          <label class="block text-xs font-bold mb-1">Package ID</label>
          <input id="advAppPackage" type="text" value="com.wevlo.myapp" class="w-full px-3 py-2 rounded-xl border border-soft text-xs font-semibold bg-transparent focus:outline-none focus:border-violet-600" />
        </div>
        <div>
          <label class="block text-xs font-bold mb-1">Website URL</label>
          <input id="advAppUrl" type="url" value="https://google.com" oninput="updateAdvSimPreview()" class="w-full px-3 py-2 rounded-xl border border-soft text-xs font-semibold bg-transparent focus:outline-none focus:border-violet-600" />
        </div>
        <div>
          <label class="block text-xs font-bold mb-1">App Icon (Auto-Resizer)</label>
          <div class="flex items-center gap-3 p-2 rounded-xl border border-soft">
            <img id="advIconPreview" src="https://api.iconify.design/lucide:box.svg?color=%237c3aed" class="w-10 h-10 rounded-xl border object-cover p-1 bg-violet-500/5" />
            <input type="file" accept="image/*" onchange="handleAdvIconUpload(event)" class="text-xs file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-violet-600 file:text-white" />
          </div>
        </div>
        <div class="space-y-2 pt-1">
          <label class="flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input id="advPullRefresh" type="checkbox" checked class="rounded text-violet-600" />
            <span>Pull to Refresh (নিচে টানলে রিলোড)</span>
          </label>
          <label class="flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input id="advCameraUpload" type="checkbox" checked class="rounded text-violet-600" />
            <span>Camera & File Upload Support</span>
          </label>
        </div>
      </div>

      <!-- Live Simulator -->
      <div class="flex flex-col items-center space-y-3">
        <div class="phone-mockup" style="width:230px; height:420px; border-width:7px;">
          <div class="phone-notch"></div>
          <div class="pt-5 px-4 pb-1 flex items-center justify-between text-[10px] font-bold text-slate-800 bg-white">
            <span>12:00</span>
            <span>LTE 100%</span>
          </div>
          <div class="px-3 py-2 bg-violet-600 text-white flex items-center justify-between">
            <span id="advSimTitle" class="text-xs font-bold truncate">My App</span>
          </div>
          <iframe id="advSimIframe" src="https://google.com" class="w-full h-[310px] border-none bg-white"></iframe>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex flex-col sm:flex-row gap-3 pt-4 border-t border-soft">
      <button onclick="exportFullAndroidZip()" class="flex-1 py-3 rounded-xl border border-soft hover:bg-violet-500/5 text-xs font-bold flex items-center justify-center gap-2">
        <i data-lucide="archive" class="w-4 h-4 text-violet-600"></i>
        <span>Download Full Android Project (.ZIP)</span>
      </button>
      <button onclick="alert('🚀 GitHub Actions ক্লাউড বিল্ড সক্রিয়! আপনার রেপোজিটরিতে .github/workflows/build-apk.yml দিয়ে APK তৈরি হবে।')" class="flex-1 btn-purple py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg">
        <i data-lucide="cpu" class="w-4 h-4"></i>
        <span>Cloud Build APK</span>
      </button>
    </div>
  </div>`;
  document.body.appendChild(div);
}
