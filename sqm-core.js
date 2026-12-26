const SQM_DB_KEY = "hyd_mfg_eqms_v4";
const SQM_LOGOUT_FLAG_KEY = "hyd_mfg_logged_out_v1";
const SQM_GH_CFG_KEY = "hyd_mfg_gh_sync_cfg_v1";

const HYD_LOGO_SVG = '<svg viewBox="0 0 64 64" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="#0f172a" stroke="#38bdf8" stroke-width="3.5"/><path d="M18 21V43M18 32H28M28 21V32M36 21L32 32L28 21M32 32V44M41 21H46C49.5 21 51 24 51 32C51 40 49.5 43 46 43H41V21Z" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const ROLE_PERMS = {
  QM: {
    label: "Quality Manager 品質經理 (Admin)",
    allowed: ["index.html", "dashboard.html", "intake.html", "docs-scar.html", "comms.html", "print-scar-rtv.html", "admin-qm.html"]
  },
  IQC: {
    label: "IQC Receiving 進料檢驗員",
    allowed: ["index.html", "dashboard.html", "intake.html", "docs-scar.html"]
  },
  PROD: {
    label: "Production QC 產線品管員",
    allowed: ["index.html", "dashboard.html", "intake.html", "docs-scar.html"]
  },
  AUDIT: {
    label: "On-Site Auditor 駐廠稽核員",
    allowed: ["index.html", "dashboard.html", "intake.html", "comms.html"]
  },
  SQR: {
    label: "Supplier Portal 供應商代表 (SUP-001 · Read-Only 唯讀)",
    supplierId: "SUP-001",
    readOnly: true,
    allowed: ["index.html", "dashboard.html", "intake.html", "docs-scar.html", "comms.html", "print-scar-rtv.html"]
  }
};

function todayStr(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + (offsetDays || 0));
  return d.toISOString().split("T")[0];
}

