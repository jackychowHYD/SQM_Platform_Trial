// sqm-core.js — HYD Manufacturing Company | Self-Contained Enterprise Quality Core & SVG Charts
const SQM_DB_KEY = "hyd_mfg_eqms_v4";

const HYD_LOGO_SVG = `
  <svg viewBox="0 0 64 64" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
    <polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="#0f172a" stroke="#38bdf8" stroke-width="3.5"/>
    <path d="M18 21V43M18 32H28M28 21V32M36 21L32 32L28 21M32 32V44M41 21H46C49.5 21 51 24 51 32C51 40 49.5 43 46 43H41V21Z" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
`;

const DEFAULT_SQM_DB = {
  role: "QM",
  suppliers: [
    { id: "SUP-001", name: "Shenzhen Precision Metal Co., Ltd.", category: "CNC & Stamping", tier: "Strategic", baseAudit: 92 },
    { id: "SUP-002", name: "Dongguan Apex Electronics Ltd.", category: "PCBA & Harness", tier: "Approved", baseAudit: 86 },
    { id: "SUP-003", name: "Ningbo SinoPlast Molding Corp.", category: "Injection Molding", tier: "Conditional", baseAudit: 74 },
    { id: "SUP-004", name: "Suzhou OptoTech Components", category: "Optical & Sensors", tier: "Strategic", baseAudit: 95 },
    { id: "SUP-005", name: "Huizhou EverBright Packaging", category: "Cartons & Labels", tier: "Approved", baseAudit: 81 }
  ],
  events: [
    { id: "EVT-1001", date: "2026-12-10", source: "IQC", supplier: "SUP-001", part: "PRT-108", lot: 500, defect: 0, category: "None", result: "Pass", notes: "Lot #20261210-A; Full CMM dimension check OK" },
    { id: "EVT-1002", date: "2026-12-12", source: "Production QC", supplier: "SUP-002", part: "PCB-402", lot: 300, defect: 14, category: "Function", result: "Fail", notes: "Cold solder joint detected on J4 connector" },
    { id: "EVT-1003", date: "2026-12-15", source: "IQC", supplier: "SUP-003", part: "HSG-210", lot: 1000, defect: 48, category: "Dimensional", result: "Fail", notes: "Warpage > 0.35mm on mounting boss" },
    { id: "EVT-1004", date: "2026-12-18", source: "Customer Complaint", supplier: "SUP-003", part: "HSG-210", lot: 200, defect: 9, category: "Cosmetic", result: "Fail", notes: "Field RMA sink marks reported by EU client" },
    { id: "EVT-1005", date: "2026-12-20", source: "IQC", supplier: "SUP-004", part: "SNS-901", lot: 400, defect: 0, category: "None", result: "Pass", notes: "Batch #OPT-882; CoA & RoHS verified" },
    { id: "EVT-1006", date: "2026-12-22", source: "IQC", supplier: "SUP-005", part: "BOX-019", lot: 2000, defect: 12, category: "Packaging", result: "Fail", notes: "Barcode smudging on outer carton labels" }
  ],
  audits: [
    { id: "AUD-301", date: "2026-11-18", supplier: "SUP-001", type: "Annual QMS", score: 92, major: 0, minor: 2, notes: "ISO 9001:2015 compliant; strong SPC controls" },
    { id: "AUD-302", date: "2026-11-25", supplier: "SUP-002", type: "Process Audit", score: 86, major: 0, minor: 4, notes: "AOI calibration log updated & verified" },
    { id: "AUD-303", date: "2026-12-04", supplier: "SUP-003", type: "Process Audit", score: 74, major: 2, minor: 5, notes: "Mold temperature controller drift; follow-up required" },
    { id: "AUD-304", date: "2026-12-09", supplier: "SUP-004", type: "Annual QMS", score: 95, major: 0, minor: 1, notes: "Benchmark cleanroom traceability" },
    { id: "AUD-305", date: "2026-12-14", supplier: "SUP-005", type: "New Vendor", score: 81, major: 1, minor: 3, notes: "Ink adhesion rub-test added to outgoing QC" }
  ],
  scars: [
    { id: "SCAR-001", linked: "EVT-1002 / RTV-201", supplier: "SUP-002", issueDate: "2026-12-12", dueDate: "2026-12-19", stage: 8, response: "D4: Reflow profile zone 4 temp low by 8°C. D5: Updated profile & added 100% AOI check.", status: "Closed-OnTime" },
    { id: "SCAR-002", linked: "EVT-1003 / RTV-202", supplier: "SUP-003", issueDate: "2026-12-15", dueDate: "2026-12-22", stage: 4, response: "D3 Containment completed (1,200 pcs sorted). D4 5-Why on cooling channel blockage under review.", status: "Overdue" },
    { id: "SCAR-003", linked: "EVT-1006 / RTV-203", supplier: "SUP-005", issueDate: "2026-12-22", dueDate: "2026-12-29", stage: 2, response: "Awaiting supplier D3 containment confirmation & thermal printhead replacement.", status: "Open" }
  ],
  rtvs: [
    { rtvNo: "RTV-201", linkedEvent: "EVT-1002", supplier: "SUP-002", partQty: "PCB-402 / 14 pcs", issueDate: "2026-12-12", status: "RMA Closed" },
    { rtvNo: "RTV-202", linkedEvent: "EVT-1003", supplier: "SUP-003", partQty: "HSG-210 / 48 pcs", issueDate: "2026-12-15", status: "RMA Issued" },
    { rtvNo: "RTV-203", linkedEvent: "EVT-1006", supplier: "SUP-005", partQty: "BOX-019 / 12 pcs", issueDate: "2026-12-22", status: "Pending RMA" }
  ],
  docs: [
    { id: "DOC-01", code: "DWG-PRT-108", title: "CNC Housing Mechanical Drawing", rev: "Rev C", supplier: "SUP-001", updated: "2026-12-01" },
    { id: "DOC-02", code: "SPEC-PCB-402", title: "IPC-A-610 Class 2 Soldering Standard", rev: "Rev B", supplier: "SUP-002", updated: "2026-12-05" },
    { id: "DOC-03", code: "CTQ-HSG-210", title: "Injection Molding Critical-to-Quality Spec", rev: "Rev D", supplier: "SUP-003", updated: "2026-12-16" },
    { id: "DOC-04", code: "SOP-QA-HYD-001", title: "HYD Manufacturing Supplier Quality Manual", rev: "Rev 4.0", supplier: "ALL", updated: "2026-12-20" }
  ],
  comms: [
    { date: "2026-12-16 14:30", supplier: "SUP-003", channel: "Video Conference (Teams)", topic: "SCAR-002 D3 Containment & Warpage Review", summary: "Vendor agreed to 100% flatness gauge sorting before shipment; updated PFMEA and cooling maintenance log due Friday." },
    { date: "2026-12-19 10:15", supplier: "SUP-002", channel: "Phone Call", topic: "SCAR-001 Verification & Closure", summary: "Verified 3 consecutive lots of PCB-402 with zero solder defects. Approved SCAR-001 closure." },
    { date: "2026-12-23 16:00", supplier: "SUP-005", channel: "On-Site Review", topic: "RTV-203 Barcode Print Quality", summary: "Audited thermal transfer ribbon tension; supplier switching to high-durability resin ribbon for BOX-019." }
  ]
};

