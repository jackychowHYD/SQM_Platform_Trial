// sqm-core.js — Shared Data Engine & Cross-Page Synchronization for SQM Nexus Pro
const SQM_DB_KEY = "sqm_nexus_multipage_v2";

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
    { id: "EVT-1001", date: "2026-12-10", source: "IQC", supplier: "SUP-001", part: "PRT-108", lot: 500, defect: 0, category: "None", result: "Pass", notes: "Lot #20261210-A; Full dimension check OK" },
    { id: "EVT-1002", date: "2026-12-12", source: "Production QC", supplier: "SUP-002", part: "PCB-402", lot: 300, defect: 14, category: "Function", result: "Fail", notes: "Cold solder joint on J4 connector" },
    { id: "EVT-1003", date: "2026-12-15", source: "IQC", supplier: "SUP-003", part: "HSG-210", lot: 1000, defect: 48, category: "Dimensional", result: "Fail", notes: "Warpage > 0.35mm on mounting boss" },
    { id: "EVT-1004", date: "2026-12-18", source: "Customer Complaint", supplier: "SUP-003", part: "HSG-210", lot: 200, defect: 9, category: "Cosmetic", result: "Fail", notes: "Field RMA sink marks reported by EU client" },
    { id: "EVT-1005", date: "2026-12-20", source: "IQC", supplier: "SUP-004", part: "SNS-901", lot: 400, defect: 0, category: "None", result: "Pass", notes: "Batch #OPT-882; CoA verified" },
    { id: "EVT-1006", date: "2026-12-22", source: "IQC", supplier: "SUP-005", part: "BOX-019", lot: 2000, defect: 12, category: "Packaging", result: "Fail", notes: "Barcode smudging on outer carton labels" }
  ],
  audits: [
    { id: "AUD-301", date: "2026-11-18", supplier: "SUP-001", type: "Annual QMS", score: 92, major: 0, minor: 2, notes: "ISO 9001:2015 compliant; strong SPC controls" },
    { id: "AUD-302", date: "2026-11-25", supplier: "SUP-002", type: "Process Audit", score: 86, major: 0, minor: 4, notes: "AOI calibration log updated" },
    { id: "AUD-303", date: "2026-12-04", supplier: "SUP-003", type: "Process Audit", score: 74, major: 2, minor: 5, notes: "Mold temperature controller drift; follow-up required" },
    { id: "AUD-304", date: "2026-12-09", supplier: "SUP-004", type: "Annual QMS", score: 95, major: 0, minor: 1, notes: "Benchmark cleanroom traceability" },
    { id: "AUD-305", date: "2026-12-14", supplier: "SUP-005", type: "New Vendor", score: 81, major: 1, minor: 3, notes: "Ink adhesion test added to IQC" }
  ],
  scars: [
    { id: "SCAR-001", linked: "EVT-1002 / RTV-201", supplier: "SUP-002", issueDate: "2026-12-12", dueDate: "2026-12-19", response: "D4: Reflow profile zone 4 temp low by 8°C. D5: Updated profile & added 100% AOI check.", status: "Closed-OnTime" },
    { id: "SCAR-002", linked: "EVT-1003 / RTV-202", supplier: "SUP-003", issueDate: "2026-12-15", dueDate: "2026-12-22", response: "D3 Containment completed (1,200 pcs sorted). D4 5-Why on cooling channel blockage under review.", status: "Overdue" },
    { id: "SCAR-003", linked: "EVT-1006 / RTV-203", supplier: "SUP-005", issueDate: "2026-12-22", dueDate: "2026-12-29", response: "Awaiting supplier D4 root cause & printhead replacement verification.", status: "Open" }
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
    { id: "DOC-04", code: "SOP-QA-SQM-001", title: "Supplier Quality Manual & 8D Guidelines", rev: "Rev 3.1", supplier: "ALL", updated: "2026-12-20" }
  ],
  comms: [
    { date: "2026-12-16 14:30", supplier: "SUP-003", channel: "Video Conference (Teams)", topic: "SCAR-002 D3 Containment & Warpage Review", summary: "Vendor agreed to 100% flatness gauge sorting before shipment; updated PFMEA and cooling maintenance log due Friday." },
    { date: "2026-12-19 10:15", supplier: "SUP-002", channel: "Phone Call", topic: "SCAR-001 Verification & Closure", summary: "Verified 3 consecutive lots of PCB-402 with zero solder defects. Approved SCAR-001 closure." },
    { date: "2026-12-23 16:00", supplier: "SUP-005", channel: "On-Site Review", topic: "RTV-203 Barcode Print Quality", summary: "Audited thermal transfer ribbon tension; supplier switching to resin ribbon for BOX-019." }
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
  if (confirm("Reset all demo records, SCARs, audits, and logs back to factory defaults?")) {
    localStorage.setItem(SQM_DB_KEY, JSON.stringify(DEFAULT_SQM_DB));
    window.location.reload();
  }
}

function todayStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split("T")[0];
}

// Compute weighted composite score (40% Inspection, 25% Audit, 20% Complaint, 15% SCAR On-Time)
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
      const open = supScars.filter(s => s.status === "Open").length;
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

// Render unified Role Selector in page headers
function mountRoleSwitcher(onRoleChanged) {
  const slot = document.getElementById("headerRoleSlot");
  if (!slot) return;
  const db = getDB();
  slot.innerHTML = `
    <div class="bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs flex items-center gap-1.5">
      <span class="text-slate-500 font-semibold">Role 視角:</span>
      <select id="globalRoleSelect" class="bg-transparent font-bold text-slate-900 focus:outline-none cursor-pointer">
        <option value="QM">Quality Manager 品質經理</option>
        <option value="IQC">IQC Receiving 進料檢驗</option>
        <option value="PROD">Production QC 產線品管</option>
        <option value="AUDIT">On-Site Audit 駐廠稽核</option>
        <option value="SQR">Supplier SQR (SUP-001)</option>
      </select>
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