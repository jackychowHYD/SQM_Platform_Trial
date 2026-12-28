(function () {
  const PARTS_CACHE_KEY = "HYD_SQM_SUPPLIER_PARTS_V1";

  const SEED_PARTS = {
  "SUP-001": [
    {
      "partNo": "HYD-M8821",
      "partNameEn": "CNC Aluminum Housing",
      "partNameZh": "CNC 鋁合金外殼",
      "rev": "Rev.C",
      "uom": "pcs"
    },
    {
      "partNo": "HYD-M8845",
      "partNameEn": "Stamped Steel Bracket",
      "partNameZh": "沖壓鋼支架",
      "rev": "Rev.A",
      "uom": "pcs"
    },
    {
      "partNo": "HYD-M8902",
      "partNameEn": "Anodized Heat Sink",
      "partNameZh": "陽極散熱片",
      "rev": "Rev.B",
      "uom": "pcs"
    },
    {
      "partNo": "HYD-M8930",
      "partNameEn": "Stainless Steel Shaft & Fastener Set",
      "partNameZh": "不鏽鋼轉軸及緊固件",
      "rev": "Rev.A",
      "uom": "pcs"
    }
  ],
  "SUP-002": [
    {
      "partNo": "HYD-EC101",
      "partNameEn": "SMD Chip Resistor (0603 / 0805)",
      "partNameZh": "貼片電阻",
      "rev": "Rev.A",
      "uom": "pcs"
    },
    {
      "partNo": "HYD-EC204",
      "partNameEn": "MLCC Ceramic & Electrolytic Capacitor",
      "partNameZh": "貼片陶瓷及電解電容",
      "rev": "Rev.B",
      "uom": "pcs"
    },
    {
      "partNo": "HYD-EC308",
      "partNameEn": "Schottky & Zener Diode",
      "partNameZh": "肖特基及穩壓二極管",
      "rev": "Rev.A",
      "uom": "pcs"
    },
    {
      "partNo": "HYD-EC412",
      "partNameEn": "Power MOSFET & Voltage Regulator IC",
      "partNameZh": "功率場效應管及穩壓IC",
      "rev": "Rev.C",
      "uom": "pcs"
    }
  ],
  "SUP-003": [
    {
      "partNo": "HYD-PCB101",
      "partNameEn": "Single-Sided FR-4 PCB",
      "partNameZh": "單面FR-4線路板",
      "rev": "Rev.B",
      "uom": "pcs"
    },
    {
      "partNo": "HYD-PCB202",
      "partNameEn": "Double-Sided PTH PCB (HASL / ENIG)",
      "partNameZh": "雙面沉金/噴錫線路板",
      "rev": "Rev.D",
      "uom": "pcs"
    },
    {
      "partNo": "HYD-PCB215",
      "partNameEn": "Double-Sided Aluminum Base LED PCB",
      "partNameZh": "雙面鋁基板線路板",
      "rev": "Rev.A",
      "uom": "pcs"
    }
  ],
  "SUP-004": [
    {
      "partNo": "HYD-EM105",
      "partNameEn": "High-Frequency Switching Transformer",
      "partNameZh": "高頻開關變壓器",
      "rev": "Rev.C",
      "uom": "pcs"
    },
    {
      "partNo": "HYD-EM210",
      "partNameEn": "Toroidal Choke Coil",
      "partNameZh": "環形扼流線圈",
      "rev": "Rev.B",
      "uom": "pcs"
    },
    {
      "partNo": "HYD-EM318",
      "partNameEn": "Shielded Power Inductor",
      "partNameZh": "屏蔽功率電感",
      "rev": "Rev.A",
      "uom": "pcs"
    }
  ],
  "SUP-005": [
    {
      "partNo": "HYD-PK101",
      "partNameEn": "Color Printed Retail Display Box",
      "partNameZh": "彩印展示彩盒",
      "rev": "Rev.B",
      "uom": "pcs"
    },
    {
      "partNo": "HYD-PK204",
      "partNameEn": "Thermoformed PET Blister Box / Tray",
      "partNameZh": "吸塑泡殼包裝盒",
      "rev": "Rev.A",
      "uom": "pcs"
    },
    {
      "partNo": "HYD-PK309",
      "partNameEn": "Corrugated Master Carton & Insert",
      "partNameZh": "瓦楞外箱及內襯",
      "rev": "Rev.A",
      "uom": "pcs"
    }
  ]
};

  let partsMap = {};

  function cloneSeed() {
    return JSON.parse(JSON.stringify(SEED_PARTS));
  }

  function normalizePart(p = {}) {
    const partNo = String(p.partNo || p.part_no || p.Part_No || p.code || "").trim().toUpperCase();
    const partNameEn = String(p.partNameEn || p.part_name_en || p.nameEn || p.name || "").trim();
    const partNameZh = String(p.partNameZh || p.part_name_zh || p.nameZh || "").trim();
    const rev = String(p.rev || p.revision || "Rev.A").trim();
    const uom = String(p.uom || p.unit || "pcs").trim();
    return { partNo, partNameEn, partNameZh, rev, uom };
  }

  function normalizeMap(rawMap = {}) {
    const out = {};
    Object.keys(rawMap || {}).forEach((sid) => {
      const key = String(sid || "").trim().toUpperCase();
      if (!key) return;
      const list = Array.isArray(rawMap[sid]) ? rawMap[sid] : [];
      out[key] = list.map(normalizePart).filter((item) => item.partNo);
    });
    return out;
  }

  function loadCached() {
    try {
      const raw = localStorage.getItem(PARTS_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return normalizeMap(parsed.supplierParts || parsed);
    } catch (_) {
      return null;
    }
  }

  function saveCache() {
    localStorage.setItem(
      PARTS_CACHE_KEY,
      JSON.stringify({ updatedAt: new Date().toISOString(), supplierParts: partsMap })
    );
  }

  async function initParts() {
    partsMap = cloneSeed();
    try {
      const res = await fetch("supplier_parts.json", { cache: "no-store" });
      if (res.ok) {
        const data = JSON.parse(await res.text());
        const normalized = normalizeMap(data.supplierParts || data);
        if (Object.keys(normalized).length) {
          partsMap = { ...partsMap, ...normalized };
        }
      }
    } catch (_) {}

    const cached = loadCached();
    if (cached && Object.keys(cached).length) {
      partsMap = { ...partsMap, ...cached };
    }
    return partsMap;
  }

  function getPartsForSupplier(supplierId) {
    const key = String(supplierId || "").trim().toUpperCase();
    return Array.isArray(partsMap[key]) ? partsMap[key] : [];
  }

  function addOrUpdatePart(supplierId, partObj, saveToCatalog = false) {
    const key = String(supplierId || "").trim().toUpperCase();
    const norm = normalizePart(partObj);
    if (!key || !norm.partNo) return null;
    if (!Array.isArray(partsMap[key])) partsMap[key] = [];
    const idx = partsMap[key].findIndex((p) => p.partNo === norm.partNo);
    if (idx >= 0) {
      partsMap[key][idx] = { ...partsMap[key][idx], ...norm };
    } else {
      partsMap[key].push(norm);
    }
    if (saveToCatalog) saveCache();
    return norm;
  }

  function bindPartSelector(opts = {}) {
    const selectEl = document.getElementById(opts.selectId);
    const customWrapEl = document.getElementById(opts.customWrapId);
    const customInputEl = document.getElementById(opts.customInputId);
    const saveCatalogEl = opts.saveCatalogId ? document.getElementById(opts.saveCatalogId) : null;
    const hintEl = opts.hintId ? document.getElementById(opts.hintId) : null;
    if (!selectEl || !customInputEl) return null;

    function renderOptions(supplierId) {
      const list = getPartsForSupplier(supplierId);
      const prev = selectEl.value;
      const options = list.map((p) => {
        const label = `${p.partNo} — ${p.partNameEn}${p.partNameZh ? " " + p.partNameZh : ""} (${p.rev})`;
        return `<option value="${p.partNo}">${label}</option>`;
      });
      options.push(`<option value="__CUSTOM__">+ Manual Entry / Not in List 手動輸入新料號</option>`);
      selectEl.innerHTML = options.join("");
      if (prev && Array.from(selectEl.options).some((o) => o.value === prev)) {
        selectEl.value = prev;
      }
      syncCustomVisibility();
    }

    function syncCustomVisibility() {
      const isCustom = selectEl.value === "__CUSTOM__" || selectEl.options.length === 1;
      if (customWrapEl) {
        customWrapEl.classList.toggle("hidden", !isCustom);
      }
      customInputEl.required = isCustom;
      if (hintEl) {
        const sid = opts.getSupplierId ? opts.getSupplierId() : "";
        const count = getPartsForSupplier(sid).length;
        hintEl.textContent = isCustom
          ? "Manual override active: enter the Part No. / Rev directly below."
          : `${count} approved part(s) loaded for ${sid || "supplier"}. Choose "+ Manual Entry" if missing.`;
      }
    }

    selectEl.addEventListener("change", syncCustomVisibility);

    return {
      refresh(supplierId) {
        renderOptions(supplierId);
      },
      resolvePartValue(supplierId) {
        const isCustom = selectEl.value === "__CUSTOM__";
        const rawVal = isCustom ? customInputEl.value.trim() : selectEl.value.trim();
        const normalizedPart = rawVal.toUpperCase();
        const shouldSave = Boolean(isCustom && normalizedPart && saveCatalogEl && saveCatalogEl.checked);
        if (shouldSave && supplierId) {
          addOrUpdatePart(
            supplierId,
            {
              partNo: normalizedPart,
              partNameEn: opts.getPartNameEn ? opts.getPartNameEn() : "Manual Entry Part",
              partNameZh: opts.getPartNameZh ? opts.getPartNameZh() : "",
              rev: opts.getRev ? opts.getRev() : "Rev.A"
            },
            true
          );
          renderOptions(supplierId);
          selectEl.value = normalizedPart;
          syncCustomVisibility();
        }
        return {
          partNo: normalizedPart,
          isManual: isCustom,
          savedToCatalog: shouldSave
        };
      }
    };
  }

  function exportPartsJson() {
    const blob = new Blob(
      [JSON.stringify({ updatedAt: new Date().toISOString(), supplierParts: partsMap }, null, 2)],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "supplier_parts.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  window.HYD_SUPPLIER_PARTS = {
    init: initParts,
    getPartsForSupplier,
    addOrUpdatePart,
    bindPartSelector,
    exportJson: exportPartsJson
  };
})();
