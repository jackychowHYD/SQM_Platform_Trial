import json
import os
from datetime import datetime, timedelta, timezone
import openpyxl

HKT = timezone(timedelta(hours=8))

IQC_FILE = "HYD_IQC_Inspection_2026.xlsx"
AUDIT_FILE = "HYD_OnSite_Audit_2026.xlsx"
PROD_FILE = "HYD_Production_QC_CustomerReturn_2026.xlsx"
DB_FILE = "sqm_db.json"

DEFAULT_SUPPLIERS = [
    {"id": "SUP-001", "name": "Shenzhen Precision Metal Co., Ltd. 深圳精密五金有限公司", "category": "CNC & Stamping 五金沖壓", "tier": "Strategic 策略夥伴", "baseAudit": 92},
    {"id": "SUP-002", "name": "Dongguan Apex Electronics Ltd. 東莞頂尖電子有限公司", "category": "PCBA & Harness 電路板組裝", "tier": "Approved 合格供應商", "baseAudit": 86},
    {"id": "SUP-003", "name": "Ningbo SinoPlast Molding Corp. 寧波華塑射出成型公司", "category": "Injection Molding 精密射出", "tier": "Conditional 條件合格", "baseAudit": 74},
    {"id": "SUP-004", "name": "Suzhou OptoTech Components 蘇州光電元件科技", "category": "Optical & Sensors 光學感測", "tier": "Strategic 策略夥伴", "baseAudit": 95},
    {"id": "SUP-005", "name": "Huizhou EverBright Packaging 惠州永輝包裝材料廠", "category": "Cartons & Labels 包材標籤", "tier": "Approved 合格供應商", "baseAudit": 81}
]

def to_date_str(val):
    if val is None:
        return ""
    if isinstance(val, datetime):
        return val.strftime("%Y-%m-%d")
    return str(val).strip()[:10]

def to_int(val, default=0):
    try:
        if val is None or str(val).strip() == "":
            return default
        return int(float(val))
    except Exception:
        return default

