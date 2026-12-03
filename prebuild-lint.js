
// ====================================================================
// FEATURE 7: PRE-BUILD LINT INSPECTOR
// ====================================================================
function runPreBuildLint() {
  const issues = [];

  // 1. XML check in activity_main.xml
  const layout = WEVLO_FILES["activity_main.xml"] || "";
  if (layout) {
    const openTags = (layout.match(/<[a-zA-Z0-9_.]+/g) || []).map(t => t.substring(1));
    const closeTags = (layout.match(/<\/[a-zA-Z0-9_.]+/g) || []).map(t => t.substring(2));
    if (layout.includes("<LinearLayout") && !layout.includes("</LinearLayout>")) {
      issues.push({ file: "activity_main.xml", type: "error", msg: "Unclosed <LinearLayout> tag.", autoFix: "close_layout" });
    }
  }

  // 2. AndroidManifest check
  const manifest = WEVLO_FILES["AndroidManifest.xml"] || "";
  if (manifest) {
    if (!manifest.includes("package=")) {
      issues.push({ file: "AndroidManifest.xml", type: "error", msg: "Missing 'package' attribute in <manifest>.", autoFix: "add_package" });
    }
    if (!manifest.includes("<application")) {
      issues.push({ file: "AndroidManifest.xml", type: "error", msg: "Missing <application> block.", autoFix: null });
    }
    if (manifest.includes("<activity") && !manifest.includes("android:name=")) {
      issues.push({ file: "AndroidManifest.xml", type: "error", msg: "<activity> defined without android:name attribute.", autoFix: null });
    }
  }

  // 3. MainActivity check
  const java = WEVLO_FILES["MainActivity.java"] || "";
  if (java) {
    if (!java.includes("package ")) {
      issues.push({ file: "MainActivity.java", type: "warning", msg: "No package declaration found.", autoFix: "add_java_package" });
    }
    if (!java.includes("class MainActivity")) {
      issues.push({ file: "MainActivity.java", type: "error", msg: "MainActivity class declaration missing.", autoFix: null });
    }
  }

  // 4. Gradle check
  const gradle = WEVLO_FILES["build.gradle"] || "";
  if (gradle) {
    if (!gradle.includes("applicationId")) issues.push({ file: "build.gradle", type: "error", msg: "Missing 'applicationId' in defaultConfig.", autoFix: null });
    if (!gradle.includes("versionCode")) issues.push({ file: "build.gradle", type: "warning", msg: "Missing 'versionCode'.", autoFix: null });
    if (!gradle.includes("versionName")) issues.push({ file: "build.gradle", type: "warning", msg: "Missing 'versionName'.", autoFix: null });
  }

  return issues;
}

function showPreBuildLintModal(onProceed) {
  const issues = runPreBuildLint();
  if (issues.length === 0) {
    onProceed();
    return;
  }

  let m = document.getElementById('wevloLintModal');
  if (!m) {
    m = document.createElement('div');
    m.id = 'wevloLintModal';
    m.className = 'fixed inset-0 z-[130] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4';
    document.body.appendChild(m);
  }
  m.classList.remove('hidden');

  let rows = "";
  issues.forEach((iss, idx) => {
    rows += `
      <div class="p-3 rounded-xl border ${iss.type === 'error' ? 'border-rose-500/40 bg-rose-950/30 text-rose-300' : 'border-amber-500/40 bg-amber-950/30 text-amber-300'} flex items-center justify-between text-xs">
        <div>
          <span class="font-bold uppercase tracking-wider text-[10px] px-1.5 py-0.5 rounded ${iss.type === 'error' ? 'bg-rose-600 text-white' : 'bg-amber-600 text-white'}">${iss.type}</span>
          <span class="font-mono ml-1 font-bold">${iss.file}</span>: ${iss.msg}
        </div>
        ${iss.autoFix ? `<button onclick="executeLintFix('${iss.autoFix}'); showPreBuildLintModal(() => {});" class="px-2 py-1 bg-violet-600 text-white rounded text-[10px] font-bold">Auto-Fix</button>` : ''}
      </div>`;
  });

  m.innerHTML = `
    <div class="studio-glass w-full max-w-md rounded-3xl p-5 border border-slate-800 space-y-4">
      <div class="flex items-center justify-between border-b border-slate-800 pb-2">
        <h3 class="text-sm font-extrabold text-white flex items-center gap-2">
          <span>🔍</span> Pre-Build Lint Inspector
        </h3>
        <button onclick="document.getElementById('wevloLintModal').classList.add('hidden')" class="text-slate-400 hover:text-white">✕</button>
      </div>
      <p class="text-xs text-slate-400">বিল্ড শুরু করার আগে নিচের সমস্যাগুলো শনাক্ত হয়েছে:</p>
      <div class="space-y-2 max-h-60 overflow-y-auto">${rows}</div>
      <div class="flex gap-2 pt-2">
        <button onclick="document.getElementById('wevloLintModal').classList.add('hidden')" class="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold">Cancel</button>
        <button id="lintProceedBtn" class="flex-1 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold">Proceed Anyway 🚀</button>
      </div>
    </div>`;

  document.getElementById('lintProceedBtn').onclick = () => {
    m.classList.add('hidden');
    onProceed();
  };
}

function executeLintFix(type) {
  if (type === "close_layout") {
    WEVLO_FILES["activity_main.xml"] += "\n</LinearLayout>";
  } else if (type === "add_package") {
    WEVLO_FILES["AndroidManifest.xml"] = WEVLO_FILES["AndroidManifest.xml"].replace("<manifest", '<manifest package="com.wevlo.app"');
  } else if (type === "add_java_package") {
    WEVLO_FILES["MainActivity.java"] = "package com.wevlo.app;\n\n" + WEVLO_FILES["MainActivity.java"];
  }
  alert("✔ সমস্যা স্বয়ংক্রিয়ভাবে ফিক্স করা হয়েছে!");
}
