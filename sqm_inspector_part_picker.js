(function () {
  const FALLBACK_SUPPLIERS = [
    { supplierId: "SUP-001", displayName: "SUP-001 — Dongguan Precision Metal Ltd. (Metal Parts) 東莞精密五金有限公司（五金件）" },
    { supplierId: "SUP-002", displayName: "SUP-002 — Shenzhen Apex Electronics Co. (Electronics Components) 深圳頂峰電子有限公司（電子元器件）" },
    { supplierId: "SUP-003", displayName: "SUP-003 — Huizhou Wing Tat PCB Co. (Single/Double Sided PCB) 惠州永達線路板有限公司（單/雙面PCB）" },
    { supplierId: "SUP-004", displayName: "SUP-004 — Zhongshan Huali Magnetics Ltd. (Electro-Mechanics) 中山華力磁電有限公司（機電元件）" },
    { supplierId: "SUP-005", displayName: "SUP-005 — Shenzhen Everpack Printing & Blister Ltd. (Packaging) 深圳永佳彩印吸塑包裝有限公司（包裝材料）" }
  ];

  async function loadSupplierOptions() {
    let list = [];
    for (const url of ["personnel_roster.json", "supplier_roster.json"]) {
      try {
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) continue;
        const data = await res.json();
        const raw = Array.isArray(data.suppliers) ? data.suppliers : [];
        if (raw.length) {
          list = raw
            .filter(s => String(s.status || "Active").toLowerCase() === "active")
            .map(s => {
              const sid = String(s.supplierId || s.supplier_id || "").trim().toUpperCase();
              const name = s.displayName || `${s.companyEn || ""} ${s.companyZh || ""}`.trim() || sid;
              return { supplierId: sid, displayName: `${sid} — ${name}` };
            })
            .filter(item => item.supplierId);
          break;
        }
      } catch (_) {}
    }
    return list.length ? list : FALLBACK_SUPPLIERS;
  }

  window.HYD_INSPECTOR_PART_PICKER = {
    async attach(opts = {}) {
      if (!window.HYD_SUPPLIER_PARTS) {
        console.error("Load sqm_supplier_parts.js before sqm_inspector_part_picker.js");
        return null;
      }
      await window.HYD_SUPPLIER_PARTS.init();
      const suppliers = await loadSupplierOptions();

      const supSelect = document.getElementById(opts.supplierSelectId);
      const partSelect = document.getElementById(opts.partSelectId);
      const customWrap = document.getElementById(opts.customWrapId);
      const customInput = document.getElementById(opts.customInputId);
      const saveCheck = opts.saveCatalogId ? document.getElementById(opts.saveCatalogId) : null;
      const hintEl = opts.hintId ? document.getElementById(opts.hintId) : null;

      if (!supSelect || !partSelect || !customInput) return null;

      supSelect.innerHTML = suppliers
        .map(s => `<option value="${s.supplierId}">${s.displayName}</option>`)
        .join("");

      const controller = window.HYD_SUPPLIER_PARTS.bindPartSelector({
        selectId: opts.partSelectId,
        customWrapId: opts.customWrapId,
        customInputId: opts.customInputId,
        saveCatalogId: opts.saveCatalogId,
        hintId: opts.hintId,
        getSupplierId: () => supSelect.value
      });

      const refreshParts = () => {
        if (customWrap) customWrap.classList.add("hidden");
        customInput.value = "";
        controller?.refresh(supSelect.value);
      };

      supSelect.addEventListener("change", refreshParts);
      refreshParts();

      return {
        getSelectedSupplierId() {
          return supSelect.value;
        },
        getSelectedSupplierLabel() {
          return supSelect.options[supSelect.selectedIndex]?.text || supSelect.value;
        },
        resolvePart() {
          return controller ? controller.resolvePartValue(supSelect.value) : { partNo: customInput.value.trim().toUpperCase(), isManual: true };
        },
        refresh: refreshParts
      };
    }
  };
})();