const DEFAULT_SQM_DB = {
  role: "QM",
  loggedIn: true,
  userId: "HYD-QM01",
  lastUpdated: "2026-12-26T00:00:00Z",
  users: [
    { userId: "HYD-QM01", fullName: "Jacky Chow 周柏全 (Quality Manager)", role: "QM", passcode: "1234", supplierScope: "ALL", active: true },
    { userId: "HYD-IQC02", fullName: "Kelvin Wong 黃家明 (IQC Inspector)", role: "IQC", passcode: "1234", supplierScope: "ALL", active: true },
    { userId: "HYD-PQC03", fullName: "May Chan 陳美玲 (Production QC)", role: "PROD", passcode: "1234", supplierScope: "ALL", active: true },
    { userId: "HYD-AUD04", fullName: "Simon Cheung 張志強 (Lead Auditor)", role: "AUDIT", passcode: "1234", supplierScope: "ALL", active: true },
    { userId: "SUP-001-REP", fullName: "Li Wei 李偉 (Shenzhen Precision Metal)", role: "SQR", passcode: "1234", supplierScope: "SUP-001", active: true }
  ],
  suppliers: [
    { id: "SUP-001", name: "Shenzhen Precision Metal Co., Ltd. 深圳精密五金有限公司", category: "CNC & Stamping 五金沖壓", tier: "Strategic 策略夥伴", baseAudit: 92 },
    { id: "SUP-002", name: "Dongguan Apex Electronics Ltd. 東莞頂尖電子有限公司", category: "PCBA & Harness 電路板組裝", tier: "Approved 合格供應商", baseAudit: 86 },
    { id: "SUP-003", name: "Ningbo SinoPlast Molding Corp. 寧波華塑射出成型公司", category: "Injection Molding 精密射出", tier: "Conditional 條件合格", baseAudit: 74 },
    { id: "SUP-004", name: "Suzhou OptoTech Components 蘇州光電元件科技", category: "Optical & Sensors 光學感測", tier: "Strategic 策略夥伴", baseAudit: 95 },
    { id: "SUP-005", name: "Huizhou EverBright Packaging 惠州永輝包裝材料廠", category: "Cartons & Labels 包材標籤", tier: "Approved 合格供應商", baseAudit: 81 }
  ],
  events: [
    { id: "EVT-1001", qcReportNo: "QCR-2026-1001", date: "2026-12-10", source: "IQC 進料檢驗", supplier: "SUP-001", part: "PRT-108", lot: 500, defect: 0, category: "None 無異常", result: "Pass", notes: "Lot #20261210-A; Full CMM dimension check OK 三次元全尺寸檢驗合格" },
    { id: "EVT-1002", qcReportNo: "QCR-2026-1002", date: "2026-12-12", source: "Production QC 產線品管", supplier: "SUP-002", part: "PCB-402", lot: 300, defect: 14, category: "Function 功能失效", result: "Fail", notes: "Cold solder joint detected on J4 connector J4 連接器冷焊不良" },
    { id: "EVT-1003", qcReportNo: "QCR-2026-1003", date: "2026-12-15", source: "IQC 進料檢驗", supplier: "SUP-003", part: "HSG-210", lot: 1000, defect: 48, category: "Dimensional 尺寸超差", result: "Fail", notes: "Warpage > 0.35mm on mounting boss 安裝柱翹曲超差" },
    { id: "EVT-1004", qcReportNo: "QCR-2026-1004", date: "2026-12-18", source: "Customer Complaint 客戶客訴", supplier: "SUP-003", part: "HSG-210", lot: 200, defect: 9, category: "Cosmetic 外觀缺陷", result: "Fail", notes: "Field RMA sink marks reported by EU client 歐洲客戶退貨縮水痕跡" },
    { id: "EVT-1005", qcReportNo: "QCR-2026-1005", date: "2026-12-20", source: "IQC 進料檢驗", supplier: "SUP-004", part: "SNS-901", lot: 400, defect: 0, category: "None 無異常", result: "Pass", notes: "Batch #OPT-882; CoA & RoHS verified 材質證明與環保規範合格" },
    { id: "EVT-1006", qcReportNo: "QCR-2026-1006", date: "2026-12-22", source: "IQC 進料檢驗", supplier: "SUP-005", part: "BOX-019", lot: 2000, defect: 12, category: "Packaging 包裝標籤", result: "Fail", notes: "Barcode smudging on outer carton labels 外箱條碼印刷模糊" },
    { id: "EVT-1007", qcReportNo: "QCR-2026-1007", date: "2026-12-24", source: "IQC 進料檢驗", supplier: "SUP-001", part: "PRT-108", lot: 600, defect: 18, category: "Dimensional 尺寸超差", result: "Fail", notes: "CNC chamfer depth out of tolerance by +0.12mm on 18 pcs 倒角深度超差" }
  ],
  audits: [
    { id: "AUD-301", date: "2026-11-18", supplier: "SUP-001", type: "Annual QMS 年度稽核", score: 92, major: 0, minor: 2, notes: "ISO 9001:2026 compliant; strong SPC controls 符合標準且製程管制優良" },
    { id: "AUD-302", date: "2026-11-25", supplier: "SUP-002", type: "Process Audit 製程稽核", score: 86, major: 0, minor: 4, notes: "AOI calibration log updated & verified 光學檢測校準紀錄已更新驗證" },
    { id: "AUD-303", date: "2026-12-04", supplier: "SUP-003", type: "Process Audit 製程稽核", score: 74, major: 2, minor: 5, notes: "Mold temperature controller drift; follow-up required 模溫機溫控飄移需複查" },
    { id: "AUD-304", date: "2026-12-09", supplier: "SUP-004", type: "Annual QMS 年度稽核", score: 95, major: 0, minor: 1, notes: "Benchmark cleanroom traceability 無塵室追溯性表現標竿" },
    { id: "AUD-305", date: "2026-12-14", supplier: "SUP-005", type: "New Vendor 新廠評鑑", score: 81, major: 1, minor: 3, notes: "Ink adhesion rub-test added to outgoing QC 出貨檢驗已增設油墨附著測試" }
  ],
  scars: [
    { id: "SCAR-001", linked: "EVT-1002 / RTV-201", supplier: "SUP-002", issueDate: "2026-12-12", dueDate: "2026-12-19", stage: 8, response: "D4: Reflow profile zone 4 temp low by 8C. D5: Updated profile & added 100% AOI check. 回焊爐溫區調整並增設全檢", status: "Closed-OnTime" },
    { id: "SCAR-002", linked: "EVT-1003 / RTV-202", supplier: "SUP-003", issueDate: "2026-12-15", dueDate: "2026-12-22", stage: 4, response: "D3 Containment completed (1,200 pcs sorted). D4 5-Why on cooling channel blockage under review. 圍堵全檢完成，冷卻水路堵塞原因審核中", status: "Overdue" },
    { id: "SCAR-003", linked: "EVT-1006 / RTV-203", supplier: "SUP-005", issueDate: "2026-12-22", dueDate: "2026-12-29", stage: 2, response: "Awaiting supplier D3 containment confirmation & thermal printhead replacement. 等待供應商圍堵確認與更換列印頭", status: "Open" },
    { id: "SCAR-004", linked: "EVT-1007 (QCR-2026-1007) / RTV-204", supplier: "SUP-001", issueDate: "2026-12-24", dueDate: "2026-12-31", stage: 2, response: "D3 Containment completed (600 pcs sorted). CNC tool offset 5-Why root cause under review. 庫存全檢完成，刀具補正真因分析審查中", status: "Open" }
  ],
  rtvs: [
    { rtvNo: "RTV-201", linkedEvent: "EVT-1002", supplier: "SUP-002", partQty: "PCB-402 / 14 pcs", issueDate: "2026-12-12", status: "RMA Closed" },
    { rtvNo: "RTV-202", linkedEvent: "EVT-1003", supplier: "SUP-003", partQty: "HSG-210 / 48 pcs", issueDate: "2026-12-15", status: "RMA Issued" },
    { rtvNo: "RTV-203", linkedEvent: "EVT-1006", supplier: "SUP-005", partQty: "BOX-019 / 12 pcs", issueDate: "2026-12-22", status: "Pending RMA" },
    { rtvNo: "RTV-204", linkedEvent: "EVT-1007", supplier: "SUP-001", partQty: "PRT-108 / 18 pcs", issueDate: "2026-12-24", status: "Pending RMA" }
  ],
  docs: [
    { id: "DOC-01", code: "DWG-108 Rev C", title: "CNC Aluminum Housing Tolerance Spec 鋁合金外殼公差圖面", rev: "Rev C", supplier: "SUP-001", updated: "2026-11-15" },
    { id: "DOC-02", code: "WI-PCBA-04", title: "IPC-A-610 Class 3 Soldering Standard 焊點允收標準作業書", rev: "Rev B", supplier: "SUP-002", updated: "2026-12-01" },
    { id: "DOC-03", code: "SPEC-MOLD-09", title: "ABS Resin Drying & Gate Cosmetic Criteria 塑膠烘料與外觀規範", rev: "Rev D", supplier: "SUP-003", updated: "2026-12-16" },
    { id: "DOC-04", code: "SOP-QA-HYD-001", title: "HYD Manufacturing ISO 9001:2026 SQM Manual 供應商品質管理手冊", rev: "v5.0", supplier: "ALL 全部供應商", updated: "2026-12-20" }
  ],
  comms: [
    { date: "2026-12-16 14:30", supplier: "SUP-003", channel: "Video Conference 視訊會議", topic: "SCAR-002 Warpage Containment Review 翹曲異常圍堵會議", summary: "Reviewed 1,200 pcs sorting progress; vendor to submit mold cooling pressure log by 18:00. 已確認 1,200 件篩選進度，供應商需於今日 18:00 前提交冷卻水壓紀錄。" },
    { date: "2026-12-19 10:00", supplier: "SUP-002", channel: "On-Site Review 現場檢討會", topic: "SCAR-001 8D Verification Closure 8D 改善驗證結案會議", summary: "Verified reflow thermal profile and 3 consecutive defect-free lots; SCAR-001 approved closed. 已驗證回焊爐溫曲線及連續三批零不良，核准 SCAR-001 結案。" },
    { date: "2026-12-25 11:00", supplier: "SUP-001", channel: "Video Conference 視訊會議", topic: "SCAR-004 CNC Chamfer Tolerance Containment Review 倒角公差異常檢討會議", summary: "Verified 600 pcs sorting isolation; SUP-001 to submit updated CNC tool-wear check sheet by Dec 28. 已確認 600 件庫存隔離全檢，供應商需於 12 月 28 日前提交新版刀具磨耗點檢表。" }
  ]
};

