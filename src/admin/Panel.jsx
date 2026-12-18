const upload = async (file) => {
  const isVideo = file.type.startsWith("video/");
  
  if (isVideo) {
    // Optional: Check size limit (e.g., 15MB) since Apps Script/Sheets APIs have payload limits
    if (file.size > 15 * 1024 * 1024) {
      throw new Error("Video must be under 15MB");
    }
    const r = await call({ 
      op: "uploadVideo", 
      data: await toDataUrl(file), 
      mimeType: file.type,
      fileName: file.name 
    });
    if (!r) throw new Error("Video upload failed");
    return { url: r.url, type: "video" };
  }

  // Existing image logic
  const r = await call({ op: "uploadImage", data: await compress(file) });
  if (!r) throw new Error("Image upload failed");
  return { url: r.url, type: "image" };
};

const publish = async (values, { file }) => {
  if (file) {
    const uploaded = await upload(file);
    if (uploaded.type === "video") values.video = uploaded.url;
    else values.image = uploaded.url;
  }
  if (!(await call({ op: "addEvent", values }))) return false;
  setPublished(true);
  load();
  return true;
};

const save = async (row, values, { file, remove }) => {
  if (file) {
    const uploaded = await upload(file);
    if (uploaded.type === "video") values.video = uploaded.url;
    else values.image = uploaded.url;
  } else if (remove) {
    values.image = "";
    values.video = "";
  }
  if (!(await call({ op: "updateEvent", row: row._row, expect: row.title, values }))) return false;
  load();
  return true;
};
