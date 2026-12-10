const ORDER_HEADERS = [
  "id",
  "code",
  "clientName",
  "contactPlatform",
  "contactHandle",
  "style",
  "crop",
  "background",
  "addons",
  "currency",
  "estimatedTotal",
  "dpAmount",
  "referenceLink",
  "notes",
  "status",
  "createdAt",
  "updatedAt",
];

const DEFAULT_SETTINGS = [
  ["key", "value"],
  ["status", "OPEN"],
  ["slotsAvailable", 4],
  ["maxSlots", 5],
  ["announcement", "Batch Open — Estimasi pengerjaan 3 hari – 5 minggu sesuai antrian."],
];

function ensureSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  let ordersSheet = ss.getSheetByName("Orders");
  if (!ordersSheet) {
    ordersSheet = ss.insertSheet("Orders");
  }
  if (ordersSheet.getLastRow() === 0) {
    ordersSheet.appendRow(ORDER_HEADERS);
    ordersSheet.getRange(1, 1, 1, ORDER_HEADERS.length).setFontWeight("bold");
  }

  let settingsSheet = ss.getSheetByName("Settings");
  if (!settingsSheet) {
    settingsSheet = ss.insertSheet("Settings");
  }
  if (settingsSheet.getLastRow() === 0) {
    settingsSheet.getRange(1, 1, DEFAULT_SETTINGS.length, 2).setValues(DEFAULT_SETTINGS);
    settingsSheet.getRange(1, 1, 1, 2).setFontWeight("bold");
  }

  return { ordersSheet, settingsSheet };
}

function setupSheets() {
  ensureSheets();
}

function readAllData() {
  const { ordersSheet, settingsSheet } = ensureSheets();

  // Read Settings
  const settingsRows = settingsSheet.getDataRange().getValues();
  const settingsMap = {};
  for (let i = 1; i < settingsRows.length; i++) {
    const k = String(settingsRows[i][0] || "").trim();
    if (k) settingsMap[k] = settingsRows[i][1];
  }
  const settings = {
    status: String(settingsMap.status || "OPEN"),
    slotsAvailable: Number(settingsMap.slotsAvailable ?? 4),
    maxSlots: Number(settingsMap.maxSlots ?? 5),
    announcement: String(settingsMap.announcement || ""),
  };

  // Read Orders
  const orderRows = ordersSheet.getDataRange().getValues();
  const orders = [];
  for (let i = 1; i < orderRows.length; i++) {
    const row = orderRows[i];
    if (!row[0]) continue;
    let addons = [];
    try {
      addons = row[8] ? JSON.parse(String(row[8])) : [];
    } catch {
      addons = String(row[8] || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
    orders.push({
      id: String(row[0]),
      code: String(row[1]),
      clientName: String(row[2]),
      contactPlatform: String(row[3]),
      contactHandle: String(row[4]),
      style: String(row[5]),
      crop: String(row[6]),
      background: String(row[7]),
      addons: Array.isArray(addons) ? addons : [],
      currency: String(row[9]) === "USD" ? "USD" : "IDR",
      estimatedTotal: Number(row[10]) || 0,
      dpAmount: Number(row[11]) || 0,
      referenceLink: String(row[12] || ""),
      notes: String(row[13] || ""),
      status: String(row[14] || "WAITING_DP"),
      createdAt: String(row[15] || ""),
      updatedAt: String(row[16] || ""),
    });
  }

  // Newest first
  orders.reverse();
  return { settings, orders };
}

function jsonOutput(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doGet() {
  const data = readAllData();
  return jsonOutput(data);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const body = JSON.parse(e.postData.contents);
    const action = body.action;
    const { ordersSheet, settingsSheet } = ensureSheets();

    if (action === "createOrder") {
      const o = body.order;
      ordersSheet.appendRow([
        o.id,
        o.code,
        o.clientName,
        o.contactPlatform,
        o.contactHandle,
        o.style,
        o.crop,
        o.background,
        JSON.stringify(o.addons || []),
        o.currency,
        o.estimatedTotal,
        o.dpAmount,
        o.referenceLink,
        o.notes,
        o.status,
        o.createdAt,
        o.updatedAt,
      ]);
      return jsonOutput(readAllData());
    }

    if (action === "updateOrderStatus") {
      const rows = ordersSheet.getDataRange().getValues();
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i][0]) === String(body.orderId)) {
          ordersSheet.getRange(i + 1, 15).setValue(body.status);
          ordersSheet.getRange(i + 1, 17).setValue(new Date().toISOString());
          break;
        }
      }
      return jsonOutput(readAllData());
    }

    if (action === "deleteOrder") {
      const rows = ordersSheet.getDataRange().getValues();
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i][0]) === String(body.orderId)) {
          ordersSheet.deleteRow(i + 1);
          break;
        }
      }
      return jsonOutput(readAllData());
    }

    if (action === "updateSettings") {
      const s = body.settings;
      const rows = settingsSheet.getDataRange().getValues();
      const updates = {
        status: s.status,
        slotsAvailable: s.slotsAvailable,
        maxSlots: s.maxSlots,
        announcement: s.announcement,
      };
      for (const [k, v] of Object.entries(updates)) {
        let found = false;
        for (let i = 1; i < rows.length; i++) {
          if (String(rows[i][0]).trim() === k) {
            settingsSheet.getRange(i + 1, 2).setValue(v);
            found = true;
            break;
          }
        }
        if (!found) {
          settingsSheet.appendRow([k, v]);
        }
      }
      return jsonOutput(readAllData());
    }

    return jsonOutput({ error: "Unknown action" });
  } finally {
    lock.releaseLock();
  }
}

