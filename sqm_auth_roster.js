(function () {
  const SESSION_KEY = "HYD_SQM_SESSION";
  const ROSTER_CACHE_KEY = "HYD_SQM_ROSTER_V5";
  const DEFAULT_PASSWORDS = {
    "QM-001": "HYD-QM-2026",
    "PER-001": "HYD-AUD-2026",
    "PER-002": "HYD-AUD-2026",
    "PER-003": "HYD-PSI-2026",
    "PER-004": "HYD-IQC-2026",
    "PER-005": "HYD-IQC-2026",
    "PER-006": "HYD-IQC-2026",
    "PER-007": "HYD-IQC-2026",
    "PER-008": "HYD-PSI-2026"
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

  let roster = [];
  let lastSource = "seed";
  let editingOriginalId = null;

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

    return { staffId, nameEn: nameEn || displayName, nameZh, displayName, role, region, status, loginRole, password };
  }

  function extractArray(payload) {
    if (Array.isArray(payload)) return payload;
    if (!payload || typeof payload !== "object") return null;
    for (const key of ["users", "roster", "personnel", "staff", "records", "data", "items"]) {
      if (Array.isArray(payload[key])) return payload[key];
    }
    return null;
  }

  function isValidUser(u) {
    return Boolean(u && u.staffId && (u.nameEn || u.displayName));
  }

  function targetPanel(user) {
    if (!user) return null;
    if (user.loginRole === "QM") return null;
    if (user.loginRole === "Auditor" || ["Lead_Auditor", "Auditor", "On-site_Inspector"].includes(user.role)) {
      return "onsite_audit_input_panel.html";
    }
    if (user.role === "QC_Officer") return "prodqc_rma_input_panel.html";
    return "iqc_input_panel.html";
  }

  function resetOnStartup(resetRosterCache = true) {
    sessionStorage.removeItem(SESSION_KEY);
    if (resetRosterCache) {
      localStorage.removeItem(ROSTER_CACHE_KEY);
    }
  }

  async function loadRoster() {
    try {
      const res = await fetch("personnel_roster.json", { cache: "no-store" });
      if (res.ok) {
        const data = JSON.parse(await res.text());
        const list = extractArray(data);
        if (list) {
          const cleaned = list.map(normalizeUser).filter(isValidUser);
          if (cleaned.length) {
            roster = cleaned;
            lastSource = "personnel_roster.json";
            return;
          }
        }
      }
    } catch (_) {}
    roster = SEED_USERS.map(normalizeUser);
    lastSource = "seed";
  }

  function saveRosterCache() {
    localStorage.setItem(ROSTER_CACHE_KEY, JSON.stringify(roster));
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

  function applyPanelGates(user) {
    const isQM = user?.loginRole === "QM";
    const canAudit = isQM || user?.loginRole === "Auditor" || ["Lead_Auditor", "Auditor", "On-site_Inspector"].includes(user?.role);
    const canIqc = isQM || user?.loginRole === "Inspector" || ["IQC_Leader", "IQC_Inspector"].includes(user?.role);
    const canProd = isQM || user?.role === "QC_Officer";

    document.querySelectorAll("[data-sqm-panel]").forEach(el => {
      const panel = el.getAttribute("data-sqm-panel");
      const allowed =
        (panel === "iqc" && canIqc) ||
        (panel === "audit" && canAudit) ||
        (panel === "prod" && canProd);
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

  window.HYD_SQM_AUTH = {
    debug() {
      return { source: lastSource, count: roster.length, roster };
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
      const sessionBadge = document.getElementById(opts.sessionBadgeId || "sqmSessionBadge");
      const formEl = document.getElementById(opts.formId || "qmStaffForm");
      const tbodyEl = document.getElementById(opts.tbodyId || "qmRosterBody");
      const exportBtn = document.getElementById(opts.exportBtnId || "qmExportBtn");

      populateSelect(selectEl);
      renderRosterTable(tbodyEl);
      applyPanelGates(null);
      if (sessionBadge) sessionBadge.textContent = "Signed Out (Password Required)";

      const triggerLogin = () => {
        const user = roster.find(u => u.staffId === selectEl?.value);
        const entered = String(passEl?.value || "").trim();
        if (!user) return;
        if (normalizeStatus(user.status) !== "Active") {
          if (errorEl) errorEl.textContent = "Account is Inactive. Contact Quality Manager.";
          return;
        }
        if (!entered || entered !== user.password) {
          if (errorEl) errorEl.textContent = "Invalid password. Please re-enter your staff password.";
          passEl?.focus();
          return;
        }
        if (errorEl) errorEl.textContent = "";
        const safeUser = { ...user };
        delete safeUser.password;
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ...safeUser, loggedInAt: new Date().toISOString() }));
        if (sessionBadge) sessionBadge.textContent = `${safeUser.staffId} · ${safeUser.displayName} [${safeUser.loginRole}]`;
        applyPanelGates(safeUser);

        const dest = targetPanel(safeUser);
        if (dest && opts.directRedirect !== false) {
          window.location.href = dest;
        }
      };

      loginBtn?.addEventListener("click", triggerLogin);
      passEl?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          triggerLogin();
        }
      });

      logoutBtn?.addEventListener("click", () => {
        sessionStorage.removeItem(SESSION_KEY);
        if (passEl) passEl.value = "";
        if (errorEl) errorEl.textContent = "";
        if (sessionBadge) sessionBadge.textContent = "Signed Out (Password Required)";
        applyPanelGates(null);
      });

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

      exportBtn?.addEventListener("click", () => {
        const exportUsers = roster.map(({ password, ...rest }) => rest);
        const blob = new Blob(
          [JSON.stringify({ updatedAt: new Date().toISOString(), users: exportUsers }, null, 2)],
          { type: "application/json" }
        );
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "personnel_roster.json";
        a.click();
        URL.revokeObjectURL(url);
      });
    }
  };
})();
