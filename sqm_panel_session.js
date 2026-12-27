(function () {
  const SESSION_KEY = "HYD_SQM_SESSION";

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

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function logout(confirmUnsaved = true) {
    if (confirmUnsaved && !confirm("Log out and return to the SQM login page? 確定登出並返回登入頁？")) return;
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

  function mountLogoutBar(user, opts = {}) {
    if (document.getElementById("sqmPanelLogoutBtn")) return;
    const isSupplier = user.userType === "supplier" || user.loginRole === "Supplier";
    const accent = isSupplier ? "#0f766e" : "#1e3a8a";
    const badgeLabel = isSupplier ? "Supplier Partner 供應商" : (user.role || user.loginRole || "");

    const bar = document.createElement("div");
    bar.style.cssText =
      "position:sticky;top:0;z-index:900;background:#0f172a;color:#f8fafc;padding:10px 18px;" +
      "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;" +
      "border-bottom:2px solid " + accent + ";font-family:'Times New Roman','標楷體',serif;font-size:14px;";

    const idText = escapeHtml(user.supplierId || user.staffId || "");
    const nameText = escapeHtml(user.displayName || user.companyEn || user.nameEn || "");
    const roleText = escapeHtml(badgeLabel);
    const panelText = opts.panelName ? " · <span style='color:#99f6e4'>" + escapeHtml(opts.panelName) + "</span>" : "";

    bar.innerHTML =
      "<div><strong>HYD SQM Session:</strong> " +
      idText + " · " + nameText +
      " <span style='opacity:.85'>(" + roleText + ")</span>" + panelText + "</div>" +
      "<button id='sqmPanelLogoutBtn' type='button' style='background:#be123c;color:#fff;border:none;padding:6px 14px;border-radius:6px;cursor:pointer;font-weight:bold;'>Log Out 登出</button>";
    document.body.prepend(bar);
    document.getElementById("sqmPanelLogoutBtn").addEventListener("click", () => logout(true));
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
