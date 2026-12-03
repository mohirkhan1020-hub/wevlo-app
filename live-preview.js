
// ====================================================================
// FEATURE 2: LIVE HTML / WEBVIEW PREVIEW
// ====================================================================
let livePreviewTimer = null;
let isPreviewEnabled = true;

const PREVIEW_DEVICES = {
  iphone_se: { name: "iPhone SE", width: "375px", height: "667px" },
  pixel_7: { name: "Pixel 7", width: "412px", height: "820px" },
  tablet: { name: "Android Tablet", width: "768px", height: "960px" }
};
let currentPreviewDevice = "pixel_7";

function triggerDebouncedLivePreview() {
  if (!isPreviewEnabled) return;
  if (livePreviewTimer) clearTimeout(livePreviewTimer);
  livePreviewTimer = setTimeout(() => {
    updateLivePreviewIframe();
  }, 800);
}

function updateLivePreviewIframe() {
  const ifr = document.getElementById('livePreviewIframe');
  if (!ifr) return;

  let htmlContent = "";
  if (WEVLO_FILES["index.html"]) {
    htmlContent = WEVLO_FILES["index.html"];
  } else if (WEVLO_FILES["app/src/main/assets/offline.html"]) {
    htmlContent = WEVLO_FILES["app/src/main/assets/offline.html"];
  } else {
    htmlContent = `<!DOCTYPE html><html><body style="font-family:sans-serif;padding:20px;text-align:center;"><h3>Live Preview Ready</h3><p>Active File: ${activeFileName}</p></body></html>`;
  }

  // Inject console error interceptor
  const injected = `<script>
    window.onerror = function(msg, url, line) {
      window.parent.postMessage({ type: 'wevlo_preview_error', msg: msg, line: line }, '*');
    };
  <\/script>`;
  ifr.srcdoc = htmlContent.replace('<head>', '<head>' + injected);
}

window.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'wevlo_preview_error') {
    logcatEmit("PREVIEW_ERR", `Line ${e.data.line}: ${e.data.msg}`);
  }
});

function toggleLivePreview() {
  isPreviewEnabled = !isPreviewEnabled;
  const btn = document.getElementById('togglePreviewBtn');
  if (btn) btn.innerText = isPreviewEnabled ? "Preview: ON" : "Preview: OFF";
  if (isPreviewEnabled) updateLivePreviewIframe();
}

function setPreviewDevice(devKey) {
  currentPreviewDevice = devKey;
  const frame = document.getElementById('livePreviewFrameWrapper');
  if (!frame) return;
  const cfg = PREVIEW_DEVICES[devKey];
  frame.style.maxWidth = cfg.width;
  frame.style.height = cfg.height;
  updateLivePreviewIframe();
}
