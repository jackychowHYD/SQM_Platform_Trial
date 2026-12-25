// sqm-core.js — HYD Manufacturing Company | SQM Nexus Pro Core Engine
const SQM_DB_KEY = "hyd_sqm_nexus_pro_v3";

const DEFAULT_SQM_DB = {
  role: "QM",
  weights: { inspection: 0.40, audit: 0.25, complaint: 0.20, scar: 0.15 },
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
    { id: "DOC-04", code: "SOP-QA-SQM-001", title: "HYD Supplier Quality Manual & 8D Guidelines", rev: "Rev 3.2", supplier: "ALL", updated: "2026-12-20" }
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

    let grade = "D", badgeClass = "bg-rose-50 text-rose-700 border-rose-200";
    if (composite >= 90) { grade = "A"; badgeClass = "bg-emerald-50 text-emerald-700 border-emerald-200"; }
    else if (composite >= 80) { grade = "B"; badgeClass = "bg-blue-50 text-blue-700 border-blue-200"; }
    else if (composite >= 70) { grade = "C"; badgeClass = "bg-amber-50 text-amber-700 border-amber-200"; }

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

// Render unified Sidebar + Header with "HYD Manufacturing Company" branding
function mountCorporateChrome(activePage, pageSubtitle, onRoleChanged) {
  const navItems = [
    { id: "index.html", num: "01", title: "KPI Dashboard", sub: "戰情儀表板與績效總覽", color: "text-blue-400", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M3 13h4v8H3v-8zm7-6h4v14h-4V7zm7-4h4v18h-4V3z"/>` },
    { id: "intake.html", num: "02", title: "QA / Audit Intake", sub: "檢驗異常與現場稽核輸入", color: "text-emerald-400", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>` },
    { id: "docs-scar.html", num: "03", title: "Docs, RTV & SCAR", sub: "文件分享、退貨與矯正追蹤", color: "text-amber-400", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>` },
    { id: "comms.html", num: "04", title: "Quality Comms", sub: "視訊會議與品質溝通紀錄", color: "text-purple-400", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>` },
    { id: "print-scar-rtv.html", num: "05", title: "Print A4 Forms", sub: "列印正式 SCAR / RTV PDF", color: "text-rose-400", icon: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/>` }
  ];

  const sidebarEl = document.getElementById("sidebarMount");
  if (sidebarEl) {
    sidebarEl.innerHTML = `
      <div class="p-5 border-b border-slate-800/90 bg-gradient-to-b from-slate-900 to-slate-950">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-cyan-500 p-[1px] shadow-lg shadow-blue-950/60 shrink-0">
            <div class="w-full h-full bg-slate-950 rounded-[11px] flex flex-col items-center justify-center">
              <span class="text-white font-black text-xs tracking-wider leading-none">HYD</span>
              <span class="text-[8px] font-bold text-cyan-400 tracking-widest mt-0.5">MFG</span>
            </div>
          </div>
          <div class="min-w-0">
            <div class="text-white font-extrabold text-xs tracking-tight truncate">HYD Manufacturing</div>
            <div class="text-[10px] font-semibold text-blue-400 tracking-wide">SQM NEXUS PRO</div>
            <div class="text-[10px] text-slate-400 truncate">供應商品質管理數位平台</div>
          </div>
        </div>
      </div>

      <nav class="py-5 px-3 space-y-1.5 text-xs">
        <div class="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">Enterprise Modules 系統模組</div>
        ${navItems.map(item => {
          const isActive = item.id === activePage;
          return `
            <a href="${item.id}" class="group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
              isActive
                ? "bg-gradient-to-r from-blue-600/25 to-indigo-600/10 text-white border border-blue-500/30 shadow-sm"
                : "text-slate-400 hover:bg-slate-900/80 hover:text-white border border-transparent"
            }">
              <div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                isActive ? "bg-blue-600 text-white shadow-md shadow-blue-900/50" : "bg-slate-900 text-slate-400 group-hover:text-white"
              }">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">${item.icon}</svg>
              </div>
              <div class="min-w-0 flex-1">
                <div class="font-bold text-xs truncate ${isActive ? "text-white" : "text-slate-200"}">${item.title}</div>
                <div class="text-[10px] text-slate-400 truncate">${item.sub}</div>
              </div>
            </a>
          `;
        }).join("")}
      </nav>

      <div class="mt-auto p-4 border-t border-slate-800/80 text-[11px] space-y-3">
        <div class="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800">
          <div class="flex items-center justify-between mb-2">
            <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">KPI Weighting 權重</span>
            <span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold">ISO 9001</span>
          </div>
          <div class="space-y-1 text-[11px]">
            <div class="flex justify-between"><span>IQC / Prod QC</span><strong class="text-blue-400">40%</strong></div>
            <div class="flex justify-between"><span>Factory Audit</span><strong class="text-emerald-400">25%</strong></div>
            <div class="flex justify-between"><span>Cust. Complaints</span><strong class="text-purple-400">20%</strong></div>
            <div class="flex justify-between"><span>SCAR On-Time</span><strong class="text-amber-400">15%</strong></div>
          </div>
        </div>
        <div class="text-center text-[10px] text-slate-500">
          HYD Manufacturing Company © All Rights Reserved
        </div>
      </div>
    `;
  }

  const headerEl = document.getElementById("headerMount");
  if (headerEl) {
    const db = getDB();
    headerEl.innerHTML = `
      <div class="bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-6 py-3.5 sticky top-0 z-20 shadow-xs">
        <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3.5">
            <div class="hidden sm:flex w-10 h-10 rounded-xl bg-gradient-to-br from-slate-900 to-blue-950 text-white items-center justify-center font-black text-xs tracking-wider shadow-sm border border-slate-700">
              HYD
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="text-base sm:text-lg font-extrabold tracking-tight text-slate-900">HYD Manufacturing Company</span>
                <span class="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  Quality Governance Portal
                </span>
              </div>
              <p class="text-xs text-slate-500 font-medium">${pageSubtitle}</p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <div class="bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 text-xs flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span class="text-slate-500 font-semibold">Role:</span>
              <select id="globalRoleSelect" class="bg-transparent font-bold text-slate-900 focus:outline-none cursor-pointer">
                <option value="QM">Quality Manager 品質經理</option>
                <option value="IQC">IQC Receiving 進料檢驗</option>
                <option value="PROD">Production QC 產線品管</option>
                <option value="AUDIT">On-Site Audit 駐廠稽核</option>
                <option value="SQR">Supplier SQR (SUP-001)</option>
              </select>
            </div>
            <div id="headerExtraActions" class="flex items-center gap-2"></div>
          </div>
        </div>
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