// =========================================================
// EXPLICIT LOGOUT STATE HELPERS (NO DOUBLE-LOGIN RACE)
// =========================================================
function isUserLoggedOut() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("logout") === "1") {
      localStorage.setItem(SQM_LOGOUT_FLAG_KEY, "1");
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, "", window.location.pathname);
      }
      return true;
    }
    return localStorage.getItem(SQM_LOGOUT_FLAG_KEY) === "1";
  } catch (e) {
    return false;
  }
}

function setLoggedOutFlag(loggedOut) {
  try {
    if (loggedOut) {
      localStorage.setItem(SQM_LOGOUT_FLAG_KEY, "1");
    } else {
      localStorage.removeItem(SQM_LOGOUT_FLAG_KEY);
      const params = new URLSearchParams(window.location.search);
      if (params.get("logout") === "1" && window.history && window.history.replaceState) {
        window.history.replaceState({}, "", window.location.pathname);
      }
    }
  } catch (e) {}
}

// =========================================================
// GITHUB REPOSITORY JSON SYNC ADAPTER
// =========================================================
function getGitHubSyncConfig() {
  let cfg = { owner: "", repo: "SQM_Platform_Trial", branch: "main", path: "sqm_db.json", token: "" };
  try {
    const raw = localStorage.getItem(SQM_GH_CFG_KEY);
    if (raw) cfg = Object.assign(cfg, JSON.parse(raw));
  } catch (e) {}

  if (!cfg.owner && window.location.hostname.endsWith(".github.io")) {
    cfg.owner = window.location.hostname.split(".")[0];
    const pathParts = window.location.pathname.split("/").filter(Boolean);
    if (pathParts.length > 0) cfg.repo = pathParts[0];
  }
  return cfg;
}

