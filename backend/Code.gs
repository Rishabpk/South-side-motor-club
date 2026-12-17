// Southside Motor Club backend. Paste into Extensions > Apps Script in your Google Sheet.
//
// Sheet tabs and header rows (row 1, exactly as written):
//   Events:       title | kind | when | where | price | url | show | image
//   Applications: time | id | name | phone | car | area | mods | photos | status | message
//   Garage:       time | car | owner | color | note | approved
//   Bookings:     time | code | event | tickets | name | phone | total | paid | checked_in   (only needed if you turn ticketing on)
//
// Admin code: Project Settings (gear icon) > Script properties > Add property
//   Name: ADMIN_CODE     Value: a long code only the admins know (12+ characters)
// Event photos are saved to a Google Drive folder called "Southside event photos" (created automatically).
// After pasting this file, use Deploy > Manage deployments > Edit > New version. Google will ask you to allow Drive access once.

var PUBLIC_TABS = { booking: "Bookings", apply: "Applications", ride: "Garage" };
// Columns an admin is allowed to change, per tab.
var EDITABLE = { Applications: ["status", "message"], Garage: ["approved"], Events: ["show"], Bookings: ["paid", "checked_in"] };

function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  if (d.type === "admin") return admin(d);

  var name = PUBLIC_TABS[d.type];
  if (!name || !Array.isArray(d.row)) return out("bad request");
  var sh = SpreadsheetApp.getActive().getSheetByName(name);
  sh.appendRow([new Date()].concat(d.row.slice(0, 8).map(clean)));
  return out("ok");
}

function doGet(e) {
  var action = e.parameter.action || "events";
  var ss = SpreadsheetApp.getActive();
  if (action === "events") {
    return json(rows(ss.getSheetByName("Events")).filter(function (r) { return String(r.show).toLowerCase() !== "no"; }));
  }
  if (action === "garage") {
    return json(rows(ss.getSheetByName("Garage")).filter(function (r) {
      return String(r.approved).toLowerCase() === "yes";
    }).map(function (r) { return { car: r.car, owner: r.owner, color: r.color, note: r.note }; }));
  }
  if (action === "status") {
    var id = String(e.parameter.id || "").toUpperCase();
    var hit = rows(ss.getSheetByName("Applications")).filter(function (r) { return String(r.id).toUpperCase() === id; })[0];
    return json(hit ? { status: String(hit.status || "pending").toLowerCase(), message: hit.message || "" } : { status: "unknown" });
  }
  return json([]);
}

// ---------- admin ----------
function admin(d) {
  var code = PropertiesService.getScriptProperties().getProperty("ADMIN_CODE");
  if (!code || String(d.code) !== code) {
    Utilities.sleep(1500); // slows down code guessing
    return json({ error: "auth" });
  }
  if (d.op === "login") return json({ ok: true });

  var ss = SpreadsheetApp.getActive();
  if (d.op === "uploadImage") {
    var m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(String(d.data || ""));
    if (!m || m[2].length > 4000000) return json({ error: "bad image" });
    var blob = Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], "event-" + Date.now() + ".jpg");
    var file = imageFolder().createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    audit(ss, d, "photo " + file.getId());
    return json({ ok: true, url: "https://lh3.googleusercontent.com/d/" + file.getId() + "=w1200" });
  }

  if (d.op === "addEvent") {
    var v = d.values || {};
    ss.getSheetByName("Events").appendRow([clean(v.title), clean(v.kind), clean(v.when), clean(v.where), Number(v.price) || 0, clean(v.url), "yes", clean(v.image)]);
    audit(ss, d, "");
    return json({ ok: true });
  }

  var tab = String(d.tab || "");
  if (!EDITABLE[tab]) return json({ error: "bad tab" });
  var sh = ss.getSheetByName(tab);
  var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);

  if (d.op === "list") {
    var list = [];
    sh.getDataRange().getValues().slice(1).forEach(function (r, i) {
      if (r[0] === "") return;
      var o = { _row: i + 2 };
      head.forEach(function (k, j) { o[k] = r[j]; });
      list.push(o);
    });
    return json({ ok: true, rows: list.reverse() });
  }

  if (d.op === "update") {
    var row = Number(d.row);
    if (!(row >= 2 && row <= sh.getLastRow())) return json({ error: "bad row" });
    Object.keys(d.values || {}).forEach(function (k) {
      var col = head.indexOf(k);
      if (col > -1 && EDITABLE[tab].indexOf(k) > -1) sh.getRange(row, col + 1).setValue(clean(d.values[k]));
    });
    audit(ss, d, tab + " row " + row);
    return json({ ok: true });
  }
  return json({ error: "bad op" });
}

// Every admin change is logged with the admin's name in a "Log" tab (created automatically).
function imageFolder() {
  var found = DriveApp.getFoldersByName("Southside event photos");
  return found.hasNext() ? found.next() : DriveApp.createFolder("Southside event photos");
}

function audit(ss, d, what) {
  var log = ss.getSheetByName("Log") || ss.insertSheet("Log");
  log.appendRow([new Date(), clean(d.name), d.op, what, JSON.stringify(d.values || {}).slice(0, 200)]);
}

// ---------- helpers ----------
// Stops text like =HYPERLINK(...) from running as a formula in your sheet.
function clean(v) {
  v = String(v == null ? "" : v).slice(0, 300);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}
function rows(sh) {
  var v = sh.getDataRange().getValues();
  var head = v.shift().map(String);
  return v.filter(function (r) { return r[0] !== ""; }).map(function (r) {
    var o = {};
    head.forEach(function (k, i) { o[k] = r[i]; });
    return o;
  });
}
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function out(t) { return ContentService.createTextOutput(t); }
