// Southside Motor Club backend. Paste into Extensions > Apps Script in your Google Sheet.
//
// Sheet tabs and header rows (row 1, exactly as written):
//   Events:       title | kind | when | where | price | url | show | image | video | description
//   Applications: time | id | name | phone | car | area | mods | photos | status | message
//   Garage:       time | car | owner | color | note | approved
//   Bookings:     time | code | event | tickets | name | phone | total | paid | checked_in
//
// After pasting this file, use Deploy > Manage deployments > Edit > New version.

var PUBLIC_TABS = { booking: "Bookings", apply: "Applications", ride: "Garage" };
var EDITABLE = { Applications: ["status", "message"], Garage: ["approved"], Events: ["show"], Bookings: ["paid", "checked_in"] };

function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  if (d.type === "admin") return admin(d);

  if (d.type === "updateApply") {
    var shApp = SpreadsheetApp.getActive().getSheetByName("Applications");
    var data = shApp.getDataRange().getValues();
    var head = data[0].map(String);
    var idCol = head.indexOf("id");
    var targetId = String(d.id || "").toUpperCase();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][idCol]).toUpperCase() === targetId) {
        var vals = d.values || {};
        Object.keys(vals).forEach(function (k) {
          var col = head.indexOf(k);
          if (col > -1) shApp.getRange(i + 1, col + 1).setValue(clean(vals[k]));
        });
        var statusCol = head.indexOf("status");
        if (statusCol > -1) shApp.getRange(i + 1, statusCol + 1).setValue("pending");
        return out("ok");
      }
    }
    return out("not found");
  }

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
    var phone = String(e.parameter.phone || "").replace(/\D/g, "");
    var allApps = rows(ss.getSheetByName("Applications"));
    var hit = allApps.filter(function (r) {
      if (id && String(r.id).toUpperCase() === id) return true;
      if (phone && String(r.phone || "").replace(/\D/g, "").slice(-10) === phone.slice(-10)) return true;
      return false;
    }).pop();
    return json(hit ? { status: String(hit.status || "pending").toLowerCase(), message: hit.message || "", record: hit } : { status: "unknown" });
  }
  return json([]);
}
// ---------- admin ----------
function admin(d) {
  var code = PropertiesService.getScriptProperties().getProperty("ADMIN_CODE");
  if (!code || String(d.code) !== code) {
    Utilities.sleep(1500);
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
    return json({ ok: true, url: "https://googleusercontent.com" + file.getId() + "=w1200" });
  }

  if (d.op === "uploadVideo") {
    var vm = /^data:(video\/(?:mp4|webm|quicktime));base64,(.+)$/.exec(String(d.data || ""));
    if (!vm || vm[2].length > 28000000) return json({ error: "bad video" });
    var ext = vm[1] === "video/webm" ? ".webm" : (vm[1] === "video/quicktime" ? ".mov" : ".mp4");
    var vBlob = Utilities.newBlob(Utilities.base64Decode(vm[2]), vm[1], "event-video-" + Date.now() + ext);
    var vFile = imageFolder().createFile(vBlob);
    vFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    audit(ss, d, "video " + vFile.getId());
    return json({ ok: true, url: "https://google.com" + vFile.getId() });
  }

  if (d.op === "addEvent") {
    var v = d.values || {};
    ss.getSheetByName("Events").appendRow([
      clean(v.title),
      clean(v.kind),
      clean(v.when),
      clean(v.where),
      Number(v.price) || 0,
      clean(v.url),
      "yes",
      clean(v.image),
      clean(v.video),
      clean(v.description)
    ]);
    audit(ss, d, "");
    return json({ ok: true });
  }
  if (d.op === "updateEvent") {
    var evSh = ss.getSheetByName("Events");
    var evRow = Number(d.row);
    if (!(evRow >= 2 && evRow <= evSh.getLastRow())) return json({ error: "bad row" });
    var evHead = evSh.getRange(1, 1, 1, evSh.getLastColumn()).getValues()[0].map(String);
    var titleCol = evHead.indexOf("title");
    if (titleCol > -1 && d.expect && String(evSh.getRange(evRow, titleCol + 1).getValue()) !== String(d.expect)) {
      return json({ error: "changed" });
    }
    var uv = d.values || {};
    Object.keys(uv).forEach(function (k) {
      var col = evHead.indexOf(k);
      if (col > -1) evSh.getRange(evRow, col + 1).setValue(k === "price" ? (Number(uv[k]) || 0) : clean(uv[k]));
    });
    audit(ss, d, "edit row " + evRow);
    return json({ ok: true });
  }

  if (d.op === "deleteEvent") {
    var delSh = ss.getSheetByName("Events");
    var delRow = Number(d.row);
    if (!(delRow >= 2 && delRow <= delSh.getLastRow())) return json({ error: "bad row" });
    delSh.deleteRow(delRow);
    audit(ss, d, "delete row " + delRow);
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

function imageFolder() {
  var found = DriveApp.getFoldersByName("Southside event photos");
  return found.hasNext() ? found.next() : DriveApp.createFolder("Southside event photos");
}

function audit(ss, d, what) {
  var log = ss.getSheetByName("Log") || ss.insertSheet("Log");
  log.appendRow([new Date(), clean(d.name), d.op, what, JSON.stringify(d.values || {}).slice(0, 200)]);
}

// ---------- helpers ----------
function clean(v) {
  v = String(v == null ? "" : v).slice(0, 5000);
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
