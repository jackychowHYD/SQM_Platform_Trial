(function () {
  const SESSION_KEY = "HYD_SQM_SESSION";
  const LOG_KEY = "HYD_SQM_USER_LOG_V1";
  const MAX_LOGS = 3000;

  const PANEL_NAV = [
    { href: "index.html", label: "Portal 總覽", roles: ["QM", "STAFF", "SUPPLIER"] },
    { href: "iqc_input_panel.html", label: "IQC 進料檢驗", roles: ["QM", "STAFF"] },
    { href: "onsite_audit_input_panel.html", label: "On-Site Audit 現場稽核", roles: ["QM", "STAFF"] },
    { href: "qm_user_log.html", label: "User Log 登入紀錄", roles: ["QM"] }
  ];

  function nowIso() {
    return new Date().toISOString();
  }

  function nowLocalStr() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  function getSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.staffId ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function getLogs() {
    try {
      const raw = localStorage.getItem(LOG_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveLogs(logs) {
    try {
      localStorage.setItem(LOG_KEY, JSON.stringify(logs.slice(-MAX_LOGS)));
    } catch (_) {}
  }

  function recordEvent(eventType, user = null, extra = {}) {
    const s = user || getSession() || {};
    const entry = {
      id: "LOG-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7).toUpperCase(),
      timestampIso: nowIso(),
      timestampLocal: nowLocalStr(),
      eventType: String(eventType || "INFO"),
      userType: s.userType || (s.loginRole === "Supplier" ? "supplier" : (extra.userType || "staff")),
      userId: s.supplierId || s.staffId || extra.userId || "ANONYMOUS",
      displayName: s.displayName || s.companyEn || s.nameEn || extra.displayName || "",
      role: s.role || s.loginRole || extra.role || "",
      page: window.location.pathname.split("/").pop() || "index.html",
      reason: extra.reason || ""
    };

    const logs = getLogs();
    logs.push(entry);
    saveLogs(logs);

    const endpoint = window.HYD_SQM_LOG_ENDPOINT || localStorage.getItem("HYD_SQM_LOG_ENDPOINT");
    if (endpoint && typeof fetch === "function") {
      try {
        fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry),
          keepalive: true
        }).catch(() => {});
      } catch (_) {}
    }
    return entry;
  }

  function escapeCsv(val) {
    const s = String(val ?? "");
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  function exportLogsCsv(filename) {
    const logs = getLogs();
    const headers = [
      "Log ID", "Local Timestamp", "UTC Timestamp", "Event Type",
      "User Type", "User / Supplier ID", "Display Name", "Role", "Page", "Reason"
    ];
    const rows = [headers.map(escapeCsv).join(",")];
    for (const r of logs) {
      rows.push([
        r.id, r.timestampLocal, r.timestampIso, r.eventType,
        r.userType, r.userId, r.displayName, r.role, r.page, r.reason
      ].map(escapeCsv).join(","));
    }
    const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = nowLocalStr().replace(/[-: ]/g, "").slice(0, 12);
    a.href = url;
    a.download = filename || `HYD_SQM_User_Log_${stamp}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function clearLogs() {
    const s = getSession();
    if (!s || s.loginRole !== "QM") {
      alert("Only Quality Manager (QM) can clear the user log. 只有品質經理 (QM) 可清除使用者紀錄。");
      return false;
    }
    if (!confirm("Export Excel backup first? Clear all stored user log entries in this browser? 清除前建議先匯出 Excel 備份，確定清除？")) {
      return false;
    }
    localStorage.removeItem(LOG_KEY);
    recordEvent("LOG_CLEARED", s, { reason: "QM manual clear" });
    return true;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function logout(confirmUnsaved = true, reason = "manual_logout") {
    if (confirmUnsaved && !confirm("Log out and return to the SQM login page? 確定登出並返回登入頁？")) return;
    const current = getSession();
    if (current) {
      recordEvent("LOGOUT", current, { reason });
    }
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = "index.html";
  }

  function renderLockedOverlay(panelName) {
    const overlay = document.createElement("div");
    overlay.style.cssText =
      "position:fixed;inset:0;background:rgba(15,23,42,0.92);color:#fff;z-index:9999;" +
      "display:flex;align-items:center;justify-content:center;padding:24px;font-family:'Times New Roman','標楷體',serif;";
    const safePanel = escapeHtml(panelName || "this quality data input panel");
    overlay.innerHTML =
      "<div style='max-width:450px;background:#fff;color:#0f172a;padding:28px;border-radius:10px;text-align:center;box-shadow:0 18px 40px rgba(0,0,0,0.35);'>" +
      "<h2 style='margin:0 0 10px;'>Session Required 需要登入</h2>" +
      "<p style='margin:0 0 18px;color:#475569;line-height:1.5;'>Please sign in with your Staff ID or Supplier Code and password on the SQM Homepage before accessing " +
      safePanel + ".</p>" +
      "<a href='index.html' style='display:inline-block;padding:10px 18px;background:#1e3a8a;color:#fff;text-decoration:none;border-radius:6px;font-weight:bold;'>Return to Login Page 返回登入頁</a>" +
      "</div>";
    document.body.appendChild(overlay);
  }

  function getUserRoleBucket(user) {
    const isSupplier = user.userType === "supplier" || user.loginRole === "Supplier";
    if (isSupplier) return "SUPPLIER";
    if (user.loginRole === "QM") return "QM";
    return "STAFF";
  }

  function buildNavHtml(user, opts = {}) {
    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    const bucket = getUserRoleBucket(user);
    const allowed = Array.isArray(opts.navItems) && opts.navItems.length > 0 ? opts.navItems : PANEL_NAV;

    return allowed
      .filter((item) => {
        if (bucket === "QM") return true;
        if (Array.isArray(opts.allowedRoles) && opts.allowedRoles.length > 0 && item.href.endsWith("_panel.html")) {
          const userRole = user.loginRole || user.role || "";
          if (!opts.allowedRoles.includes(userRole) && !opts.allowedRoles.includes(user.role)) return false;
        }
        return item.roles.includes(bucket);
      })
      .map((item) => {
        const active = item.href === currentPage;
        const style = active
          ? "background:#38bdf8;color:#0f172a;border:1px solid #7dd3fc;"
          : "background:#1e293b;color:#f8fafc;border:1px solid #334155;";
        return `<a href='${escapeHtml(item.href)}' style='text-decoration:none;padding:6px 11px;border-radius:6px;font-weight:bold;font-size:13px;${style}'>${escapeHtml(item.label)}</a>`;
      })
      .join("");
  }

  function mountLogoutBar(user, opts = {}) {
    if (document.getElementById("sqmPanelLogoutBtn")) return;
    const isSupplier = user.userType === "supplier" || user.loginRole === "Supplier";
    const accent = isSupplier ? "#0f766e" : "#1e3a8a";
    const badgeLabel = isSupplier ? "Supplier Partner 供應商" : (user.role || user.loginRole || "");

    const bar = document.createElement("div");
    bar.className = "no-print";
    bar.style.cssText =
      "position:sticky;top:0;z-index:900;background:#0f172a;color:#f8fafc;padding:10px 18px;" +
      "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;" +
      "border-bottom:2px solid " + accent + ";font-family:'Times New Roman','標楷體',serif;font-size:14px;";

    const idText = escapeHtml(user.supplierId || user.staffId || "");
    const nameText = escapeHtml(user.displayName || user.companyEn || user.nameEn || "");
    const roleText = escapeHtml(badgeLabel);
    const panelText = opts.panelName ? " · <span style='color:#99f6e4'>" + escapeHtml(opts.panelName) + "</span>" : "";
    const navHtml = buildNavHtml(user, opts);

    bar.innerHTML =
      "<div><strong>HYD SQM Session:</strong> " +
      idText + " · " + nameText +
      " <span style='opacity:.85'>(" + roleText + ")</span>" + panelText + "</div>" +
      "<div style='display:flex;gap:8px;align-items:center;flex-wrap:wrap;'>" +
      navHtml +
      "<button id='sqmPanelLogoutBtn' type='button' style='background:#be123c;color:#fff;border:none;padding:6px 14px;border-radius:6px;cursor:pointer;font-weight:bold;'>Log Out 登出</button>" +
      "</div>";
    document.body.prepend(bar);
    document.getElementById("sqmPanelLogoutBtn").addEventListener("click", () => logout(true, "bar_logout"));
  }

  function isAuthorizedForPanel(user, opts = {}) {
    if (!user) return false;
    const isQM = user.loginRole === "QM";
    const isSupplier = user.userType === "supplier" || user.loginRole === "Supplier";

    if (Array.isArray(opts.allowedRoles) && opts.allowedRoles.length > 0) {
      if (isQM) return true;
      const userRole = isSupplier ? "Supplier" : (user.loginRole || user.role || "");
      return opts.allowedRoles.includes(userRole) || opts.allowedRoles.includes(user.role);
    }

    if (opts.panelType === "supplier") {
      return isQM || isSupplier;
    }

    if (opts.blockSuppliers !== false && isSupplier) {
      return false;
    }

    return true;
  }

  window.addEventListener("pagehide", function () {
    const s = getSession();
    if (s) {
      recordEvent("SESSION_EXIT", s, { reason: "pagehide_or_tab_close" });
    }
  });

  window.HYD_SQM_SESSION = {
    SESSION_KEY,
    LOG_KEY,
    getSession,
    getLogs,
    recordEvent,
    exportLogsCsv,
    clearLogs,
    logout,
    renderLockedOverlay,
    mountLogoutBar
  };

  window.HYD_SQM_PANEL = {
    init(opts = {}) {
      const user = getSession();
      if (!user) {
        renderLockedOverlay(opts.panelName);
        return null;
      }

      if (!isAuthorizedForPanel(user, opts)) {
        if (typeof opts.onUnauthorized === "function") {
          opts.onUnauthorized(user);
        } else {
          alert("Access denied for this portal role. Returning to SQM Login.");
          window.location.href = "index.html";
        }
        return null;
      }

      mountLogoutBar(user, opts);
      if (typeof opts.onAuthenticated === "function") {
        opts.onAuthenticated(user);
      }
      return user;
    },
    logout
  };
})();