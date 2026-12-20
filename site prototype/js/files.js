// files - העלאת קבצים, יצירת הדמיות, השוואה וצפייה

// ----- מסך 3: העלאה ויצירה -----

let chosenTime = "evening";

function fileSize(bytes) {
  return bytes > 1e6 ? `${Math.round(bytes / 1e6)}MB` : `${Math.max(1, Math.round(bytes / 1e3))}KB`;
}

function renderUpload() {
  const project = state.project;
  $("#file-list").innerHTML = project.files.map((f, i) => `<li class="py-2 flex items-center gap-3">
    <bdi class="font-semibold break-all">${escapeHtml(f.name)}</bdi><span class="text-slate-600" dir="ltr">${f.size}</span>
    <button class="ms-auto cursor-pointer text-red-700 font-semibold underline" data-remove="${i}">הסרה</button></li>`).join("");
  $("#progress").hidden = true;
}

// בניית הרשימות הקבועות במסך (פעם אחת)
$("#scene-list").innerHTML = ALL_ROOMS.map((room) => `<label class="block">
  <img src="images/${room}-sketch.jpg" alt="" class="rounded-md border border-slate-300 aspect-video object-cover">
  <span class="flex gap-2 mt-1 items-center"><input type="checkbox" name="scene" value="${room}" checked class="size-5 accent-slate-800"> ${ROOMS[room]}</span></label>`).join("");
$("#materials").innerHTML = MATERIALS.map((m, i) => `<button type="button" class="rounded-full border border-slate-300 bg-white px-3 py-1 font-semibold cursor-pointer hover:bg-slate-100 aria-pressed:bg-slate-800 aria-pressed:text-white aria-pressed:border-slate-800 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-600 flex items-center gap-2" aria-pressed="${i === 0}">
    <span class="size-5 rounded-full border border-slate-300 bg-[${m.color}]"></span>${m.name}</button>`).join("");
$("#materials").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button) button.setAttribute("aria-pressed", button.getAttribute("aria-pressed") !== "true");
});

document.querySelectorAll("[data-time]").forEach((button) => {
  button.addEventListener("click", () => {
    chosenTime = button.dataset.time;
    document.querySelectorAll("[data-time]").forEach((b) => b.setAttribute("aria-pressed", b === button));
  });
});

function addFiles(fileList) {
  for (const file of fileList) state.project.files.push({ name: file.name, size: fileSize(file.size) });
  renderUpload();
}

$("#file-input").addEventListener("change", (event) => { addFiles(event.target.files); event.target.value = ""; });
["dragover", "dragleave", "drop"].forEach((type) => {
  $("#dropzone").addEventListener(type, (event) => {
    event.preventDefault();
    $("#dropzone").toggleAttribute("data-drag", type === "dragover");
    if (type === "drop") addFiles(event.dataTransfer.files);
  });
});
$("#file-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  state.project.files.splice(button.dataset.remove, 1);
  renderUpload();
});

function addVersion(project, time, rooms) {
  const last = latestVersion(project);
  const today = new Date();
  project.versions.push({
    n: last ? last.n + 1 : 1, time, rooms, shared: false,
    date: `${today.getDate()}.${today.getMonth() + 1}.${today.getFullYear() % 100}`,
  });
}
function setProgress(percent) {
  $("#progress-bar").className = `h-full bg-slate-800 transition-all duration-700 w-[${percent}%]`;
}
// סימולציה של עבודת ה-AI: כל שלב נמשך כשנייה
$("#render-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const project = state.project;
  const rooms = [...document.querySelectorAll("[name=scene]:checked")].map((box) => box.value);
  if (!project.files.length) return showToast("קודם צריך להעלות קובץ מסקצ'אפ");
  if (!rooms.length) return showToast("צריך לבחור לפחות מבט אחד");

  const button = event.submitter || $("#render-form button:not([type])");
  const steps = ["קוראים את המודל", "נועלים קירות, דלתות וחלונות", "מוסיפים חומרים ותאורה", "יוצרים סרטון הליכה"];
  if (!$("#lock").checked) steps.splice(1, 1);
  button.disabled = true;
  $("#progress").hidden = false;
  steps.forEach((text, i) => setTimeout(() => {
    $("#progress-text").textContent = text;
    setProgress(Math.round(((i + 1) / steps.length) * 100));
  }, i * 1000));
  setTimeout(() => {
    button.disabled = false;
    setProgress(0);
    $("#progress").hidden = true;
    addVersion(project, chosenTime, rooms);
    showToast(`ההדמיות של ${project.client} מוכנות`);
    if (state.role === "architect" && state.project === project && location.hash === "#upload") location.hash = "results";
  }, steps.length * 1000 + 300);
});

// ----- מסך 4: תוצאות -----

let shownVersion = null;
let markMode = false;

