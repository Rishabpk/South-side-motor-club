// Southside Motor Club backend. Paste into Extensions > Apps Script in your Google Sheet.
//
// Sheet tabs and header rows (row 1, exactly as written):
//   Events:       title | kind | when | where | price | url | show | image | video | description
//   Applications: time | id | name | phone | car | area | mods | photos | status | message | pin (added automatically)
//   Forgotten PIN: type a new 4-digit number in that member's pin cell.
//   Garage:       time | car | owner | color | note | approved | image | app (added automatically)
//   Bookings:     time | code | event | tickets | name | phone | total | paid | checked_in
//   Settings:     key | value   (made automatically the first time you change the hero video)
//   Gallery:      time | type | album | date | image | credits (added automatically)   (made automatically with the first photo upload)
//
// After pasting this file, use Deploy > Manage deployments > Edit > New version.

var PUBLIC_TABS = { booking: "Bookings", apply: "Applications" }; // the Garage is admin-only
var APPLICANT_FIELDS = ["name", "phone", "car", "area", "mods", "photos"]; // what applicants may change
var EDITABLE = {
  Applications: ["status", "message"],
  Garage: ["car", "owner", "color", "note", "approved", "image"],
  Events: ["show"],
  Bookings: ["paid", "checked_in"]
};

function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  if (d.type === "admin") return admin(d);

  if (d.type === "profile") {
    var found = findProfile(d);
    if (found === "locked") return json({ status: "locked" });
    if (!found) return json({ status: "unknown" });
    var hit = found.record;
    var record = { id: hit.id };
    APPLICANT_FIELDS.forEach(function (k) { record[k] = hit[k]; });
    return json({ status: String(hit.status || "pending").toLowerCase(), record: record, hasPin: String(hit.pin || "") !== "" });
  }

  if (d.type === "updateApply") {
    var payload = d.row || d;
    var mine = findProfile(payload, payload.id);
    if (!mine || mine === "locked") return out("not found");
    var shApp = mine.sheet;
    var head = mine.head;
    var vals = payload.values || {};
    APPLICANT_FIELDS.forEach(function (k) {
      var col = head.indexOf(k);
      if (col > -1 && vals[k] !== undefined) shApp.getRange(mine.row, col + 1).setValue(clean(vals[k]));
    });
    var statusCol = head.indexOf("status");
    if (statusCol > -1) shApp.getRange(mine.row, statusCol + 1).setValue("pending");
    if (String(mine.record.pin || "") === "") savePin(shApp, mine.row, mine.record.id, payload.newPin);
    return out("ok");
  }

  if (d.type === "apply") return addApplication(d);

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
  if (action === "hero") return json({ url: getSetting(ss, "heroVideo") });
  if (action === "gallery") {
    var saved = avatars(ss);
    return json(galleryRows(ss).map(function (r) {
      var pics = {};
      String(r.credits || "").split(" ").forEach(function (n) { if (saved[n]) pics[n] = saved[n]; });
      return { type: r.type, album: r.album, date: r.date, image: r.image, credits: r.credits || "", avatars: pics };
    }));
  }
  if (action === "garage") {
    return json(rows(ss.getSheetByName("Garage")).filter(function (r) {
      return String(r.approved).toLowerCase() === "yes";
    }).map(function (r) {
      return { car: r.car, owner: r.owner, color: r.color, note: r.note, image: r.image || "" };
    }));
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
  if (d.op === "setHero") {
    var hero = String(d.url || ""); // empty = back to the video built into the website
    if (hero && hero.indexOf("https://res.cloudinary.com/") !== 0) return json({ error: "bad url" });
    setSetting(ss, "heroVideo", hero);
    audit(ss, d, "hero video " + (hero || "reset"));
    return json({ ok: true });
  }
  if (d.op === "listPhotos") return json({ ok: true, rows: galleryRows(ss), avatars: avatars(ss) });

  if (d.op === "setAvatar") {
    var who = String(d.username || "");
    var pic = String(d.url || "");
    if (!/^[a-z0-9._]{1,30}$/.test(who) || pic.indexOf("https://res.cloudinary.com/") !== 0) return json({ error: "bad photos" });
    setSetting(ss, "avatar:" + who, pic);
    audit(ss, d, "photo for " + who);
    return json({ ok: true, avatar: true });
  }

  if (d.op === "addPhotos") {
    var urls = (Array.isArray(d.urls) ? d.urls : []).filter(function (u) { return String(u).indexOf("https://res.cloudinary.com/") === 0; });
    var album = String(d.album || "").trim().slice(0, 80);
    if (!urls.length || !album || !/^\d{4}-\d\d-\d\d$/.test(d.date) || (d.kind !== "Drive" && d.kind !== "Meet")) return json({ error: "bad photos" });
    var gal = ss.getSheetByName("Gallery");
    if (!gal) { gal = ss.insertSheet("Gallery"); gal.appendRow(["time", "type", "album", "date", "image"]); }
    // The leading ' keeps names like "20 Dec" and the date as plain text in the sheet.
    var col = creditsColumn(gal);
    urls.forEach(function (u) {
      gal.appendRow([new Date(), d.kind, "'" + album, "'" + d.date, u]);
      gal.getRange(gal.getLastRow(), col).setValue(cleanCredits(d.credits));
    });
    audit(ss, d, urls.length + " photos to " + album);
    return json({ ok: true, credits: true });
  }

  if (d.op === "setCredits") {
    var cSh = ss.getSheetByName("Gallery");
    if (!cSh || !Array.isArray(d.urls)) return json({ error: "bad photos" });
    var cCol = creditsColumn(cSh);
    var cData = cSh.getDataRange().getValues();
    var cImg = cData[0].indexOf("image");
    for (var c = 1; c < cData.length; c++) {
      if (d.urls.indexOf(cData[c][cImg]) > -1) cSh.getRange(c + 1, cCol).setValue(cleanCredits(d.credits));
    }
    audit(ss, d, "credits " + cleanCredits(d.credits));
    return json({ ok: true, credits: true });
  }

  if (d.op === "deletePhotos") {
    var pSh = ss.getSheetByName("Gallery");
    var gone = Array.isArray(d.urls) ? d.urls : [];
    if (pSh) {
      var all = pSh.getDataRange().getValues();
      var img = all[0].indexOf("image");
      for (var p = all.length - 1; p >= 1; p--) if (gone.indexOf(all[p][img]) > -1) pSh.deleteRow(p + 1);
    }
    audit(ss, d, "removed " + gone.length + " photos");
    return json({ ok: true });
  }
  if (d.op === "uploadImage" || d.op === "uploadMedia") {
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

  if (d.op === "deleteRow") {
    var rDel = Number(d.row);
    if (!(rDel >= 2 && rDel <= sh.getLastRow())) return json({ error: "bad row" });
    sh.deleteRow(rDel);
    audit(ss, d, "delete " + tab + " row " + rDel);
    return json({ ok: true });
  }

  if (d.op === "approveApplication") {
    var aRow = Number(d.row);
    if (!(aRow >= 2 && aRow <= sh.getLastRow())) return json({ error: "bad row" });
    var stCol = head.indexOf("status");
    var msgCol = head.indexOf("message");
    if (stCol > -1) sh.getRange(aRow, stCol + 1).setValue("approved");
    if (msgCol > -1 && d.message !== undefined) sh.getRange(aRow, msgCol + 1).setValue(clean(d.message));

    var gSh = ss.getSheetByName("Garage");
    var gHead = gSh.getRange(1, 1, 1, gSh.getLastColumn()).getValues()[0].map(String);
    var rides = Array.isArray(d.rides) ? d.rides : [];
    // Each garage row remembers its application, so an edited profile replaces its cars instead of adding copies.
    var appId = String(sh.getRange(aRow, head.indexOf("id") + 1).getValue());
    if (gHead.indexOf("app") < 0) {
      gSh.getRange(1, gHead.length + 1).setValue("app");
      gHead.push("app");
    }
    var gData = gSh.getDataRange().getValues();
    var same = function (a, b) { return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase(); };
    var mine = []; // sheet row numbers already belonging to this member
    for (var i = 1; i < gData.length; i++) {
      var g = {};
      gHead.forEach(function (k, j) { g[k] = gData[i][j]; });
      // Rows added before this link existed are recognised by their photo, or by car and owner name.
      var old = !g.app && rides.some(function (r) {
        return (r.image && r.image === g.image) || (same(r.car, g.car) && same(r.owner, g.owner));
      });
      if ((appId && String(g.app) === appId) || old) mine.push(i + 1);
    }

    rides.forEach(function (ride, n) {
      var rowObj = {
        time: new Date(),
        car: clean(ride.car),
        owner: clean(ride.owner),
        color: clean(ride.color || "#c9231f"),
        note: clean(ride.note || ""),
        approved: "yes",
        image: clean(ride.image || ""),
        app: appId
      };
      if (n < mine.length) {
        gHead.forEach(function (colName, cIdx) {
          if (rowObj[colName] !== undefined) gSh.getRange(mine[n], cIdx + 1).setValue(rowObj[colName]);
        });
      } else {
        gSh.appendRow(gHead.map(function (colName) { return rowObj[colName] !== undefined ? rowObj[colName] : ""; }));
      }
    });
    // Cars the member removed (or old copies) leave the garage. Bottom up, so row numbers stay right.
    for (var x = mine.length - 1; rides.length && x >= rides.length; x--) gSh.deleteRow(mine[x]);
    audit(ss, d, "approve row " + aRow);
    return json({ ok: true });
  }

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
// One registration per phone number. `check: true` only asks, so photos aren't uploaded for nothing.
function addApplication(d) {
  var phone = last10(d.check ? d.phone : d.row && d.row[2]);
  if (phone.length !== 10) return out("bad request");
  var lock = LockService.getScriptLock();
  lock.waitLock(10000); // stops two quick taps creating two rows
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName("Applications");
    var data = sh.getDataRange().getValues();
    var col = data[0].map(String).indexOf("phone");
    if (data.slice(1).some(function (r) { return last10(r[col]) === phone; })) return out("exists");
    if (d.check) return out("ok");
    sh.appendRow([new Date()].concat(d.row.slice(0, 8).map(clean)));
    savePin(sh, sh.getLastRow(), d.row[0], d.pin);
    return out("ok");
  } finally {
    lock.releaseLock();
  }
}

function last10(p) { return String(p || "").replace(/\D/g, "").slice(-10); }

// PINs are stored scrambled. A plain number typed into the sheet by an admin also works.
function hashPin(id, pin) {
  return "h:" + Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(id).toUpperCase() + ":" + pin)
    .map(function (b) { return ("0" + (b & 255).toString(16)).slice(-2); }).join("");
}
function pinMatches(stored, id, pin) {
  if (!/^\d{4}$/.test(pin)) return false;
  return stored.indexOf("h:") === 0 ? stored === hashPin(id, pin) : ("000" + stored).slice(-4) === pin;
}
function savePin(sh, row, id, pin) {
  if (!/^\d{4}$/.test(String(pin || ""))) return;
  var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
  var col = head.indexOf("pin") + 1;
  if (!col) { col = head.length + 1; sh.getRange(1, col).setValue("pin"); }
  sh.getRange(row, col).setValue(hashPin(id, pin));
}

