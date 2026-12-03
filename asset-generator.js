
// ====================================================================
// FEATURE 3: APP ICON + SPLASH GENERATOR
// ====================================================================
const ICON_DENSITIES = {
  "mipmap-mdpi": 48,
  "mipmap-hdpi": 72,
  "mipmap-xhdpi": 96,
  "mipmap-xxhdpi": 144,
  "mipmap-xxxhdpi": 192
};

const SPLASH_SIZES = {
  "splash-mdpi.png": { w: 320, h: 480 },
  "splash-hdpi.png": { w: 480, h: 800 },
  "splash-xhdpi.png": { w: 720, h: 1280 },
  "splash-xxhdpi.png": { w: 1080, h: 1920 },
  "splash-xxxhdpi.png": { w: 1440, h: 2560 }
};

let masterIconCanvas = null;

function handleMasterIconUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      masterIconCanvas = document.createElement('canvas');
      masterIconCanvas.width = 512;
      masterIconCanvas.height = 512;
      const ctx = masterIconCanvas.getContext('2d');
      ctx.drawImage(img, 0, 0, 512, 512);

      renderIconPreviewsGrid();
      alert("✔ 512x512 Master Asset Loaded! Android Mipmap & Splash previews ready.");
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function renderIconPreviewsGrid() {
  const grid = document.getElementById('iconPreviewGrid');
  if (!grid || !masterIconCanvas) return;
  grid.innerHTML = "";

  for (const [folder, size] of Object.entries(ICON_DENSITIES)) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    c.getContext('2d').drawImage(masterIconCanvas, 0, 0, size, size);

    const div = document.createElement('div');
    div.className = "p-2 bg-slate-900 border border-slate-800 rounded-xl text-center flex flex-col items-center gap-1";
    div.innerHTML = `
      <img src="${c.toDataURL()}" class="w-10 h-10 rounded-lg p-0.5 bg-slate-950 border border-slate-700" />
      <span class="text-[10px] font-mono text-slate-300 font-bold">${folder}</span>
      <span class="text-[9px] text-slate-500">${size}x${size}</span>
    `;
    grid.appendChild(div);
  }
}

async function downloadResIconsZip() {
  if (!masterIconCanvas || typeof JSZip === 'undefined') {
    alert("অনুগ্রহ করে আগে একটি 512x512 ছবি আপলোড করুন!");
    return;
  }

  const zip = new JSZip();

  // 1. Generate Mipmap Icons
  for (const [folder, size] of Object.entries(ICON_DENSITIES)) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    c.getContext('2d').drawImage(masterIconCanvas, 0, 0, size, size);
    const dataUrl = c.toDataURL('image/png').split(',')[1];
    zip.file(`res/${folder}/ic_launcher.png`, dataUrl, { base64: true });
  }

  // 2. Generate Portrait Splash Screens
  for (const [name, dims] of Object.entries(SPLASH_SIZES)) {
    const sc = document.createElement('canvas');
    sc.width = dims.w;
    sc.height = dims.h;
    const ctx = sc.getContext('2d');
    ctx.fillStyle = "#0c0b14";
    ctx.fillRect(0, 0, dims.w, dims.h);
    // Draw centered icon
    const iconSize = Math.round(dims.w * 0.35);
    ctx.drawImage(masterIconCanvas, (dims.w - iconSize)/2, (dims.h - iconSize)/2, iconSize, iconSize);
    const splashB64 = sc.toDataURL('image/png').split(',')[1];
    zip.file(`res/drawable/${name}`, splashB64, { base64: true });
  }

  // 3. colors.xml entry
  zip.file("res/values/colors.xml", `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="splash_bg">#0c0b14</color>
    <color name="primary">#7c3aed</color>
</resources>`);

  const blob = await zip.generateAsync({ type: "blob" });
  saveAs(blob, "res-icons-and-splash.zip");
  alert("✔ res-icons.zip সফলভাবে ডাউনলোড হয়েছে!");
}