function renderResults() {
  const project = state.project;
  if (!project.versions.includes(shownVersion)) shownVersion = latestVersion(project);
  if (!shownVersion.rooms.includes(state.room)) state.room = shownVersion.rooms[0];

  $("#version-list").innerHTML = project.versions.map((v) =>
    chip(`סקיצה ${v.n}${v.shared ? ", אצל הלקוח" : ""}`, v.n, v === shownVersion)).join("");
  $("#room-tabs").innerHTML = shownVersion.rooms.map((r) => chip(ROOMS[r], r, r === state.room)).join("");

  // אפשר להשוות מול המודל המקורי או מול סקיצה אחרת
  const others = project.versions.filter((v) => v !== shownVersion && v.rooms.includes(state.room));
  const previous = $("#compare-with").value;
  $("#compare-with").innerHTML = `<option value="sketch">המודל מסקצ'אפ</option>` +
    others.map((v) => `<option value="${v.n}">סקיצה ${v.n} (${v.date})</option>`).join("");
  if (others.some((v) => String(v.n) === previous)) $("#compare-with").value = previous;

  $("#img-main").src = renderImage(state.room, shownVersion);
  $("#img-main").alt = `הדמיה: ${ROOMS[state.room]}`;
  renderCompare();
  renderMarks();
}

function renderCompare() {
  const value = $("#compare-with").value;
  const other = state.project.versions.find((v) => String(v.n) === value);
  $("#img-compare").src = other ? renderImage(state.room, other) : `images/${state.room}-sketch.jpg`;
  $("#img-compare").alt = other ? `סקיצה ${other.n}` : "המודל מסקצ'אפ";
  const position = $("#slider").value;
  $("#img-compare").className = `absolute inset-0 size-full object-cover mask-r-from-${position}% mask-r-to-${position}%`;
  $("#compare-line").className = `absolute inset-y-0 w-1 bg-white pointer-events-none left-[${position}%]`;
  $("#img-compare").hidden = $("#compare-line").hidden = $("#compare-controls").hidden = markMode;
}

function renderMarks() {
  const marks = state.project.marks.filter((m) => m.version === shownVersion.n);
  const inRoom = (m) => m.room === state.room;
  $("#marks").innerHTML = marks.map((m, i) => (inRoom(m) ? pin(i + 1, m.x, m.y) : "")).join("");
  $("#mark-list").innerHTML = marks.map((m, i) => `<li class="flex gap-2 items-center"><b class="text-red-700">${i + 1}.</b>
    <label class="sr-only" for="mark-${i}">מה לתקן</label>
    <input id="mark-${i}" data-mark="${state.project.marks.indexOf(m)}" class="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-800 placeholder:text-slate-400 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-600" value="${escapeHtml(m.text).replaceAll('"', "&quot;")}" placeholder="מה לתקן ב${ROOMS[m.room]}? למשל: זה פתח למסדרון, לא ספרייה"></li>`).join("");
  $("#fix-btn").hidden = !marks.length;
  $("#mark-btn").setAttribute("aria-pressed", markMode);
  $("#mark-hint").textContent = markMode ? "לחצו על המקום הבעייתי בתמונה." : "ה-AI שינה משהו? סמנו את המקום ונתקן רק אותו.";
  $("#compare").classList.toggle("cursor-crosshair", markMode);
}

function pickChip(container, onPick) {
  $(container).addEventListener("click", (event) => {
    const button = event.target.closest("[data-value]");
    if (button) onPick(button.dataset.value);
  });
}

pickChip("#version-list", (n) => { shownVersion = state.project.versions.find((v) => v.n === Number(n)); renderResults(); });
pickChip("#room-tabs", (room) => { state.room = room; renderResults(); });
$("#slider").addEventListener("input", renderCompare);
$("#compare-with").addEventListener("change", renderCompare);
$("#mark-btn").addEventListener("click", () => { markMode = !markMode; renderResults(); });
$("#compare").addEventListener("click", (event) => {
  if (!markMode) return;
  state.project.marks.push({ ...clickPosition(event, $("#compare")), room: state.room, version: shownVersion.n, text: "" });
  renderMarks();
  $("#mark-list li:last-child input").focus();
});
$("#mark-list").addEventListener("input", (event) => {
  state.project.marks[event.target.dataset.mark].text = event.target.value;
});
$("#fix-btn").addEventListener("click", () => {
  const project = state.project;
  $("#fix-btn").disabled = true;
  $("#fix-btn").textContent = "מתקן…";
  setTimeout(() => {
    $("#fix-btn").disabled = false;
    $("#fix-btn").textContent = "תיקון ויצירה מחדש";
    addVersion(project, shownVersion.time, shownVersion.rooms);
    showToast(`סקיצה ${latestVersion(project).n} מוכנה עם התיקונים`);
    if (state.project !== project || location.hash !== "#results") return;
    shownVersion = latestVersion(project);
    markMode = false;
    renderResults();
  }, 2000);
});

// ----- מסך 5: הצפייה של הלקוח -----

const VIEWERS = {
  eye: { title: "סיור בגובה העיניים", image: "images/living-evening.jpg" },
  video: { title: "סרטון הליכה בבית", image: "images/video-poster.jpg" },
  top: { title: "תלת-ממד במבט על", image: "images/top-open.jpg" },
};