// Finds the applicant's own row: phone + PIN, or phone + Application ID for people who have no PIN yet.
// Five wrong tries lock that phone number for an hour.
function findProfile(d, onlyId) {
  var phone = last10(d.phone);
  if (phone.length !== 10) return null;
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var cache = CacheService.getScriptCache();
    var tries = Number(cache.get("tries:" + phone) || 0);
    if (tries >= 5) return "locked";
    var sh = SpreadsheetApp.getActive().getSheetByName("Applications");
    var data = sh.getDataRange().getValues();
    var head = data[0].map(String);
    var pin = String(d.pin || "");
    var id = String(d.id || "").trim().toUpperCase();
    for (var i = data.length - 1; i >= 1; i--) {
      var r = {};
      head.forEach(function (k, j) { r[k] = data[i][j]; });
      var rowId = String(r.id).toUpperCase();
      if (last10(r.phone) !== phone || (onlyId !== undefined && rowId !== String(onlyId).toUpperCase())) continue;
      var stored = String(r.pin === undefined ? "" : r.pin);
      if (stored ? pinMatches(stored, r.id, pin) : id !== "" && rowId === id) {
        cache.remove("tries:" + phone);
        return { sheet: sh, head: head, row: i + 1, record: r };
      }
    }
    cache.put("tries:" + phone, String(tries + 1), 3600);
    return null;
  } finally {
    lock.releaseLock();
  }
}
// Finds the credits column, adding it to older Gallery sheets.
function creditsColumn(sh) {
  var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
  var col = head.indexOf("credits") + 1;
  if (!col) { col = head.length + 1; sh.getRange(1, col).setValue("credits"); }
  return col;
}
// Instagram usernames separated by spaces. The leading ' keeps them as plain text.
function cleanCredits(v) {
  var names = String(v || "").split(/\s+/).filter(function (n) { return /^[a-z0-9._]{1,30}$/.test(n); });
  return names.length ? "'" + names.join(" ") : "";
}
function galleryRows(ss) {
  var sh = ss.getSheetByName("Gallery");
  return sh ? rows(sh) : [];
}
// Photographer pictures saved by an admin, as { username: url }.
function avatars(ss) {
  var sh = ss.getSheetByName("Settings");
  var found = {};
  if (sh) sh.getDataRange().getValues().forEach(function (r) {
    if (String(r[0]).indexOf("avatar:") === 0) found[String(r[0]).slice(7)] = String(r[1]);
  });
  return found;
}
function getSetting(ss, key) {
  var sh = ss.getSheetByName("Settings");
  if (!sh) return "";
  var hit = sh.getDataRange().getValues().filter(function (r) { return r[0] === key; })[0];
  return hit ? String(hit[1]) : "";
}
function setSetting(ss, key, value) {
  var sh = ss.getSheetByName("Settings");
  if (!sh) { sh = ss.insertSheet("Settings"); sh.appendRow(["key", "value"]); }
  var keys = sh.getDataRange().getValues().map(function (r) { return r[0]; });
  var i = keys.indexOf(key);
  if (i > -1) sh.getRange(i + 1, 2).setValue(value);
  else sh.appendRow([key, value]);
}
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