function getDB() {
  const raw = localStorage.getItem(SQM_DB_KEY);
  if (!raw) {
    localStorage.setItem(SQM_DB_KEY, JSON.stringify(DEFAULT_SQM_DB));
    return JSON.parse(JSON.stringify(DEFAULT_SQM_DB));
  }
  return JSON.parse(raw);
}

function saveDB(db) {
  localStorage.setItem(SQM_DB_KEY, JSON.stringify(db));
}

function resetSQMDemo() {
  if (confirm("Reset all HYD Manufacturing Company demo records back to factory defaults?")) {
    localStorage.setItem(SQM_DB_KEY, JSON.stringify(DEFAULT_SQM_DB));
    window.location.reload();
  }
}

function todayStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split("T")[0];
}

function computeSupplierMetrics(db) {
  return db.suppliers.map(sup => {
    const supEvents = db.events.filter(e => e.supplier === sup.id && e.source !== "Customer Complaint");
    const passCount = supEvents.filter(e => e.result === "Pass").length;
    const inspScore = supEvents.length ? Math.round((passCount / supEvents.length) * 100) : 100;

    const supAudits = db.audits.filter(a => a.supplier === sup.id);
    const auditScore = supAudits.length ? supAudits[supAudits.length - 1].score : sup.baseAudit;

    const complaints = db.events.filter(e => e.supplier === sup.id && e.source === "Customer Complaint").length;
    const complaintScore = Math.max(0, 100 - complaints * 25);

    const supScars = db.scars.filter(s => s.supplier === sup.id);
    let scarScore = 100;
    if (supScars.length > 0) {
      const overdue = supScars.filter(s => s.status === "Overdue").length;
      const open = supScars.filter(s => s.status === "Open" || s.status === "In Review").length;
      scarScore = Math.max(0, 100 - overdue * 40 - open * 15);
    }

    const composite = Math.round(
      inspScore * 0.40 +
      auditScore * 0.25 +
      complaintScore * 0.20 +
      scarScore * 0.15
    );

    let grade = "D", badgeClass = "badge-rose";
    if (composite >= 90) { grade = "A"; badgeClass = "badge-emerald"; }
    else if (composite >= 80) { grade = "B"; badgeClass = "badge-blue"; }
    else if (composite >= 70) { grade = "C"; badgeClass = "badge-amber"; }

    return {
      ...sup,
      inspScore,
      auditScore,
      complaintScore,
      scarScore,
      composite,
      grade,
      badgeClass,
      openScars: supScars.filter(s => s.status !== "Closed-OnTime").length
    };
  });
}