$("#viewer-tiles").innerHTML = Object.entries(VIEWERS).map(([key, v]) => `<button data-viewer="${key}" class="cursor-pointer text-start bg-white border border-slate-300 rounded-lg overflow-hidden hover:border-slate-800">
  <span class="relative block"><img src="${v.image}" alt="" class="aspect-video object-cover w-full">
  ${key === "video" ? `<span class="absolute inset-0 m-auto size-14 rounded-full bg-white grid place-items-center"><svg viewBox="0 0 24 24" class="size-7" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span>` : ""}</span>
  <b class="block px-4 py-3 text-lg">${v.title}</b></button>`).join("");

$("#viewer-tiles").addEventListener("click", (event) => {
  const tile = event.target.closest("[data-viewer]");
  if (tile) openViewer(tile.dataset.viewer);
});

function openViewer(key) {
  const body = $("#viewer-body");
  $("#viewer-title").textContent = VIEWERS[key].title;
  if (key === "video") {
    body.innerHTML = `<video src="images/walkthrough.mp4" poster="images/video-poster.jpg" controls autoplay muted class="w-full rounded-lg"></video>`;
  } else if (key === "top") {
    body.innerHTML = `<div class="relative overflow-hidden rounded-lg bg-slate-300 aspect-video w-full select-none"><img id="top-img" class="absolute inset-0 size-full object-cover" src="images/top-open.jpg" alt="הבית במבט על"></div>
      <label class="flex gap-2 mt-3 font-semibold"><input id="roof" type="checkbox" class="size-5 accent-slate-800"> להציג את הגג</label>`;
    $("#roof").addEventListener("change", (e) => ($("#top-img").src = `images/top-${e.target.checked ? "roof" : "open"}.jpg`));
  } else {
    body.innerHTML = `<div id="pano" tabindex="0" role="img" aria-label="מבט של 360 מעלות מתוך הבית" dir="ltr" class="flex overflow-hidden rounded-lg aspect-video w-full cursor-grab touch-none">
        <img src="images/pano.jpg" alt="" draggable="false" class="h-full w-auto max-w-none">
        <img src="images/pano.jpg" alt="" draggable="false" class="h-full w-auto max-w-none">
      </div>
      <p class="mt-3 text-slate-600">גררו את התמונה כדי להסתכל מסביב, או השתמשו בחצים במקלדת.</p>`;
    startPanorama($("#pano"));
  }
  $("#viewer-dialog").showModal();
}

// תמונת 360: שני עותקים זה ליד זה. כשמגיעים לסוף חוזרים להתחלה
function startPanorama(pano) {
  const move = (dx) => {
    const width = pano.firstElementChild.offsetWidth;
    pano.scrollLeft = (pano.scrollLeft - dx + width) % width;
  };
  pano.addEventListener("pointerdown", (e) => pano.setPointerCapture(e.pointerId));
  pano.addEventListener("pointermove", (e) => { if (e.buttons) move(e.movementX); });
  pano.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") move(-60);
    if (e.key === "ArrowLeft") move(60);
  });
}

$("#viewer-dialog").addEventListener("close", () => ($("#viewer-body").innerHTML = ""));

function renderClientImages() {
  const version = sharedVersion(state.project);
  if (!version.rooms.includes(state.room)) state.room = version.rooms[0];
  $("#client-rooms").innerHTML = version.rooms.map((r) => chip(ROOMS[r], r, r === state.room)).join("");
  $("#client-img").src = renderImage(state.room, version);
  $("#client-img").alt = `הדמיה: ${ROOMS[state.room]}`;
  $("#client-pins").innerHTML = state.project.comments
    .map((c, i) => (c.room === state.room && c.x != null ? pin(i + 1, c.x, c.y) : "")).join("")
    + (state.draftPin ? pin("+", state.draftPin.x, state.draftPin.y) : "");
}

pickChip("#client-rooms", (room) => { state.room = room; state.draftPin = null; refresh(); });
$("#client-image").addEventListener("click", (event) => {
  state.draftPin = clickPosition(event, $("#client-image"));
  refresh();
  $("#comment-text").focus();
});

// תמונות השראה
$("#ref-input").addEventListener("change", (event) => {
  for (const file of event.target.files) state.project.refs.push({ name: file.name, url: URL.createObjectURL(file) });
  event.target.value = "";
  showToast("התמונות נוספו לפרויקט");
  refresh();
});

const refImages = (refs) => refs.map((r) => `<li><img src="${r.url}" alt="${escapeHtml(r.name).replaceAll('"', "&quot;")}" class="rounded-md aspect-square object-cover w-full"></li>`).join("");

function renderRefs() {
  const refs = state.project.refs;
  $("#ref-list").innerHTML = refImages(refs);
  $("#architect-refs").innerHTML = refs.length
    ? `<h2 class="text-xl font-bold mt-6 mb-3">תמונות השראה</h2><ul class="grid grid-cols-3 gap-2">${refImages(refs)}</ul>` : "";
}