function saveGitHubSyncConfig(cfg) {
  try {
    localStorage.setItem(SQM_GH_CFG_KEY, JSON.stringify(cfg));
  } catch (e) {}
}

function updateSyncStatusBadge(text, isCloud) {
  const el = document.getElementById("hydSyncBadge");
  if (!el) return;
  el.textContent = text;
  el.style.background = isCloud ? "#d1fae5" : "#f1f5f9";
  el.style.color = isCloud ? "#065f46" : "#475569";
  el.style.borderColor = isCloud ? "#a7f3d0" : "#cbd5e1";
}

function utf8ToBase64(str) {
  return btoa(unescape(encodeURIComponent(str)));
}

function base64ToUtf8(b64) {
  return decodeURIComponent(escape(atob(b64.replace(/\s/g, ""))));
}

async function pullRemoteSqmDb(silent) {
  const cfg = getGitHubSyncConfig();
  const isHttp = window.location.protocol.indexOf("http") === 0;
  let remoteData = null;

  try {
    if (cfg.owner && cfg.repo && cfg.token) {
      const apiUrl = "https://api.github.com/repos/" + encodeURIComponent(cfg.owner) + "/" + encodeURIComponent(cfg.repo) + "/contents/" + cfg.path + "?ref=" + encodeURIComponent(cfg.branch || "main") + "&t=" + Date.now();
      const res = await fetch(apiUrl, {
        headers: {
          "Authorization": "Bearer " + cfg.token,
          "Accept": "application/vnd.github+json"
        }
      });
      if (res.ok) {
        const meta = await res.json();
        remoteData = JSON.parse(base64ToUtf8(meta.content));
      }
    } else if (isHttp) {
      const res = await fetch("./" + cfg.path + "?t=" + Date.now());
      if (res.ok) {
        remoteData = await res.json();
      }
    }

    if (remoteData && Array.isArray(remoteData.suppliers)) {
      const localCurrent = getDB();
      let currentlyLoggedOut = false;
      try {
        currentlyLoggedOut = localStorage.getItem(SQM_LOGOUT_FLAG_KEY) === "1";
      } catch (e) {}
      remoteData.role = localCurrent.role;
      remoteData.userId = localCurrent.userId;
      remoteData.loggedIn = !currentlyLoggedOut;
      localStorage.setItem(SQM_DB_KEY, JSON.stringify(remoteData));
      updateSyncStatusBadge(cfg.token ? "☁️ GitHub Read/Write Synced" : "☁️ GitHub JSON Loaded", true);
      if (!silent) {
        window.location.reload();
      }
      return true;
    }
  } catch (e) {
    updateSyncStatusBadge("💾 Local Cache Mode", false);
  }
  return false;
}

