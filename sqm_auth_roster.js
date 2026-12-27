(function () {
  const SESSION_KEY = "HYD_SQM_SESSION";
  const ROSTER_CACHE_KEY = "HYD_SQM_ROSTER_V5";

  const SEED_USERS = [
    { staffId: "QM-001", nameEn: "Jacky Chow", nameZh: "鄒先生", role: "Quality_Manager", region: "HK / SZ / CN", status: "Active", loginRole: "QM" },
    { staffId: "PER-001", nameEn: "Stephen Chow", nameZh: "周大明", role: "Lead_Auditor", region: "HK / SZ / CN", status: "Active", loginRole: "Auditor" },
    { staffId: "PER-002", nameEn: "Simon Cheung", nameZh: "張志明", role: "Auditor", region: "SZ / CN", status: "Active", loginRole: "Auditor" },
    { staffId: "PER-003", nameEn: "Tom Li", nameZh: "李强", role: "On-site_Inspector", region: "SZ / CN", status: "Active", loginRole: "Auditor" },
    { staffId: "PER-004", nameEn: "May Chan", nameZh: "陳美儀", role: "IQC_Leader", region: "HK / SZ", status: "Active", loginRole: "Inspector" },
    { staffId: "PER-005", nameEn: "Amy Ho", nameZh: "何小珍", role: "IQC_Inspector", region: "HK / SZ", status: "Active", loginRole: "Inspector" },
    { staffId: "PER-006", nameEn: "John Cheng", nameZh: "鄭田", role: "IQC_Inspector", region: "SZ / CN", status: "Active", loginRole: "Inspector" },
    { staffId: "PER-007", nameEn: "Kelvin Wong", nameZh: "黃家豪", role: "IQC_Inspector", region: "HK / SZ", status: "Active", loginRole: "Inspector" },
    { staffId: "PER-008", nameEn: "Paul Leung", nameZh: "梁志偉", role: "On-site_Inspector", region: "HK / SZ / CN", status: "Active", loginRole: "Auditor" }
  ];

  let roster = [];
  let editingOriginalId = null;

  function normalizeUser(u = {}) {
    const staffId = String(u.staffId ?? u.staff_id ?? u.Staff_ID ?? "").trim();
    const nameEn = String(u.nameEn ?? u.name_en ?? u.Name_EN ?? "").trim();
    const nameZh = String(u.nameZh ?? u.name_zh ?? u.Name_ZH ?? "").trim();
    const fullDisplay = String(u.displayName ?? u.Full_Display_Name ?? `${nameEn} ${nameZh}`).trim();
    return {
      staffId,
      nameEn: nameEn || fullDisplay || staffId,
      nameZh,
      displayName: fullDisplay || nameEn || staffId,
      role: String(u.role ?? u.Role ?? "IQC_Inspector").trim(),
      region: String(u.region ?? u.Region ?? "HK / SZ").trim(),
      status: String(u.status ?? u.Status ?? "Active").trim(),
      loginRole: String(u.loginRole ?? u.login_role ?? u.Login_Role ?? "Inspector").trim()
    };
  }

  function isValidUser(u) {
    return Boolean(u && u.staffId && u.nameEn);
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

  async function loadRoster() {
    const cached = localStorage.getItem(ROSTER_CACHE_KEY);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        const list = Array.isArray(parsed) ? parsed : parsed?.users;
        if (Array.isArray(list)) {
          const cleaned = list.map(normalizeUser).filter(isValidUser);
          if (cleaned.length) {
            roster = cleaned;
            return;
          }
        }
      } catch (_) {}
      localStorage.removeItem(ROSTER_CACHE_KEY);
    }

    try {
      const res = await fetch("personnel_roster.json", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : data?.users;
        if (Array.isArray(list)) {
          const cleaned = list.map(normalizeUser).filter(isValidUser);
          if (cleaned.length) {
            roster = cleaned;
            localStorage.setItem(ROSTER_CACHE_KEY, JSON.stringify(roster));
            return;
          }
        }
      }
    } catch (_) {}

    roster = SEED_USERS.map(normalizeUser);
  }

  function saveRosterCache() {
    localStorage.setItem(ROSTER_CACHE_KEY, JSON.stringify(roster));
  }

  function populateSelect(selectEl) {
    if (!selectEl) return;
    const active = roster.filter(u => String(u.status).toLowerCase() === "active");
    selectEl.innerHTML = active.map(u => {
      const fullName = `${u.nameEn}${u.nameZh ? " " + u.nameZh : ""}`;
      return `<option value="${u.staffId}">${u.staffId} — ${fullName} (${u.role})</option>`;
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
      const fullName = `${u.nameEn}${u.nameZh ? " " + u.nameZh : ""}`;
      return `
        <tr>
          <td>${u.staffId}</td>
          <td>${fullName}</td>
          <td>${u.role}</td>
          <td>${u.region || ""}</td>
          <td>${u.status}</td>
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
    async init(opts = {}) {
      await loadRoster();
      const selectEl = document.getElementById(opts.selectId || "sqmLoginSelect");
      const loginBtn = document.getElementById(opts.loginBtnId || "sqmLoginBtn");
      const logoutBtn = document.getElementById(opts.logoutBtnId || "sqmLogoutBtn");
      const formEl = document.getElementById(opts.formId || "qmStaffForm");
      const tbodyEl = document.getElementById(opts.tbodyId || "qmRosterBody");
      const exportBtn = document.getElementById(opts.exportBtnId || "qmExportBtn");

      populateSelect(selectEl);
      renderRosterTable(tbodyEl);

      const saved = sessionStorage.getItem(SESSION_KEY);
      let currentUser = null;
      if (saved) {
        try {
          const parsedUser = normalizeUser(JSON.parse(saved));
          if (isValidUser(parsedUser)) {
            currentUser = parsedUser;
          } else {
            sessionStorage.removeItem(SESSION_KEY);
          }
        } catch (_) {
          sessionStorage.removeItem(SESSION_KEY);
        }
      }
      applyPanelGates(currentUser);

      loginBtn?.addEventListener("click", () => {
        const user = roster.find(u => u.staffId === selectEl?.value);
        if (!user) return;
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
        applyPanelGates(user);
        const dest = targetPanel(user);
        if (dest && opts.directRedirect !== false) {
          window.location.href = dest;
        }
      });

      logoutBtn?.addEventListener("click", () => {
        sessionStorage.removeItem(SESSION_KEY);
        applyPanelGates(null);
      });

      tbodyEl?.addEventListener("click", (e) => {
        const editIdx = e.target.getAttribute("data-edit-idx");
        const delIdx = e.target.getAttribute("data-del-idx");
        if (editIdx !== null) {
          const u = roster[Number(editIdx)];
          if (!u || !formEl) return;
          editingOriginalId = u.staffId;
          formEl.staffId.value = u.staffId;
          formEl.nameEn.value = u.nameEn;
          formEl.nameZh.value = u.nameZh || "";
          formEl.role.value = u.role;
          formEl.region.value = u.region || "HK / SZ";
          formEl.status.value = u.status || "Active";
          formEl.loginRole.value = u.loginRole || "Inspector";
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
          loginRole: formEl.loginRole.value
        });
        if (!isValidUser(record)) {
          alert("Staff_ID and Name_EN are required.");
          return;
        }
        if (record.role === "QC_Officer" && String(record.status).toLowerCase() === "active") {
          const conflict = roster.find(u =>
            u.role === "QC_Officer" &&
            String(u.status).toLowerCase() === "active" &&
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
        const blob = new Blob(
          [JSON.stringify({ updatedAt: new Date().toISOString(), users: roster }, null, 2)],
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
