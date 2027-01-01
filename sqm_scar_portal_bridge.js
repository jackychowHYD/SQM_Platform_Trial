/**
 * HYD Manufacturing Company — SQM Portal <-> SCAR / RTV / CAPA Panel Bridge
 * Auto-injects a role-gated "SCAR / RTV / CAPA Panel" navigation button for QM, Inspector, and Auditor roles,
 * and provides a one-click handoff helper (openScarPanelWithRecord) from IQC or On-Site Audit/PSI records.
 */
(function () {
  const ALLOWED_ROLES = [
    "QM",
    "Inspector",
    "IQC_Leader",
    "IQC_Inspector",
    "Auditor",
    "Auditor_PSL_Inspector",
    "On-site_Inspector"
  ];

  function detectActiveUser() {
    const keys = ["hyd_sqm_session", "hyd_sqm_user", "hyd_sqm_auth", "sqm_session", "sqm_current_user"];
    for (let i = 0; i < keys.length; i++) {
      try {
        const raw = sessionStorage.getItem(keys[i]) || localStorage.getItem(keys[i]);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (parsed && (parsed.role || parsed.userId || parsed.id)) return parsed;
      } catch (e) {}
    }
    if (window.HYD_SQM_CURRENT_USER) return window.HYD_SQM_CURRENT_USER;
    return null;
  }

  function isRoleAuthorized(user) {
    if (!user || !user.role) return true; // Default visible in internal portal before login filter
    return ALLOWED_ROLES.indexOf(user.role) !== -1;
  }

  function openScarPanelWithRecord(prefill) {
    const params = new URLSearchParams();
    if (prefill && typeof prefill === "object") {
      Object.keys(prefill).forEach(function (k) {
        if (prefill[k] != null && prefill[k] !== "") {
          params.set(k, String(prefill[k]));
        }
      });
    }
    const qs = params.toString();
    window.location.href = "scar_rtv_capa_input_panel.html" + (qs ? ("?" + qs) : "");
  }

  function injectPortalNavButton() {
    if (window.location.pathname.indexOf("scar_rtv_capa_input_panel.html") !== -1) return;
    if (document.getElementById("hydScarPortalNavBtn")) return;

    const user = detectActiveUser();
    if (!isRoleAuthorized(user)) return;

    const host =
      document.querySelector(".topbar > div:last-child") ||
      document.querySelector("header .nav-actions") ||
      document.querySelector("header");
    if (!host) return;

    const btn = document.createElement("button");
    btn.id = "hydScarPortalNavBtn";
    btn.type = "button";
    btn.textContent = "🚨 SCAR / RTV / CAPA Panel";
    btn.title = "Open SCAR / RTV / CAPA Management Panel (QM / Inspector / Auditor)";
    btn.style.cssText =
      "background:#dc2626;color:#ffffff;border:1px solid #fca5a5;border-radius:8px;" +
      "padding:6px 12px;font-size:12px;font-weight:800;cursor:pointer;font-family:inherit;";
    btn.onclick = function () {
      openScarPanelWithRecord({});
    };
    host.insertBefore(btn, host.firstChild);
  }

  window.HYD_SCAR_BRIDGE = {
    openScarPanelWithRecord: openScarPanelWithRecord,
    injectPortalNavButton: injectPortalNavButton
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectPortalNavButton);
  } else {
    injectPortalNavButton();
  }
})();