async function pushRemoteSqmDb(dbSnapshot) {
  const cfg = getGitHubSyncConfig();
  if (!cfg.owner || !cfg.repo || !cfg.token) {
    updateSyncStatusBadge("💾 Saved Locally (No GH Token)", false);
    return false;
  }

  updateSyncStatusBadge("⏳ Syncing to GitHub...", true);
  const apiUrl = "https://api.github.com/repos/" + encodeURIComponent(cfg.owner) + "/" + encodeURIComponent(cfg.repo) + "/contents/" + cfg.path;
  const branch = cfg.branch || "main";

  try {
    let currentSha = null;
    const getRes = await fetch(apiUrl + "?ref=" + encodeURIComponent(branch) + "&t=" + Date.now(), {
      headers: {
        "Authorization": "Bearer " + cfg.token,
        "Accept": "application/vnd.github+json"
      }
    });
    if (getRes.ok) {
      const meta = await getRes.json();
      currentSha = meta.sha;
    }

    const payload = Object.assign({}, dbSnapshot, { lastUpdated: new Date().toISOString() });
    const bodyObj = {
      message: "SQM Update by " + (dbSnapshot.userId || "HYD-Staff") + " (" + todayStr(0) + ")",
      content: utf8ToBase64(JSON.stringify(payload, null, 2)),
      branch: branch
    };
    if (currentSha) bodyObj.sha = currentSha;

    const putRes = await fetch(apiUrl, {
      method: "PUT",
      headers: {
        "Authorization": "Bearer " + cfg.token,
        "Accept": "application/vnd.github+json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(bodyObj)
    });

    if (putRes.ok) {
      updateSyncStatusBadge("☁️ Synced to GitHub", true);
      return true;
    } else {
      updateSyncStatusBadge("⚠️ GitHub Sync Error (" + putRes.status + ")", false);
      return false;
    }
  } catch (err) {
    updateSyncStatusBadge("⚠️ Offline / Local Saved", false);
    return false;
  }
}

function openGitHubSyncModal() {
  let modal = document.getElementById("hydGhSyncModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "hydGhSyncModal";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.65);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;";
    modal.innerHTML =
      '<div style="background:#ffffff;border-radius:14px;max-width:520px;width:100%;overflow:hidden;box-shadow:0 20px 40px rgba(0,0,0,0.25);">' +
        '<div style="background:#0f172a;color:#ffffff;padding:14px 20px;display:flex;justify-content:space-between;align-items:center;">' +
          '<strong style="font-size:15px;">☁️ GitHub Repository Data Sync (Option 1 Field Test)</strong>' +
          '<button type="button" onclick="document.getElementById(\'hydGhSyncModal\').style.display=\'none\'" style="background:none;border:none;color:#94a3b8;font-size:18px;cursor:pointer;">✕</button>' +
        '</div>' +
        '<div style="padding:18px 20px;font-size:12.5px;color:#334155;line-height:1.5;">' +
          '<p style="margin-bottom:12px;">Enter your GitHub repository details and Fine-Grained Personal Access Token (with <strong>Contents: Read &amp; Write</strong> permission) so all inspections, SCARs, and users sync across PCs &amp; phones via <code>sqm_db.json</code>.</p>' +
          '<div class="form-grid-2">' +
            '<div><label class="form-label">GitHub Username / Owner</label><input id="ghCfgOwner" type="text" class="form-control" placeholder="e.g., jackychow" /></div>' +
            '<div><label class="form-label">Repository Name</label><input id="ghCfgRepo" type="text" class="form-control" placeholder="SQM_Platform_Trial" /></div>' +
          '</div>' +
          '<div class="form-grid-2">' +
            '<div><label class="form-label">Branch</label><input id="ghCfgBranch" type="text" class="form-control" value="main" /></div>' +
            '<div><label class="form-label">Database JSON File</label><input id="ghCfgPath" type="text" class="form-control" value="sqm_db.json" /></div>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">GitHub Personal Access Token (Stored only in this browser)</label>' +
            '<input id="ghCfgToken" type="password" class="form-control" placeholder="github_pat_..." />' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" onclick="applyGitHubSyncSettings()" class="btn btn-blue" style="flex:1;">Save &amp; Sync Now 儲存並立即同步</button>' +
            '<button type="button" onclick="pullRemoteSqmDb(false)" class="btn btn-emerald">Pull Latest 拉取最新資料</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);
  }
  const cfg = getGitHubSyncConfig();
  document.getElementById("ghCfgOwner").value = cfg.owner || "";
  document.getElementById("ghCfgRepo").value = cfg.repo || "SQM_Platform_Trial";
  document.getElementById("ghCfgBranch").value = cfg.branch || "main";
  document.getElementById("ghCfgPath").value = cfg.path || "sqm_db.json";
  document.getElementById("ghCfgToken").value = cfg.token || "";
  modal.style.display = "flex";
}

async function applyGitHubSyncSettings() {
  const cfg = {
    owner: document.getElementById("ghCfgOwner").value.trim(),
    repo: document.getElementById("ghCfgRepo").value.trim() || "SQM_Platform_Trial",
    branch: document.getElementById("ghCfgBranch").value.trim() || "main",
    path: document.getElementById("ghCfgPath").value.trim() || "sqm_db.json",
    token: document.getElementById("ghCfgToken").value.trim()
  };
  saveGitHubSyncConfig(cfg);
  document.getElementById("hydGhSyncModal").style.display = "none";
  const pulled = await pullRemoteSqmDb(false);
  if (!pulled && cfg.token) {
    await pushRemoteSqmDb(getDB());
  }
}

// =========================================================
// CORE STATE & NAVIGATION FUNCTIONS
// =========================================================
function syncRoleFromUrl(db) {
  if (isUserLoggedOut()) {
    db.loggedIn = false;
    return db;
  }
  const params = new URLSearchParams(window.location.search);
  const urlRole = params.get("role");
  const urlUser = params.get("user");
  if (urlRole && ROLE_PERMS[urlRole]) {
    db.role = urlRole;
    db.loggedIn = true;
    if (urlUser) db.userId = urlUser;
    try {
      localStorage.setItem(SQM_DB_KEY, JSON.stringify(db));
    } catch (e) {}
  }
  return db;
}

function getDB() {
  let db;
  try {
    const raw = localStorage.getItem(SQM_DB_KEY);
    if (!raw) {
      db = JSON.parse(JSON.stringify(DEFAULT_SQM_DB));
      localStorage.setItem(SQM_DB_KEY, JSON.stringify(db));
    } else {
      db = Object.assign({}, DEFAULT_SQM_DB, JSON.parse(raw));
      if (!Array.isArray(db.users) || !db.users.length) {
        db.users = JSON.parse(JSON.stringify(DEFAULT_SQM_DB.users));
      }
    }
  } catch (e) {
    db = JSON.parse(JSON.stringify(DEFAULT_SQM_DB));
  }
  if (isUserLoggedOut()) {
    db.loggedIn = false;
    return db;
  }
  return syncRoleFromUrl(db);
}

function saveDB(db) {
  try {
    localStorage.setItem(SQM_DB_KEY, JSON.stringify(db));
  } catch (e) {}
  pushRemoteSqmDb(db);
}

function withRoleQuery(href, db) {
  const state = db || getDB();
  if (!href || href.indexOf("http") === 0 || href.indexOf("#") === 0) return href;
  if (isUserLoggedOut() || state.loggedIn === false) {
    return href.split("?")[0].split("#")[0];
  }
  const hashParts = href.split("#");
  const baseParts = hashParts[0].split("?");
  const params = new URLSearchParams(baseParts[1] || "");
  if (state.role && ROLE_PERMS[state.role]) params.set("role", state.role);
  if (state.userId) params.set("user", state.userId);
  const qs = params.toString();
  return baseParts[0] + (qs ? "?" + qs : "") + (hashParts[1] ? "#" + hashParts[1] : "");
}

function getSupplierContext(db) {
  const state = db || getDB();
  const isSupplier = state.role === "SQR";
  let boundSup = "SUP-001";
  if (isSupplier && Array.isArray(state.users)) {
    const found = state.users.find(function (u) { return u.userId === state.userId; });
    if (found && found.supplierScope && found.supplierScope !== "ALL") {
      boundSup = found.supplierScope;
    }
  }
  return { isSupplier: isSupplier, isReadOnly: isSupplier, supplierId: isSupplier ? boundSup : null };
}

function normalizePageName(href) {
  return String(href || "").split("?")[0].split("#")[0].split("/").pop() || "index.html";
}

function signOutToHome() {
  setLoggedOutFlag(true);
  const db = getDB();
  db.loggedIn = false;
  try {
    localStorage.setItem(SQM_DB_KEY, JSON.stringify(db));
  } catch (e) {}
  window.location.href = "index.html?logout=1";
}

function guardRoleLink(event, targetHref) {
  const db = getDB();
  if (isUserLoggedOut() || db.loggedIn === false) {
    if (event) event.preventDefault();
    alert("Signed Out 未登入: Please sign in with your user account and passcode first 請先選擇帳號並登入。");
    return false;
  }
  const cfg = ROLE_PERMS[db.role] || ROLE_PERMS.QM;
  const cleanPage = normalizePageName(targetHref);
  if (cfg.allowed.indexOf(cleanPage) === -1) {
    if (event) event.preventDefault();
    alert("Access Denied 權限不足: " + cfg.label);
    return false;
  }
  if (event && event.currentTarget && event.currentTarget.tagName === "A") {
    event.currentTarget.href = withRoleQuery(targetHref, db);
  }
  return true;
}

function injectSharedStyles() {
  if (document.getElementById("hyd-shared-css")) return;
  const cssRules = [
    "* { box-sizing: border-box; margin: 0; padding: 0; }",
    "body { font-family: 'Times New Roman', '標楷體', 'DFKai-SB', Georgia, serif; background-color: #f1f5f9; color: #0f172a; display: flex; min-height: 100vh; }",
    "a { text-decoration: none; color: inherit; }",
    "button, input, select, textarea { font-family: 'Times New Roman', '標楷體', 'DFKai-SB', Georgia, serif; }",
    ".hyd-sidebar { width: 268px; background: #0f172a; color: #ffffff; display: flex; flex-direction: column; flex-shrink: 0; border-right: 1px solid #1e293b; }",
    ".hyd-brand { padding: 18px 20px; background: #020617; border-bottom: 1px solid #1e293b; display: flex; align-items: center; gap: 12px; }",
    ".hyd-brand-logo { width: 42px; height: 42px; flex-shrink: 0; }",
    ".hyd-brand-title { font-size: 13.5px; font-weight: 800; line-height: 1.35; }",
    ".hyd-brand-sub { font-size: 10.5px; color: #38bdf8; margin-top: 3px; font-weight: 700; }",
    ".hyd-nav-group { padding: 14px 12px; flex: 1; }",
    ".hyd-nav-section { font-size: 10.5px; font-weight: 800; color: #64748b; padding: 6px 10px 8px; }",
    ".hyd-nav-link { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 12px; margin-bottom: 5px; border-radius: 8px; font-size: 13px; color: #cbd5e1; }",
    ".hyd-nav-link:hover { background: #1e293b; color: #ffffff; }",
    ".hyd-nav-link.active { background: #2563eb; color: #ffffff; font-weight: 700; }",
    ".hyd-nav-link.locked { opacity: 0.45; cursor: not-allowed; }",
    ".hyd-sidebar-footer { padding: 14px 18px; border-top: 1px solid #1e293b; font-size: 11px; color: #94a3b8; line-height: 1.5; }",
    ".hyd-main-wrap { flex: 1; display: flex; flex-direction: column; min-width: 0; }",
    ".hyd-topbar { background: #ffffff; border-bottom: 1px solid #e2e8f0; padding: 12px 24px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }",
    ".hyd-page-title { font-size: 14.5px; font-weight: 800; color: #0f172a; }",
    ".hyd-role-controls { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }",
    ".hyd-role-badge { background: #eff6ff; color: #1e3a8a; border: 1px solid #bfdbfe; padding: 5px 12px; border-radius: 999px; font-size: 12px; font-weight: 800; }",
    ".hyd-role-badge.ro { background: #fef3c7; color: #92400e; border-color: #fde68a; }",
    ".hyd-sync-badge { background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; padding: 5px 11px; border-radius: 999px; font-size: 11.5px; font-weight: 800; cursor: pointer; }",
    ".hyd-signout-btn { border: 1px solid #fecdd3; background: #fff1f2; color: #9f1239; padding: 5px 12px; border-radius: 8px; font-size: 12px; font-weight: 800; cursor: pointer; }",
    ".hyd-container { max-width: 1400px; width: 100%; margin: 0 auto; padding: 20px 24px; }",
    ".hyd-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04); overflow: hidden; margin-bottom: 20px; }",
    ".hyd-card-pad { padding: 20px 22px; }",
    ".hyd-card-header { background: #0f172a; color: #ffffff; padding: 14px 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }",
    ".hyd-card-header h2, .hyd-card-header h3 { font-size: 15px; font-weight: 800; }",
    ".hyd-card-header p { font-size: 11.5px; color: #94a3b8; margin-top: 2px; }",
    ".table-wrap { width: 100%; overflow-x: auto; }",
    ".hyd-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }",
    ".hyd-table th { background: #f8fafc; color: #475569; font-weight: 800; padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: left; white-space: nowrap; }",
    ".hyd-table td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; line-height: 1.45; }",
    ".hyd-table tr:hover td { background: #f8fafc; }",
    ".form-group { margin-bottom: 14px; }",
    ".form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px; }",
    ".form-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 14px; }",
    ".form-label { display: block; font-size: 12px; font-weight: 800; color: #334155; margin-bottom: 5px; }",
    ".form-control { width: 100%; padding: 8px 11px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 13px; color: #0f172a; background: #ffffff; }",
    ".btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 8px 14px; border-radius: 8px; font-size: 12.5px; font-weight: 700; border: none; cursor: pointer; }",
    ".btn-sm { padding: 5px 10px; font-size: 11.5px; }",
    ".btn-blue { background: #2563eb; color: #ffffff; }",
    ".btn-emerald { background: #059669; color: #ffffff; }",
    ".btn-amber { background: #d97706; color: #ffffff; }",
    ".btn-purple { background: #7c3aed; color: #ffffff; }",
    ".btn-rose { background: #e11d48; color: #ffffff; }",
    ".btn-dark { background: #0f172a; color: #ffffff; }",
    ".btn-outline { background: #ffffff; color: #334155; border: 1px solid #cbd5e1; }",
    ".badge { display: inline-block; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 800; white-space: nowrap; }",
    ".badge-emerald { background: #d1fae5; color: #065f46; }",
    ".badge-blue { background: #dbeafe; color: #1e40af; }",
    ".badge-amber { background: #fef3c7; color: #92400e; }",
    ".badge-rose { background: #ffe4e6; color: #9f1239; }",
    ".badge-purple { background: #ede9fe; color: #5b21b6; }",
    ".hyd-footer { background: #ffffff; border-top: 1px solid #e2e8f0; padding: 14px 24px; margin-top: auto; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; font-size: 12px; color: #64748b; }",
    "@media (max-width: 960px) { body { flex-direction: column; } .hyd-sidebar { width: 100%; } .form-grid-2, .form-grid-3 { grid-template-columns: 1fr; } }",
    "@media print { .hyd-sidebar, .hyd-topbar, .hyd-footer, .no-print { display: none !important; } body { background: #ffffff; display: block; } }"
  ];
  const style = document.createElement("style");
  style.id = "hyd-shared-css";
  style.textContent = cssRules.join("\n");
  document.head.appendChild(style);
}

function mountCorporateChrome(activePage, pageTitle) {
  injectSharedStyles();
  const db = getDB();
  const cleanActivePage = normalizePageName(activePage);

  if (cleanActivePage !== "index.html" && (isUserLoggedOut() || db.loggedIn === false)) {
    window.location.href = "index.html?logout=1";
    return;
  }

  const currentRole = ROLE_PERMS[db.role] ? db.role : "QM";
  const perm = ROLE_PERMS[currentRole];
  const supCtx = getSupplierContext(db);
  const ghCfg = getGitHubSyncConfig();

  if (perm.allowed.indexOf(cleanActivePage) === -1) {
    window.location.href = withRoleQuery("index.html", db);
    return;
  }

  const navItems = [
    { href: "index.html", label: "0. Home & Role Login 首頁與登入" },
    { href: "dashboard.html", label: "1. KPI Dashboard 供應商績效儀表板" },
    { href: "intake.html", label: "2. QA / Audit Intake 檢驗與稽核紀錄" },
    { href: "docs-scar.html", label: "3. Docs, RTV & SCAR 文件退貨與矯正" },
    { href: "comms.html", label: "4. Quality Comms 品質溝通與議程" },
    { href: "print-scar-rtv.html", label: "5. Print A4 Forms 列印正式表單" },
    { href: "admin-qm.html", label: "6. QM Admin & Exports 品質經理專區" }
  ];

  const sidebar = document.getElementById("sidebarMount");
  if (sidebar) {
    const linksHtml = navItems.map(function (item) {
      const isAllowed = perm.allowed.indexOf(item.href) !== -1;
      const activeCls = item.href === cleanActivePage ? "active" : "";
      const lockCls = isAllowed ? "" : "locked";
      const lockIcon = isAllowed ? "" : "🔒";
      const targetUrl = withRoleQuery(item.href, db);
      return '<a href="' + targetUrl + '" onclick="return guardRoleLink(event, \'' + item.href + '\')" class="hyd-nav-link ' + activeCls + ' ' + lockCls + '"><span>' + item.label + '</span><span>' + lockIcon + '</span></a>';
    }).join("");

    const scopeText = supCtx.isSupplier ? '<span style="color:#fbbf24;">Supplier Read-Only Scope: ' + supCtx.supplierId + '</span>' : "ISO 9001:2026 Certified Framework";
    sidebar.innerHTML =
      '<div class="hyd-sidebar">' +
      '<div class="hyd-brand"><div class="hyd-brand-logo">' + HYD_LOGO_SVG + '</div><div><div class="hyd-brand-title">HYD Manufacturing Company<br>供應商品質管理系統</div><div class="hyd-brand-sub">ISO 9001:2026 SQM Platform</div></div></div>' +
      '<div class="hyd-nav-group"><div class="hyd-nav-section">PLATFORM MODULES 系統模組導覽</div>' + linksHtml + '</div>' +
      '<div class="hyd-sidebar-footer"><strong>HYD Manufacturing Company</strong><br>Est. 1984 · Global SQM & Audit Hub<br>' + scopeText + '</div>' +
      '</div>';
  }

  const header = document.getElementById("headerMount");
  if (header) {
    const syncText = ghCfg.token ? "☁️ GitHub Sync Ready" : "☁️ Configure GH Sync";
    header.innerHTML =
      '<div class="hyd-topbar">' +
      '<div class="hyd-page-title">' + pageTitle + '</div>' +
      '<div class="hyd-role-controls">' +
      '<button type="button" id="hydSyncBadge" onclick="openGitHubSyncModal()" class="hyd-sync-badge" title="Click to configure GitHub JSON Sync">' + syncText + '</button>' +
      '<span class="hyd-role-badge ' + (supCtx.isSupplier ? "ro" : "") + '">Signed In 當前身份: ' + perm.label + ' (' + (db.userId || "HYD-QM01") + ')</span>' +
      '<button type="button" onclick="signOutToHome()" class="hyd-signout-btn">Sign Out / Switch Role 登出切換身份</button>' +
      '</div></div>';
  }

  const mainWrap = document.querySelector(".hyd-main-wrap");
  if (mainWrap && !document.getElementById("hydGlobalFooter")) {
    const footer = document.createElement("footer");
    footer.id = "hydGlobalFooter";
    footer.className = "hyd-footer";
    footer.innerHTML = '<div><strong>HYD Manufacturing Company © All Rights Reserved</strong> · Supplier Quality Management System (ISO 9001:2026)</div><div>Kowloon Bay, Hong Kong · Shenzhen · Dongguan · Suzhou</div>';
    mainWrap.appendChild(footer);
  }
}

document.addEventListener("DOMContentLoaded", function () {
  const db = getDB();
  if (!isUserLoggedOut() && db.loggedIn !== false) {
    const anchors = document.querySelectorAll("a[href$='.html'], a[href*='.html?']");
    for (let i = 0; i < anchors.length; i++) {
      const rawHref = anchors[i].getAttribute("href");
      if (rawHref && rawHref.indexOf("http") !== 0) {
        anchors[i].setAttribute("href", withRoleQuery(rawHref, db));
      }
    }
  }
  pullRemoteSqmDb(true);
});