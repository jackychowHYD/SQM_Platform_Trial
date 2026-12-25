// sqm-core.js — HYD Manufacturing Company | Enterprise Quality Management Core
const SQM_DB_KEY = "hyd_mfg_eqms_v4";

// Crisp inline SVG matching the HYD Manufacturing Company hexagonal geometric mark
const HYD_LOGO_SVG = `
  <svg viewBox="0 0 64 64" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="hydGrad1" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#0ea5e9"/>
        <stop offset="50%" stop-color="#1d4ed8"/>
        <stop offset="100%" stop-color="#10b981"/>
      </linearGradient>
    </defs>
    <polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="#0f172a" stroke="url(#hydGrad1)" stroke-width="3.5"/>
    <path d="M18 21V43M18 32H28M28 21V32M36 21L32 32L28 21M32 32V44M41 21H46C49.5 21 51 24 51 32C51 40 49.5 43 46 43H41V21Z" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
`;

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
    { id: "AUD-301", date: "2026-11-18", supplier: "SUP-001", type: "Annual QMS", score: 92, major: 0, minor: 2, notes: "ISO