// Injects 100% self-contained CSS so layout & sidebar work identically on ALL pages without external CDNs
function injectHYDStyles() {
  if (document.getElementById("hydMasterStyles")) return;
  const style = document.createElement("style");
  style.id = "hydMasterStyles";
  style.textContent = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans TC", sans-serif;
      background-color: #f1f5f9;
      color: #0f172a;
      display: flex;
      min-height: 100vh;
    }
    a { text-decoration: none; color: inherit; }

    /* LEFT SIDEBAR (IDENTICAL ACROSS ALL PAGES) */
    .hyd-sidebar {
      width: 260px;
      background: #020617;
      color: #94a3b8;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      flex-shrink: 0;
      border-right: 1px solid #1e293b;
    }
    .hyd-brand-box {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px;
      border-bottom: 1px solid #1e293b;
      background: linear-gradient(180deg, #0f172a 0%, #020617 100%);
    }
    .hyd-brand-logo { width: 44px; height: 44px; flex-shrink: 0; }
    .hyd-brand-title { color: #ffffff; font-weight: 800; font-size: 13px; line-height: 1.3; }
    .hyd-brand-sub { color: #38bdf8; font-size: 10px; font-weight: 700; letter-spacing: 0.5px; margin-top: 2px; }
    .hyd-brand-cn { color: #94a3b8; font-size: 10px; margin-top: 1px; }
    .hyd-nav-section { padding: 18px 12px; }
    .hyd-nav-heading {
      font-size: 10px; font-weight: 700; text-transform: uppercase;
      letter-spacing: 1px; color: #64748b; padding: 0 10px 8px;
    }
    .hyd-nav-link {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 12px; border-radius: 10px; margin-bottom: 6px;
      border-left: 3px solid transparent; transition: background 0.15s;
    }
    .hyd-nav-link:hover { background: rgba(255, 255, 255, 0.07); color: #ffffff; }
    .hyd-nav-link.active {
      background: rgba(37, 99, 235, 0.22);
      border-left-color: #38bdf8;
      color: #ffffff;
    }
    .hyd-nav-icon {
      width: 30px; height: 30px; border-radius: 8px; background: #0f172a;
      display: flex; align-items: center; justify-content: center;
      font-size: 12px; font-weight: 800; color: #38bdf8; flex-shrink: 0;
    }
    .hyd-nav-link.active .hyd-nav-icon { background: #2563eb; color: #ffffff; }
    .hyd-nav-title { font-size: 12px; font-weight: 700; color: #e2e8f0; }
    .hyd-nav-link.active .hyd-nav-title { color: #ffffff; }
    .hyd-nav-desc { font-size: 10px; color: #94a3b8; }
    .hyd-sidebar-footer { padding: 16px; border-top: 1px solid #1e293b; font-size: 11px; }
    .hyd-weight-box {
      background: #0f172a; border: 1px solid #1e293b;
      border-radius: 10px; padding: 12px; margin-bottom: 10px;
    }
    .hyd-weight-row { display: flex; justify-content: space-between; margin-top: 5px; }
    .hyd-copyright { text-align: center; font-size: 10px; color: #64748b; }

    /* MAIN WORKSPACE & TOPBAR */
    .hyd-main-wrap { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    .hyd-topbar {
      background: #ffffff; border-bottom: 1px solid #e2e8f0;
      padding: 14px 24px; display: flex; flex-wrap: wrap;
      align-items: center; justify-content: space-between; gap: 12px;
      position: sticky; top: 0; z-index: 20;
    }
    .hyd-topbar-left { display: flex; align-items: center; gap: 12px; }
    .hyd-topbar-title { font-size: 17px; font-weight: 800; color: #0f172a; }
    .hyd-topbar-sub { font-size: 12px; color: #64748b; }
    .hyd-topbar-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .hyd-home-btn {
      background: #0f172a; color: #ffffff; padding: 7px 13px;
      border-radius: 9px; font-size: 12px; font-weight: 700; display: inline-block;
    }
    .hyd-home-btn:hover { background: #1d4ed8; }
    .hyd-role-pill {
      background: #f1f5f9; border: 1px solid #cbd5e1;
      border-radius: 9px; padding: 6px 12px; font-size: 12px; font-weight: 600;
    }
    .hyd-role-pill select { border: none; background: transparent; font-weight: 700; color: #0f172a; outline: none; }

    .hyd-container { max-width: 1280px; width: 100%; margin: 0 auto; padding: 24px; }
    .hyd-card {
      background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04); margin-bottom: 22px; overflow: hidden;
    }
    .hyd-card-pad { padding: 22px; }
    .hyd-card-header {
      background: #0f172a; color: #ffffff; padding: 14px 20px;
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px;
    }
    .hyd-card-header h2, .hyd-card-header h3 { font-size: 14px; font-weight: 800; }
    .hyd-card-header p { font-size: 11px; color: #94a3b8; margin-top: 2px; }

    /* BUTTONS & BADGES */
    .btn {
      display: inline-block; padding: 8px 14px; border-radius: 9px;
      font-size: 12px; font-weight: 700; cursor: pointer; border: none;
    }
    .btn-blue { background: #2563eb; color: #ffffff; }
    .btn-blue:hover { background: #1d4ed8; }
    .btn-emerald { background: #059669; color: #ffffff; }
    .btn-emerald:hover { background: #047857; }
    .btn-amber { background: #f59e0b; color: #0f172a; }
    .btn-purple { background: #7c3aed; color: #ffffff; }
    .btn-dark { background: #0f172a; color: #ffffff; }
    .btn-dark:hover { background: #334155; }
    .btn-outline { background: #ffffff; color: #334155; border: 1px solid #cbd5e1; }
    .btn-sm { padding: 5px 10px; font-size: 11px; border-radius: 7px; }

    .badge { padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; display: inline-block; }
    .badge-emerald { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
    .badge-blue { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; }
    .badge-amber { background: #fffbeb; color: #b45309; border: 1px solid #fde68a; }
    .badge-rose { background: #fff1f2; color: #be123c; border: 1px solid #fecdd3; }
    .badge-purple { background: #f5f3ff; color: #6d28d9; border: 1px solid #ddd6fe; }

    /* TABLES & FORMS */
    .table-wrap { overflow-x: auto; width: 100%; }
    table.hyd-table { width: 100%; border-collapse: collapse; font-size: 12px; text-align: left; }
    table.hyd-table th {
      background: #f8fafc; border-bottom: 1px solid #e2e8f0;
      padding: 11px 14px; font-size: 10.5px; font-weight: 800;
      text-transform: uppercase; color: #475569;
    }
    table.hyd-table td { padding: 11px 14px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    table.hyd-table tr:hover td { background: #f8fafc; }

    .form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 14px; }
    .form-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; margin-bottom: 14px; }
    .form-group { margin-bottom: 14px; }
    .form-label { display: block; font-size: 12px; font-weight: 700; color: #334155; margin-bottom: 5px; }
    .form-control {
      width: 100%; padding: 9px 12px; border: 1px solid #cbd5e1;
      border-radius: 9px; font-size: 12.5px; background: #ffffff; color: #0f172a;
    }
    .form-control:focus { outline: none; border-color: #2563eb; }

    @media (max-width: 1024px) {
      body { flex-direction: column; }
      .hyd-sidebar { width: 100%; }
      .form-grid-2, .form-grid-3 { grid-template-columns: 1fr; }
    }
    @media print {
      .no-print, .hyd-sidebar, .hyd-topbar { display: none !important; }
      body { display: block; background: #ffffff; }
    }
  `;
  document.head.appendChild(style);
}

// Mounts identical Left Navigation Panel & Top Header on every webpage
function mountCorporateChrome(activePage, pageSubtitle, onRoleChanged) {
  injectHYDStyles();

  const navItems = [
    { id: "index.html", num: "0", title: "HYD Home Page", sub: "公司簡介與系統入口總覽" },
    { id: "dashboard.html", num: "1", title: "1. KPI Dashboard", sub: "戰情儀表板與績效總覽" },
    { id: "intake.html", num: "2", title: "2. QA / Audit Intake", sub: "檢驗異常與現場稽核輸入" },
    { id: "docs-scar.html", num: "3", title: "3. Docs, RTV & SCAR", sub: "文件分享、退貨與矯正追蹤" },
    { id: "comms.html", num: "4", title: "4. Quality Comms", sub: "視訊會議與品質溝通紀錄" },
    { id: "print-scar-rtv.html", num: "5", title: "5. Print A4 Forms", sub: "列印正式 SCAR / RTV PDF" }
  ];

  const sidebarEl = document.getElementById("sidebarMount");
  if (sidebarEl) {
    sidebarEl.className = "hyd-sidebar no-print";
    sidebarEl.innerHTML = `
      <div>
        <a href="index.html" class="hyd-brand-box">
          <div class="hyd-brand-logo">${HYD_LOGO_SVG}</div>
          <div>
            <div class="hyd-brand-title">HYD Manufacturing Company</div>
            <div class="hyd-brand-sub">EST. 1984 · PRECISION & QUALITY</div>
            <div class="hyd-brand-cn">供應商品質管理數位平台</div>
          </div>
        </a>

        <nav class="hyd-nav-section">
          <div class="hyd-nav-heading">Corporate Portal 系統導覽</div>
          ${navItems.map(item => `
            <a href="${item.id}" class="hyd-nav-link ${item.id === activePage ? "active" : ""}">
              <div class="hyd-nav-icon">${item.num}</div>
              <div>
                <div class="hyd-nav-title">${item.title}</div>
                <div class="hyd-nav-desc">${item.sub}</div>
              </div>
            </a>
          `).join("")}
        </nav>
      </div>

      <div class="hyd-sidebar-footer">
        <div class="hyd-weight-box">
          <div style="font-size:10px; font-weight:800; color:#94a3b8; text-transform:uppercase;">KPI Weighting 權重 (ISO 9001)</div>
          <div class="hyd-weight-row"><span>IQC / Prod QC</span><strong style="color:#60a5fa;">40%</strong></div>
          <div class="hyd-weight-row"><span>Factory Audit</span><strong style="color:#34d399;">25%</strong></div>
          <div class="hyd-weight-row"><span>Cust. Complaints</span><strong style="color:#c084fc;">20%</strong></div>
          <div class="hyd-weight-row"><span>SCAR On-Time</span><strong style="color:#fbbf24;">15%</strong></div>
        </div>
        <div class="hyd-copyright">HYD Manufacturing Company © All Rights Reserved</div>
      </div>
    `;
  }

  const headerEl = document.getElementById("headerMount");
  if (headerEl) {
    const db = getDB();
    headerEl.className = "hyd-topbar no-print";
    headerEl.innerHTML = `
      <a href="index.html" class="hyd-topbar-left">
        <div style="width:38px; height:38px; flex-shrink:0;">${HYD_LOGO_SVG}</div>
        <div>
          <div class="hyd-topbar-title">HYD Manufacturing Company</div>
          <div class="hyd-topbar-sub">${pageSubtitle}</div>
        </div>
      </a>

      <div class="hyd-topbar-actions">
        ${activePage !== "index.html" ? `<a href="index.html" class="hyd-home-btn">← HYD Home</a>` : ""}
        <div class="hyd-role-pill">
          Role:
          <select id="globalRoleSelect">
            <option value="QM">Quality Manager 品質經理</option>
            <option value="IQC">IQC Receiving 進料檢驗</option>
            <option value="PROD">Production QC 產線品管</option>
            <option value="AUDIT">On-Site Audit 駐廠稽核</option>
            <option value="SQR">Supplier SQR (SUP-001)</option>
          </select>
        </div>
        <div id="headerExtraActions" style="display:flex; gap:8px;"></div>
      </div>
    `;

    const sel = document.getElementById("globalRoleSelect");
    sel.value = db.role || "QM";
    sel.addEventListener("change", () => {
      const latest = getDB();
      latest.role = sel.value;
      saveDB(latest);
      if (typeof onRoleChanged === "function") onRoleChanged();
    });
  }
}

// ==================== NATIVE SVG CHARTS (WORKS 100% OFFLINE WITHOUT CHART.JS) ====================
function renderSVGBarChart(containerId, metrics) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const W = 440, H = 220, padL = 36, padB = 30, padT = 18, padR = 16;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const count = metrics.length || 1;
  const slotW = plotW / count;
  const barW = Math.min(34, slotW * 0.55);

  let gridLines = "";
  [0, 25, 50, 75, 100].forEach(val => {
    const y = padT + plotH - (val / 100) * plotH;
    gridLines += `
      <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>
      <text x="${padL - 6}" y="${y + 3}" text-anchor="end" font-size="9" fill="#64748b">${val}</text>
    `;
  });

  // Target 85 line
  const targetY = padT + plotH - (85 / 100) * plotH;
  const targetLine = `<line x1="${padL}" y1="${targetY}" x2="${W - padR}" y2="${targetY}" stroke="#ef4444" stroke-width="1.2" stroke-dasharray="4 3"/>`;

  let bars = "";
  metrics.forEach((m, i) => {
    const x = padL + i * slotW + (slotW - barW) / 2;
    const h = (m.composite / 100) * plotH;
    const y = padT + plotH - h;
    const color = m.composite >= 90 ? "#10b981" : m.composite >= 80 ? "#2563eb" : m.composite >= 70 ? "#f59e0b" : "#e11d48";
    bars += `
      <rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="5" fill="${color}"/>
      <text x="${x + barW / 2}" y="${y - 5}" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">${m.composite}</text>
      <text x="${x + barW / 2}" y="${H - 10}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">${m.id}</text>
    `;
  });

  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="220">${gridLines}${targetLine}${bars}</svg>`;
}

function renderSVGLineChart(containerId, currentPassRate) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const vals = [91.2, 92.5, 91.8, 93.6, 94.1, Number(currentPassRate)];
  const W = 400, H = 220, padL = 38, padB = 30, padT = 20, padR = 20;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const minV = 75, maxV = 100;

  let grid = "";
  [75, 80, 85, 90, 95, 100].forEach(v => {
    const y = padT + plotH - ((v - minV) / (maxV - minV)) * plotH;
    grid += `
      <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>
      <text x="${padL - 6}" y="${y + 3}" text-anchor="end" font-size="9" fill="#64748b">${v}%</text>
    `;
  });

  const pts = vals.map((v, i) => {
    const clamped = Math.max(minV, Math.min(maxV, v));
    const x = padL + (i / (vals.length - 1)) * plotW;
    const y = padT + plotH - ((clamped - minV) / (maxV - minV)) * plotH;
    return { x, y, v, label: months[i] };
  });

  const polyPts = pts.map(p => `${p.x},${p.y}`).join(" ");
  const areaPts = `${pts[0].x},${padT + plotH} ${polyPts} ${pts[pts.length - 1].x},${padT + plotH}`;

  const nodes = pts.map(p => `
    <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.5"/>
    <text x="${p.x}" y="${p.y - 8}" text-anchor="middle" font-size="9" font-weight="800" fill="#1e3a8a">${p.v}%</text>
    <text x="${p.x}" y="${H - 10}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">${p.label}</text>
  `).join("");

  el.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" width="100%" height="220">
      ${grid}
      <polygon points="${areaPts}" fill="rgba(37, 99, 235, 0.12)"/>
      <polyline points="${polyPts}" fill="none" stroke="#2563eb" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${nodes}
    </svg>
  `;
}

function renderSVGDonutChart(containerId, events) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const catCounts = {};
  events.filter(e => e.category && e.category !== "None").forEach(e => {
    catCounts[e.category] = (catCounts[e.category] || 0) + Number(e.defect || 1);
  });
  const entries = Object.entries(catCounts);
  if (!entries.length) {
    el.innerHTML = `<div style="text-align:center; padding:60px 10px; color:#10b981; font-weight:800; font-size:13px;">Zero Defect Units Logged</div>`;
    return;
  }

  const total = entries.reduce((s, [, v]) => s + v, 0);
  const colors = ["#e11d48", "#f59e0b", "#2563eb", "#7c3aed", "#10b981"];
  const cx = 90, cy = 90, r = 56, circ = 2 * Math.PI * r;
  let offset = 0;

  const rings = entries.map(([label, val], idx) => {
    const pct = val / total;
    const dash = pct * circ;
    const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${colors[idx % colors.length]}" stroke-width="22" stroke-dasharray="${dash} ${circ - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})"/>`;
    offset += dash;
    return seg;
  }).join("");

  const legend = entries.map(([label, val], idx) => `
    <div style="display:flex; align-items:center; justify-content:space-between; font-size:11px; margin-bottom:6px;">
      <span style="display:flex; align-items:center; gap:6px; font-weight:600; color:#334155;">
        <span style="width:10px; height:10px; border-radius:3px; background:${colors[idx % colors.length]}; display:inline-block;"></span>
        ${label}
      </span>
      <strong style="color:#0f172a;">${val} pcs (${Math.round((val / total) * 100)}%)</strong>
    </div>
  `).join("");

  el.innerHTML = `
    <div style="display:flex; flex-direction:column; align-items:center;">
      <svg viewBox="0 0 180 180" width="165" height="165">
        ${rings}
        <text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="16" font-weight="900" fill="#0f172a">${total}</text>
        <text x="${cx}" y="${cy + 13}" text-anchor="middle" font-size="9" font-weight="700" fill="#64748b">NG PCS</text>
      </svg>
      <div style="width:100%; margin-top:6px;">${legend}</div>
    </div>
  `;
}