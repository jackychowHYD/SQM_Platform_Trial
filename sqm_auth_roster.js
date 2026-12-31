(function () {
  const SESSION_KEY = "HYD_SQM_SESSION";
  const ROSTER_CACHE_KEY = "HYD_SQM_ROSTER_V5";
  const SUPPLIER_CACHE_KEY = "HYD_SQM_SUPPLIERS_V1";

  const DEFAULT_PASSWORDS = {
    "QM-001": "HYD-QM-2026",
    "PER-001": "HYD-AUD-2026",
    "PER-002": "HYD-AUD-2026",
    "PER-003": "HYD-PSI-2026",
    "PER-004": "HYD-IQC-2026",
    "PER-005": "HYD-IQC-2026",
    "PER-006": "HYD-IQC-2026",
    "PER-007": "HYD-IQC-2026",
    "PER-008": "HYD-PSI-2026",
    "SUP-001": "HYD-SUP-001",
    "SUP-002": "HYD-SUP-002",
    "SUP-003": "HYD-SUP-003",
    "SUP-004": "HYD-SUP-004",
    "SUP-005": "HYD-SUP-005"
  };

  const SEED_USERS = [
    { staffId: "QM-001", nameEn: "Jacky Chow", nameZh: "鄒先生", role: "Quality_Manager", region: "HK / SZ / CN", status: "Active", loginRole: "QM", password: DEFAULT_PASSWORDS["QM-001"] },
    { staffId: "PER-001", nameEn: "Stephen Chow", nameZh: "周大明", role: "Lead_Auditor", region: "HK / SZ / CN", status: "Active", loginRole: "Auditor", password: DEFAULT_PASSWORDS["PER-001"] },
    { staffId: "PER-002", nameEn: "Simon Cheung", nameZh: "張志明", role: "Auditor", region: "SZ / CN", status: "Active", loginRole: "Auditor", password: DEFAULT_PASSWORDS["PER-002"] },
    { staffId: "PER-003", nameEn: "Tom Li", nameZh: "李强", role: "On-site_Inspector", region: "SZ / CN", status: "Active", loginRole: "Auditor", password: DEFAULT_PASSWORDS["PER-003"] },
    { staffId: "PER-004", nameEn: "May Chan", nameZh: "陳美儀", role: "IQC_Leader", region: "HK / SZ", status: "Active", loginRole: "Inspector", password: DEFAULT_PASSWORDS["PER-004"] },
    { staffId: "PER-005", nameEn: "Amy Ho", nameZh: "何小珍", role: "IQC_Inspector", region: "HK / SZ", status: "Active", loginRole: "Inspector", password: DEFAULT_PASSWORDS["PER-005"] },
    { staffId: "PER-006", nameEn: "John Cheng", nameZh: "鄭田", role: "IQC_Inspector", region: "SZ / CN", status: "Active", loginRole: "Inspector", password: DEFAULT_PASSWORDS["PER-006"] },
    { staffId: "PER-007", nameEn: "Kelvin Wong", nameZh: "黃家豪", role: "IQC_Inspector", region: "HK / SZ", status: "Active", loginRole: "Inspector", password: DEFAULT_PASSWORDS["PER-007"] },
    { staffId: "PER-008", nameEn: "Paul Leung", nameZh: "梁志偉", role: "On-site_Inspector", region: "HK / SZ / CN", status: "Active", loginRole: "Auditor", password: DEFAULT_PASSWORDS["PER-008"] }
  ];

  const SEED_SUPPLIERS = [
  {
    "supplierId": "SUP-001",
    "companyEn": "Dongguan Precision Metal Ltd. (Metal Parts)",
    "companyZh": "東莞精密五金有限公司（五金件）",
    "contactName": "Mr. Chen",
    "region": "Dongguan / CN",
    "status": "Active",
    "targetUrl": "supplier_portal.html",
    "password": "HYD-SUP-001"
  },
  {
    "supplierId": "SUP-002",
    "companyEn": "Shenzhen Apex Electronics Co. (Electronics Components)",
    "companyZh": "深圳頂峰電子有限公司（電子元器件）",
    "contactName": "Ms. Lin",
    "region": "Shenzhen / CN",
    "status": "Active",
    "targetUrl": "supplier_portal.html",
    "password": "HYD-SUP-002"
  },
  {
    "supplierId": "SUP-003",
    "companyEn": "Huizhou Wing Tat PCB Co. (Single/Double Sided PCB)",
    "companyZh": "惠州永達線路板有限公司（單/雙面PCB）",
    "contactName": "Mr. Wong",
    "region": "Huizhou / CN",
    "status": "Active",
    "targetUrl": "supplier_portal.html",
    "password": "HYD-SUP-003"
  },
  {
    "supplierId": "SUP-004",
    "companyEn": "Zhongshan Huali Magnetics Ltd. (Electro-Mechanics: Transformer, Coil, Inductor)",
    "companyZh": "中山華力磁電有限公司（機電元件：變壓器/線圈/電感）",
    "contactName": "Mr. Liu",
    "region": "Zhongshan / CN",
    "status": "Active",
    "targetUrl": "supplier_portal.html",
    "password": "HYD-SUP-004"
  },
  {
    "supplierId": "SUP-005",
    "companyEn": "Shenzhen Everpack Printing & Blister Ltd. (Packaging: Display & Blister Box)",
    "companyZh": "深圳永佳彩印吸塑包裝有限公司（包裝材料：展示盒/吸塑盒）",
    "contactName": "Ms. Zhou",
    "region": "Shenzhen / CN",
    "status": "Active",
    "targetUrl": "supplier_portal.html",
    "password": "HYD-SUP-005"
  }
];

  let roster = [];
  let suppliers = [];
  let lastSource = "seed";
  let lastSupplierSource = "seed";
  let editingOriginalId = null;
  let editingSupplierOriginalId = null;

  function logAuthEvent(eventType, user = null, extra = {}) {
    if (window.HYD_SQM_SESSION && typeof window.HYD_SQM_SESSION.recordEvent === "function") {
      window.HYD_SQM_SESSION.recordEvent(eventType, user, extra);
    }
  }

  function pick(obj, keys, fallback = "") {
    if (!obj || typeof obj !== "object") return fallback;
    for (const k of keys) {
      if (obj[k] !== undefined && obj[k] !== null && String(obj[k]).trim() !== "") {
        return obj[k];
      }
    }
    return fallback;
  }

  function normalizeStatus(raw) {
    const s = String(raw ?? "").trim().toLowerCase();
    if (["active", "enable", "enabled", "open", "1", "true", "yes"].includes(s)) return "Active";
    if (["disable", "disabled", "inactive", "off", "0", "false", "no"].includes(s)) return "Inactive";
    return "Active";
  }

  function normalizeUser(u = {}) {
    const staffId = String(pick(u, ["staffId", "staff_id", "Staff_ID", "id", "ID", "code"], "")).trim();
    const nameEn = String(pick(u, ["nameEn", "name_en", "Name_EN", "englishName", "name"], "")).trim();
    const nameZh = String(pick(u, ["nameZh", "name_zh", "Name_ZH", "chineseName"], "")).trim();
    const rawDisplay = String(pick(u, ["displayName", "Full_Display_Name", "full_name"], "")).trim();
    const displayName = rawDisplay || `${nameEn} ${nameZh}`.trim() || staffId;
    const role = String(pick(u, ["role", "Role", "position", "title"], "IQC_Inspector")).trim();
    const region = String(pick(u, ["region", "Region", "area", "location"], "HK / SZ")).trim();
    const status = normalizeStatus(pick(u, ["status", "Status", "state", "active"], "Active"));
    const loginRole = String(pick(u, ["loginRole", "login_role", "Login_Role", "access_role"], "Inspector")).trim();
    const password = String(pick(u, ["password", "passcode", "pin"], DEFAULT_PASSWORDS[staffId] || "HYD-2026")).trim();

    return { userType: "staff", staffId, nameEn: nameEn || displayName, nameZh, displayName, role, region, status, loginRole, password };
  }

  function normalizeSupplier(s = {}) {
    const supplierId = String(pick(s, ["supplierId", "supplier_id", "Supplier_ID", "vendorId", "vendor_id", "id", "code"], "")).trim().toUpperCase();
    const companyEn = String(pick(s, ["companyEn", "company_en", "Company_EN", "supplierName", "supplier_name", "nameEn", "name"], "")).trim();
    const companyZh = String(pick(s, ["companyZh", "company_zh", "Company_ZH", "nameZh"], "")).trim();
    const contactName = String(pick(s, ["contactName", "contact_name", "Contact", "pic"], "")).trim();
    const region = String(pick(s, ["region", "Region", "city", "location"], "SZ / CN")).trim();
    const status = normalizeStatus(pick(s, ["status", "Status", "state", "active"], "Active"));
    const targetUrl = String(pick(s, ["targetUrl", "target_url", "panel", "url"], "supplier_portal.html")).trim();
    const displayName = `${companyEn}${companyZh ? " " + companyZh : ""}`.trim() || supplierId;
    const password = String(pick(s, ["password", "passcode", "pin"], DEFAULT_PASSWORDS[supplierId] || "HYD-SUP-2026")).trim();

    return {
      userType: "supplier",
      staffId: supplierId,
      supplierId,
      companyEn: companyEn || displayName,
      companyZh,
      displayName,
      contactName,
      role: "Supplier_Partner",
      region,
      status,
      loginRole: "Supplier",
      targetUrl,
      password
    };
  }

  function extractArray(payload, keys) {
    if (Array.isArray(payload)) return payload;
    if (!payload || typeof payload !== "object") return null;
    for (const key of keys) {
      if (Array.isArray(payload[key])) return payload[key];
    }
    return null;
  }

  function isValidUser(u) {
    return Boolean(u && u.staffId && (u.nameEn || u.displayName));
  }

  function isValidSupplier(s) {
    return Boolean(s && s.supplierId && (s.companyEn || s.displayName));
  }

  function targetPanel(user) {
    if (!user) return null;
    if (user.userType === "supplier" || user.loginRole === "Supplier") {
      return user.targetUrl || "supplier_portal.html";
    }
    if (user.loginRole === "QM") return null;
    if (user.loginRole === "Auditor" || ["Lead_Auditor", "Auditor", "On-site_Inspector"].includes(user.role)) {
      return "onsite_audit_input_panel.html";
    }
    if (user.role === "QC_Officer") return "prodqc_rma_input_panel.html";
    return "iqc_input_panel.html";
  }

  function resetOnStartup(resetCache = true) {
    sessionStorage.removeItem(SESSION_KEY);
    if (resetCache) {
      localStorage.removeItem(ROSTER_CACHE_KEY);
      localStorage.removeItem(SUPPLIER_CACHE_KEY);
    }
  }

  async function loadRoster() {
    try {
      const res = await fetch("personnel_roster.json", { cache: "no-store" });
      if (res.ok) {
        const data = JSON.parse(await res.text());
        const list = extractArray(data, ["users", "roster", "personnel", "staff", "records", "data", "items"]);
        if (list) {
          const cleaned = list.map(normalizeUser).filter(isValidUser);
          if (cleaned.length) {
            roster = cleaned;
            lastSource = "personnel_roster.json";
          }
        }
        const supList = extractArray(data, ["suppliers", "vendors", "supplier_roster"]);
        if (supList) {
          const cleanedSup = supList.map(normalizeSupplier).filter(isValidSupplier);
          if (cleanedSup.length) {
            suppliers = cleanedSup;
            lastSupplierSource = "personnel_roster.json";
          }
        }
      }
    } catch (_) {}

    if (!roster.length) {
      roster = SEED_USERS.map(normalizeUser);
      lastSource = "seed";
    }

    if (!suppliers.length) {
      try {
        const sres = await fetch("supplier_roster.json", { cache: "no-store" });
        if (sres.ok) {
          const sdata = JSON.parse(await sres.text());
          const slist = extractArray(sdata, ["suppliers", "vendors", "records", "data", "items"]);
          if (slist) {
            const cleanedSup = slist.map(normalizeSupplier).filter(isValidSupplier);
            if (cleanedSup.length) {
              suppliers = cleanedSup;
              lastSupplierSource = "supplier_roster.json";
            }
          }
        }
      } catch (_) {}
    }

    if (!suppliers.length) {
      suppliers = SEED_SUPPLIERS.map(normalizeSupplier);
      lastSupplierSource = "seed";
    }
  }

  function saveRosterCache() {
    localStorage.setItem(ROSTER_CACHE_KEY, JSON.stringify(roster));
    localStorage.setItem(SUPPLIER_CACHE_KEY, JSON.stringify(suppliers));
  }

  function populateSelect(selectEl) {
    if (!selectEl) return;
    const active = roster.filter(u => normalizeStatus(u.status) === "Active");
    const pool = active.length ? active : roster;
    selectEl.innerHTML = pool.map(u => {
      const label = u.displayName || `${u.nameEn} ${u.nameZh}`.trim();
      return `<option value="${u.staffId}">${u.staffId} — ${label} (${u.role})</option>`;
    }).join("");
  }

  function populateSupplierSelect(selectEl) {
    if (!selectEl) return;
    const active = suppliers.filter(s => normalizeStatus(s.status) === "Active");
    const pool = active.length ? active : suppliers;
    selectEl.innerHTML = pool.map(s => {
      return `<option value="${s.supplierId}">${s.supplierId} — ${s.displayName}</option>`;
    }).join("");
  }

  function applyPanelGates(user) {
    const isQM = user?.loginRole === "QM";
    const isSupplier = user?.userType === "supplier" || user?.loginRole === "Supplier";
    const canAudit = isQM || (!isSupplier && (user?.loginRole === "Auditor" || ["Lead_Auditor", "Auditor", "On-site_Inspector"].includes(user?.role)));
    const canIqc = isQM || (!isSupplier && (user?.loginRole === "Inspector" || ["IQC_Leader", "IQC_Inspector"].includes(user?.role)));
    const canProd = isQM || (!isSupplier && user?.role === "QC_Officer");
    const canSupplierPortal = isQM || isSupplier;

    document.querySelectorAll("[data-sqm-panel]").forEach(el => {
      const panel = el.getAttribute("data-sqm-panel");
      const allowed =
        (panel === "iqc" && canIqc) ||
        (panel === "audit" && canAudit) ||
        (panel === "prod" && canProd) ||
        (panel === "supplier" && canSupplierPortal) ||
        (panel === "userlog" && isQM);
      el.style.opacity = allowed ? "1" : "0.45";
      el.style.pointerEvents = allowed ? "auto" : "none";
      el.setAttribute("aria-disabled", String(!allowed));
    });

    document.querySelectorAll("[data-qm-only]").forEach(el => {
      el.style.display = isQM ? "" : "none";
    });
  }

  function renderRosterTable(tbody) {
    if (!tbody) return;
    tbody.innerHTML = roster.map((u, i) => {
      const st = normalizeStatus(u.status);
      return `
        <tr>
          <td>${u.staffId}</td>
          <td>${u.displayName}</td>
          <td>${u.role}</td>
          <td>${u.region}</td>
          <td>${st}</td>
          <td>${u.loginRole}</td>
          <td>
            <button type="button" data-edit-idx="${i}">Edit</button>
            <button type="button" data-del-idx="${i}">Delete</button>
          </td>
        </tr>
      `;
    }).join("");
  }

  function renderSupplierTable(tbody) {
    if (!tbody) return;
    tbody.innerHTML = suppliers.map((s, i) => {
      const st = normalizeStatus(s.status);
      return `
        <tr>
          <td>${s.supplierId}</td>
          <td>${s.displayName}</td>
          <td>${s.contactName || "-"}</td>
          <td>${s.region}</td>
          <td>${st}</td>
          <td>${s.targetUrl}</td>
          <td>
            <button type="button" data-sup-edit-idx="${i}">Edit</button>
            <button type="button" data-sup-del-idx="${i}">Delete</button>
          </td>
        </tr>
      `;
    }).join("");
  }

  window.HYD_SQM_AUTH = {
    debug() {
      return {
        staffSource: lastSource,
        staffCount: roster.length,
        supplierSource: lastSupplierSource,
        supplierCount: suppliers.length,
        roster,
        suppliers
      };
    },
    resetSession() {
      resetOnStartup(true);
    },
    async init(opts = {}) {
      if (opts.resetOnStart !== false) {
        resetOnStartup(opts.clearRosterCache !== false);
      }
      await loadRoster();

      const selectEl = document.getElementById(opts.selectId || "sqmLoginSelect");
      const passEl = document.getElementById(opts.passwordId || "sqmPasswordInput");
      const errorEl = document.getElementById(opts.errorId || "sqmLoginError");
      const loginBtn = document.getElementById(opts.loginBtnId || "sqmLoginBtn");
      const logoutBtn = document.getElementById(opts.logoutBtnId || "sqmLogoutBtn");

      const supSelectEl = document.getElementById(opts.supplierSelectId || "supLoginSelect");
      const supCodeEl = document.getElementById(opts.supplierCodeId || "supCodeInput");
      const supPassEl = document.getElementById(opts.supplierPasswordId || "supPasswordInput");
      const supErrorEl = document.getElementById(opts.supplierErrorId || "supLoginError");
      const supLoginBtn = document.getElementById(opts.supplierLoginBtnId || "supLoginBtn");
      const supResetBtn = document.getElementById(opts.supplierResetBtnId || "supResetBtn");

      const sessionBadge = document.getElementById(opts.sessionBadgeId || "sqmSessionBadge");
      const formEl = document.getElementById(opts.formId || "qmStaffForm");
      const tbodyEl = document.getElementById(opts.tbodyId || "qmRosterBody");
      const supFormEl = document.getElementById(opts.supplierFormId || "qmSupplierForm");
      const supTbodyEl = document.getElementById(opts.supplierTbodyId || "qmSupplierBody");
      const exportBtn = document.getElementById(opts.exportBtnId || "qmExportBtn");
      const exportSupBtn = document.getElementById(opts.exportSupplierBtnId || "qmExportSupplierBtn");

      populateSelect(selectEl);
      populateSupplierSelect(supSelectEl);
      renderRosterTable(tbodyEl);
      renderSupplierTable(supTbodyEl);

      let existingSession = null;
      try {
        const raw = sessionStorage.getItem(SESSION_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        if (parsed && (parsed.staffId || parsed.supplierId)) {
          existingSession = parsed;
        }
      } catch (_) {}

      if (existingSession) {
        const isSup = existingSession.userType === "supplier" || existingSession.loginRole === "Supplier";
        const idLabel = existingSession.supplierId || existingSession.staffId;
        const roleLabel = isSup ? "Supplier" : existingSession.loginRole;
        if (sessionBadge) {
          sessionBadge.textContent = `${idLabel} · ${existingSession.displayName} [${roleLabel}]`;
        }
        if (isSup && supSelectEl && existingSession.supplierId) {
          supSelectEl.value = existingSession.supplierId;
        } else if (!isSup && selectEl && existingSession.staffId) {
          selectEl.value = existingSession.staffId;
        }
        applyPanelGates(existingSession);
      } else {
        applyPanelGates(null);
        if (sessionBadge) sessionBadge.textContent = "Signed Out (Password Required)";
      }

      const triggerStaffLogin = () => {
        const user = roster.find(u => u.staffId === selectEl?.value);
        const entered = String(passEl?.value || "").trim();
        if (!user) return;
        if (normalizeStatus(user.status) !== "Active") {
          logAuthEvent("LOGIN_FAILED", user, { reason: "inactive_staff_account" });
          if (errorEl) errorEl.textContent = "Account is Inactive. Contact Quality Manager.";
          return;
        }
        if (!entered || entered !== user.password) {
          logAuthEvent("LOGIN_FAILED", user, { reason: "invalid_staff_password" });
          if (errorEl) errorEl.textContent = "Invalid password. Please re-enter your staff password.";
          passEl?.focus();
          return;
        }
        if (errorEl) errorEl.textContent = "";
        if (supErrorEl) supErrorEl.textContent = "";
        const safeUser = { ...user };
        delete safeUser.password;
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ...safeUser, loggedInAt: new Date().toISOString() }));
        logAuthEvent("LOGIN_SUCCESS", safeUser, { reason: "staff_login" });
        if (sessionBadge) sessionBadge.textContent = `${safeUser.staffId} · ${safeUser.displayName} [${safeUser.loginRole}]`;
        applyPanelGates(safeUser);

        const dest = targetPanel(safeUser);
        if (dest && opts.directRedirect !== false) {
          window.location.href = dest;
        }
      };

      const triggerSupplierLogin = () => {
        const typedId = String(supCodeEl?.value || "").trim().toUpperCase();
        const chosenId = typedId || String(supSelectEl?.value || "").trim().toUpperCase();
        const supplier = suppliers.find(s => s.supplierId === chosenId);
        const entered = String(supPassEl?.value || "").trim();

        if (!supplier) {
          logAuthEvent("LOGIN_FAILED", null, { userType: "supplier", userId: chosenId || "UNKNOWN", role: "Supplier", reason: "supplier_code_not_found" });
          if (supErrorEl) supErrorEl.textContent = "Supplier Code not found. Select a vendor or enter a valid Supplier ID (e.g. SUP-001).";
          (supCodeEl || supSelectEl)?.focus();
          return;
        }
        if (normalizeStatus(supplier.status) !== "Active") {
          logAuthEvent("LOGIN_FAILED", supplier, { reason: "inactive_supplier_account" });
          if (supErrorEl) supErrorEl.textContent = "Supplier portal access is Inactive. Contact HYD SQE / Quality Manager.";
          return;
        }
        if (!entered || entered !== supplier.password) {
          logAuthEvent("LOGIN_FAILED", supplier, { reason: "invalid_supplier_password" });
          if (supErrorEl) supErrorEl.textContent = "Invalid supplier password. Please re-enter your vendor passcode.";
          supPassEl?.focus();
          return;
        }
        if (supErrorEl) supErrorEl.textContent = "";
        if (errorEl) errorEl.textContent = "";
        const safeSup = { ...supplier };
        delete safeSup.password;
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ...safeSup, loggedInAt: new Date().toISOString() }));
        logAuthEvent("LOGIN_SUCCESS", safeSup, { reason: "supplier_login" });
        if (sessionBadge) sessionBadge.textContent = `${safeSup.supplierId} · ${safeSup.displayName} [Supplier]`;
        applyPanelGates(safeSup);

        const dest = targetPanel(safeSup);
        if (dest && opts.directRedirect !== false) {
          window.location.href = dest;
        }
      };

      loginBtn?.addEventListener("click", triggerStaffLogin);
      passEl?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          triggerStaffLogin();
        }
      });

      supLoginBtn?.addEventListener("click", triggerSupplierLogin);
      supPassEl?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          triggerSupplierLogin();
        }
      });
      supSelectEl?.addEventListener("change", () => {
        if (supCodeEl && supSelectEl.value) {
          supCodeEl.value = supSelectEl.value;
        }
      });

      const resetAll = () => {
        try {
          const prev = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
          if (prev && prev.staffId) logAuthEvent("LOGOUT", prev, { reason: "index_reset_or_logout" });
        } catch (_) {}
        sessionStorage.removeItem(SESSION_KEY);
        if (passEl) passEl.value = "";
        if (supPassEl) supPassEl.value = "";
        if (supCodeEl) supCodeEl.value = "";
        if (errorEl) errorEl.textContent = "";
        if (supErrorEl) supErrorEl.textContent = "";
        if (sessionBadge) sessionBadge.textContent = "Signed Out (Password Required)";
        applyPanelGates(null);
      };

      logoutBtn?.addEventListener("click", resetAll);
      supResetBtn?.addEventListener("click", resetAll);

      // QM Staff CRUD
      tbodyEl?.addEventListener("click", (e) => {
        const editIdx = e.target.getAttribute("data-edit-idx");
        const delIdx = e.target.getAttribute("data-del-idx");
        if (editIdx !== null && formEl) {
          const u = roster[Number(editIdx)];
          if (!u) return;
          editingOriginalId = u.staffId;
          formEl.staffId.value = u.staffId;
          formEl.nameEn.value = u.nameEn;
          formEl.nameZh.value = u.nameZh || "";
          formEl.role.value = u.role;
          formEl.region.value = u.region || "HK / SZ";
          formEl.status.value = normalizeStatus(u.status);
          formEl.loginRole.value = u.loginRole || "Inspector";
          if (formEl.password) formEl.password.value = u.password || "";
        } else if (delIdx !== null) {
          const u = roster[Number(delIdx)];
          if (!u || u.staffId === "QM-001") return;
          roster.splice(Number(delIdx), 1);
          saveRosterCache();
          populateSelect(selectEl);
          renderRosterTable(tbodyEl);
        }
      });

      formEl?.addEventListener("submit", (e) => {
        e.preventDefault();
        const record = normalizeUser({
          staffId: formEl.staffId.value,
          nameEn: formEl.nameEn.value,
          nameZh: formEl.nameZh.value,
          role: formEl.role.value,
          region: formEl.region.value,
          status: formEl.status.value,
          loginRole: formEl.loginRole.value,
          password: formEl.password?.value || DEFAULT_PASSWORDS[formEl.staffId.value.trim()] || "HYD-2026"
        });
        if (!isValidUser(record)) return;
        if (record.role === "QC_Officer" && normalizeStatus(record.status) === "Active") {
          const conflict = roster.find(u =>
            u.role === "QC_Officer" &&
            normalizeStatus(u.status) === "Active" &&
            u.staffId !== editingOriginalId &&
            u.staffId !== record.staffId
          );
          if (conflict) {
            alert(`Only one active Production QC representative is allowed (${conflict.staffId} is active).`);
            return;
          }
        }
        if (editingOriginalId) {
          const idx = roster.findIndex(u => u.staffId === editingOriginalId);
          if (idx >= 0) roster[idx] = record;
          editingOriginalId = null;
        } else {
          if (roster.some(u => u.staffId === record.staffId)) {
            alert("Staff_ID already exists.");
            return;
          }
          roster.push(record);
        }
        saveRosterCache();
        populateSelect(selectEl);
        renderRosterTable(tbodyEl);
        formEl.reset();
      });

      // QM Supplier CRUD
      supTbodyEl?.addEventListener("click", (e) => {
        const editIdx = e.target.getAttribute("data-sup-edit-idx");
        const delIdx = e.target.getAttribute("data-sup-del-idx");
        if (editIdx !== null && supFormEl) {
          const s = suppliers[Number(editIdx)];
          if (!s) return;
          editingSupplierOriginalId = s.supplierId;
          supFormEl.supplierId.value = s.supplierId;
          supFormEl.companyEn.value = s.companyEn;
          supFormEl.companyZh.value = s.companyZh || "";
          supFormEl.contactName.value = s.contactName || "";
          supFormEl.region.value = s.region || "SZ / CN";
          supFormEl.status.value = normalizeStatus(s.status);
          supFormEl.targetUrl.value = s.targetUrl || "supplier_portal.html";
          if (supFormEl.password) supFormEl.password.value = s.password || "";
        } else if (delIdx !== null) {
          suppliers.splice(Number(delIdx), 1);
          saveRosterCache();
          populateSupplierSelect(supSelectEl);
          renderSupplierTable(supTbodyEl);
        }
      });

      supFormEl?.addEventListener("submit", (e) => {
        e.preventDefault();
        const record = normalizeSupplier({
          supplierId: supFormEl.supplierId.value,
          companyEn: supFormEl.companyEn.value,
          companyZh: supFormEl.companyZh.value,
          contactName: supFormEl.contactName.value,
          region: supFormEl.region.value,
          status: supFormEl.status.value,
          targetUrl: supFormEl.targetUrl.value,
          password: supFormEl.password?.value || DEFAULT_PASSWORDS[supFormEl.supplierId.value.trim().toUpperCase()] || "HYD-SUP-2026"
        });
        if (!isValidSupplier(record)) return;
        if (editingSupplierOriginalId) {
          const idx = suppliers.findIndex(s => s.supplierId === editingSupplierOriginalId);
          if (idx >= 0) suppliers[idx] = record;
          editingSupplierOriginalId = null;
        } else {
          if (suppliers.some(s => s.supplierId === record.supplierId)) {
            alert("Supplier_ID already exists.");
            return;
          }
          suppliers.push(record);
        }
        saveRosterCache();
        populateSupplierSelect(supSelectEl);
        renderSupplierTable(supTbodyEl);
        supFormEl.reset();
      });

      exportBtn?.addEventListener("click", () => {
        const exportUsers = roster.map(({ password, userType, ...rest }) => rest);
        const exportSuppliers = suppliers.map(({ password, userType, staffId, role, loginRole, ...rest }) => rest);
        const blob = new Blob(
          [JSON.stringify({ updatedAt: new Date().toISOString(), users: exportUsers, suppliers: exportSuppliers }, null, 2)],
          { type: "application/json" }
        );
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "personnel_roster.json";
        a.click();
        URL.revokeObjectURL(url);
      });

      exportSupBtn?.addEventListener("click", () => {
        const exportSuppliers = suppliers.map(({ password, userType, staffId, role, loginRole, ...rest }) => rest);
        const blob = new Blob(
          [JSON.stringify({ updatedAt: new Date().toISOString(), suppliers: exportSuppliers }, null, 2)],
          { type: "application/json" }
        );
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "supplier_roster.json";
        a.click();
        URL.revokeObjectURL(url);
      });
    }
  };
})();