def load_existing_db():
    if os.path.exists(DB_FILE):
        with open(DB_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return {
        "role": "QM",
        "loggedIn": True,
        "userId": "HYD-QM01",
        "users": [],
        "suppliers": DEFAULT_SUPPLIERS,
        "events": [],
        "audits": [],
        "scars": [],
        "rtvs": [],
        "docs": [],
        "comms": []
    }

def parse_iqc_and_prod(db):
    events = []
    existing_scars = {s["id"]: s for s in db.get("scars", [])}
    existing_rtvs = {r["rtvNo"]: r for r in db.get("rtvs", [])}
    supplier_ids = [s["id"] for s in db.get("suppliers", DEFAULT_SUPPLIERS)]

    evt_counter = 1001

    # 1. Parse IQC Excel
    if os.path.exists(IQC_FILE):
        wb = openpyxl.load_workbook(IQC_FILE, data_only=True)
        for sid in supplier_ids:
            if sid not in wb.sheetnames:
                continue
            ws = wb[sid]
            for row in ws.iter_rows(min_row=5, values_only=True):
                date_val = to_date_str(row[0])
                if not date_val:
                    continue
                qcr_no = str(row[2] or f"QCR-2026-{evt_counter}").strip()
                part_no = str(row[3] or "N/A").strip()
                lot_qty = to_int(row[5], 0)
                defect_qty = to_int(row[6], 0)
                category = str(row[7] or ("None 無異常" if defect_qty == 0 else "Dimensional 尺寸超差")).strip()
                verdict_raw = str(row[8] or "").strip()
                verdict = verdict_raw if verdict_raw in ("Pass", "Fail") else ("Fail" if defect_qty > 0 else "Pass")
                scar_rtv = str(row[9] or "N/A").strip()
                notes = str(row[11] or "").strip()

                evt_id = f"EVT-{evt_counter}"
                evt_counter += 1
                events.append({
                    "id": evt_id,
                    "qcReportNo": qcr_no,
                    "date": date_val,
                    "source": "IQC 進料檢驗",
                    "supplier": sid,
                    "part": part_no,
                    "lot": lot_qty,
                    "defect": defect_qty,
                    "category": category,
                    "result": verdict,
                    "notes": notes
                })

                if verdict == "Fail":
                    sync_scar_and_rtv(evt_id, qcr_no, date_val, sid, part_no, defect_qty, scar_rtv, notes, existing_scars, existing_rtvs)

    # 2. Parse Production QC & Customer Return Excel
    if os.path.exists(PROD_FILE):
        wb = openpyxl.load_workbook(PROD_FILE, data_only=True)
        for sid in supplier_ids:
            if sid not in wb.sheetnames:
                continue
            ws = wb[sid]
            for row in ws.iter_rows(min_row=5, values_only=True):
                date_val = to_date_str(row[0])
                if not date_val:
                    continue
                source_val = str(row[2] or "Production QC 產線品管").strip()
                rep_no = str(row[3] or f"PQC-2026-{evt_counter}").strip()
                part_no = str(row[4] or "N/A").strip()
                lot_qty = to_int(row[5], 0)
                defect_qty = to_int(row[6], 0)
                category = str(row[7] or ("None 無異常" if defect_qty == 0 else "Function 功能失效")).strip()
                verdict_raw = str(row[8] or "").strip()
                verdict = verdict_raw if verdict_raw in ("Pass", "Fail") else ("Fail" if defect_qty > 0 else "Pass")
                scar_rtv = str(row[9] or "N/A").strip()
                notes = str(row[11] or "").strip()

                evt_id = f"EVT-{evt_counter}"
                evt_counter += 1
                events.append({
                    "id": evt_id,
                    "qcReportNo": rep_no,
                    "date": date_val,
                    "source": source_val,
                    "supplier": sid,
                    "part": part_no,
                    "lot": lot_qty,
                    "defect": defect_qty,
                    "category": category,
                    "result": verdict,
                    "notes": notes
                })

                if verdict == "Fail":
                    sync_scar_and_rtv(evt_id, rep_no, date_val, sid, part_no, defect_qty, scar_rtv, notes, existing_scars, existing_rtvs)

    events.sort(key=lambda x: x["date"], reverse=True)
    return events, list(existing_scars.values()), list(existing_rtvs.values())

def sync_scar_and_rtv(evt_id, qcr_no, date_val, sid, part_no, defect_qty, scar_rtv, notes, existing_scars, existing_rtvs):
    scar_id = None
    rtv_no = None
    for token in scar_rtv.replace("/", " ").split():
        if token.startswith("SCAR-"):
            scar_id = token
        elif token.startswith("RTV-") or token.startswith("RMA-"):
            rtv_no = token

    if not scar_id:
        scar_id = f"SCAR-{len(existing_scars) + 1:03d}"
    if not rtv_no:
        rtv_no = f"RTV-{201 + len(existing_rtvs)}"

    if scar_id not in existing_scars:
        try:
            due_dt = (datetime.strptime(date_val, "%Y-%m-%d") + timedelta(days=7)).strftime("%Y-%m-%d")
        except Exception:
            due_dt = date_val
        existing_scars[scar_id] = {
            "id": scar_id,
            "linked": f"{evt_id} ({qcr_no}) / {rtv_no}",
            "supplier": sid,
            "issueDate": date_val,
            "dueDate": due_dt,
            "stage": 2,
            "response": f"Auto-captured from Excel ({qcr_no}): {notes}",
            "status": "Open"
        }

    if rtv_no not in existing_rtvs:
        existing_rtvs[rtv_no] = {
            "rtvNo": rtv_no,
            "linkedEvent": evt_id,
            "supplier": sid,
            "partQty": f"{part_no} / {max(1, defect_qty)} pcs",
            "issueDate": date_val,
            "status": "Pending RMA"
        }

def parse_audits(db):
    audits = []
    supplier_ids = [s["id"] for s in db.get("suppliers", DEFAULT_SUPPLIERS)]
    aud_counter = 301

    if os.path.exists(AUDIT_FILE):
        wb = openpyxl.load_workbook(AUDIT_FILE, data_only=True)
        for sid in supplier_ids:
            if sid not in wb.sheetnames:
                continue
            ws = wb[sid]
            for row in ws.iter_rows(min_row=5, values_only=True):
                date_val = to_date_str(row[0])
                if not date_val:
                    continue
                aud_id = str(row[2] or f"AUD-{aud_counter}").strip()
                aud_type = str(row[3] or "Process Audit 製程稽核").strip()
                score = to_int(row[5], 85)
                major = to_int(row[6], 0)
                minor = to_int(row[7], 0)
                notes = str(row[10] or "").strip()
                aud_counter += 1

                audits.append({
                    "id": aud_id,
                    "date": date_val,
                    "supplier": sid,
                    "type": aud_type,
                    "score": score,
                    "major": major,
                    "minor": minor,
                    "notes": notes
                })

    audits.sort(key=lambda x: x["date"], reverse=True)
    return audits if audits else db.get("audits", [])

def main():
    db = load_existing_db()
    if not db.get("suppliers"):
        db["suppliers"] = DEFAULT_SUPPLIERS

    events, scars, rtvs = parse_iqc_and_prod(db)
    audits = parse_audits(db)

    if events:
        db["events"] = events
    db["scars"] = sorted(scars, key=lambda x: x["id"], reverse=True)
    db["rtvs"] = sorted(rtvs, key=lambda x: x["rtvNo"], reverse=True)
    if audits:
        db["audits"] = audits

    db["lastUpdated"] = datetime.now(HKT).strftime("%Y-%m-%dT%H:%M:%S+08:00")
    db["lastExcelSync"] = datetime.now(HKT).strftime("%Y-%m-%d %H:%M HKT")

    with open(DB_FILE, "w", encoding="utf-8") as f:
        json.dump(db, f, ensure_ascii=False, indent=2)

    print(f"[{db['lastExcelSync']}] Synced {len(db['events'])} events, {len(db['audits'])} audits, {len(db['scars'])} SCARs.")

if __name__ == "__main__":
    main()
