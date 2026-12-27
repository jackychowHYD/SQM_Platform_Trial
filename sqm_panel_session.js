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

  function logout(confirmUnsaved = true) {
    if (confirmUnsaved && !confirm("Log out and return to the SQM login page?")) return;
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = "index.html";
  }

  function renderLockedOverlay(panelName) {
    const overlay = document.createElement("div");
    overlay.style.cssText =
      "position:fixed;inset:0;background:rgba(15,23,42,0.92);color:#fff;z-index:9999;" +
      "display:flex;align-items:center;justify-content:center;padding:24px;font-family:'Times New Roman',serif;";
    overlay.innerHTML =
      "<div style='max-width:440px;background:#fff;color:#0f172a;padding:28px;border-radius:10px;text-align:center;'>" +
      "<h2 style='margin:0 0 10px;'>Session Required</h2>" +
      "<p style='margin:0 0 18px;color:#475569;'>Please sign in with your Staff ID and password on the SQM Homepage before accessing " +
      (panelName || "this quality data input panel") + ".</p>" +
      "<a href='index.html' style='display:inline-block;padding:10px 18px;background:#1e3a8a;color:#fff;text-decoration:none;border-radius:6px;font-weight:bold;'>Return to Login Page</a>" +
      "</div>";
    document.body.appendChild(overlay);
  }

  function mountLogoutBar(user) {
    if (document.getElementById("sqmPanelLogoutBtn")) return;
    const bar = document.createElement("div");
    bar.style.cssText =
      "position:sticky;top:0;z-index:900;background:#0f172a;color:#f8fafc;padding:10px 18px;" +
      "display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;" +
      "border-bottom:2px solid #1e3a8a;font-family:'Times New Roman',serif;font-size:14px;";
    bar.innerHTML =
      "<div><strong>HYD SQM Session:</strong> " +
      (user.staffId || "") + " · " + (user.displayName || user.nameEn || "") +
      " <span style='opacity:.8'>(" + (user.role || "") + ")</span></div>" +
      "<button id='sqmPanelLogoutBtn' type='button' style='background:#be123c;color:#fff;border:none;padding:6px 14px;border-radius:6px;cursor:pointer;font-weight:bold;'>Log Out 登出</button>";
    document.body.prepend(bar);
    document.getElementById("sqmPanelLogoutBtn").addEventListener("click", () => logout(true));
  }

  window.HYD_SQM_PANEL = {
    init(opts = {}) {
      const user = getSession();
      if (!user) {
        renderLockedOverlay(opts.panelName);
        return null;
      }
      mountLogoutBar(user);
      if (typeof opts.onAuthenticated === "function") {
        opts.onAuthenticated(user);
      }
      return user;
    },
    logout
  };
})();
