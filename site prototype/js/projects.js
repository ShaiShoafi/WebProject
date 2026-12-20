// projects - רשימת פרויקטים, פתיחת פרויקט, שיתוף והערות

// ----- מסך 2: רשימה -----

function projectStatus(project) {
  if (!project.files.length) return "ממתין לקבצים";
  if (!project.versions.length) return "מוכן ליצירה";
  const last = latestVersion(project);
  return last.shared ? `סקיצה ${last.n} אצל הלקוח` : `סקיצה ${last.n} לבדיקה`;
}

function renderProjects() {
  const query = $("#search").value.trim();
  const found = projects.filter((p) => `${p.id} ${p.client} ${p.city} ${p.street}`.includes(query));
  $("#project-list").innerHTML = found.map((p) => {
    const unread = unreadCount(p);
    return `<li><button data-open="${p.id}" class="cursor-pointer w-full text-start px-5 py-4 hover:bg-slate-100 grid gap-x-4 gap-y-1 sm:grid-cols-5 items-center">
      <b class="text-lg"><bdi dir="ltr">${p.id}</bdi></b>
      <span class="font-semibold">${escapeHtml(p.client)}</span>
      <span class="text-slate-600">${escapeHtml(p.city)}, ${escapeHtml(p.street)}</span>
      <span>${projectStatus(p)}</span>
      <span class="text-red-700 font-bold">${unread === 1 ? "הערה חדשה" : unread ? `${unread} הערות חדשות` : ""}</span>
    </button></li>`;
  }).join("") || `<li class="p-6 text-center text-slate-600">לא נמצא פרויקט מתאים.</li>`;
}

$("#search").addEventListener("input", renderProjects);

$("#project-list").addEventListener("click", (event) => {
  const row = event.target.closest("[data-open]");
  if (!row) return;
  state.project = projects.find((p) => p.id === row.dataset.open);
  location.hash = state.project.versions.length ? "results" : "upload";
});

// ----- פרויקט חדש -----

$("#new-project-btn").addEventListener("click", () => $("#new-project-dialog").showModal());

function newProjectCode() {
  const part = () => Math.floor(100 + Math.random() * 900);
  let code;
  do { code = `${part()}-${part()}`; } while (projects.some((p) => p.id === code));
  return code;
}

$("#new-project-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const project = {
    id: newProjectCode(), client: $("#np-client").value, city: $("#np-city").value, street: $("#np-street").value,
    files: [], versions: [], comments: [], marks: [], refs: [],
  };
  projects.unshift(project);
  state.project = project;
  event.target.reset();
  $("#new-project-dialog").close();
  showToast(`הפרויקט נפתח. קוד הלקוח: ${project.id}`);
  location.hash = "upload";
});

// ----- שיתוף -----

$("#share-btn").addEventListener("click", () => {
  const project = state.project;
  $("#share-code").textContent = project.id;
  $("#share-text").value = `היי ${project.client}, סקיצה ${latestVersion(project).n} מוכנה לצפייה. נכנסים לאתר עם הקוד ${project.id}, ואפשר להעיר ישר על התמונות.`;
  $("#share-dialog").showModal();
});

$("#share-send").addEventListener("click", () => {
  latestVersion(state.project).shared = true;
  $("#share-dialog").close();
  showToast(`סקיצה ${latestVersion(state.project).n} שותפה עם הלקוח (הדגמה, לא נשלחה הודעה)`);
  refresh();
});

// ----- הערות -----

function commentCard(comment, index, canReply) {
  const reply = comment.reply
    ? `<p class="mt-2 ps-3 border-s-2 border-slate-800"><b>רקפת:</b> ${escapeHtml(comment.reply)}</p>`
    : canReply
      ? `<form data-reply="${index}" class="mt-2 flex gap-2"><input class="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-800 placeholder:text-slate-400 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-600" required placeholder="תשובה" aria-label="תשובה להערה"><button class="inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 font-semibold border border-slate-300 bg-white text-slate-800 cursor-pointer hover:bg-slate-100 disabled:opacity-40 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-600">שליחה</button></form>`
      : "";
  return `<article>
    <p class="text-sm text-slate-600 flex gap-2 items-center">
      ${comment.x == null ? "" : `<span class="size-6 rounded-full bg-red-700 text-white font-bold grid place-items-center">${index + 1}</span>`}
      <span>${ROOMS[comment.room]}, ${comment.when}</span>
      ${canReply && !comment.read ? `<b class="text-red-700">חדש</b>` : ""}</p>
    <p class="mt-1">${escapeHtml(comment.text)}</p>${reply}</article>`;
}

function renderComments(selector, canReply) {
  const comments = state.project.comments;
  $(selector).innerHTML = comments.map((c, i) => commentCard(c, i, canReply)).reverse().join("")
    || `<p class="text-slate-600">עוד אין הערות.</p>`;
}

$("#architect-comments").addEventListener("submit", (event) => {
  event.preventDefault();
  const comment = state.project.comments[event.target.dataset.reply];
  comment.reply = event.target.querySelector("input").value;
  comment.read = true;
  showToast("התשובה נשמרה. הלקוח יראה אותה בפרויקט.");
  refresh();
});

// הנקודה שהלקוח סימן בתמונה, לפני שההערה נשלחה
state.draftPin = null;

function renderCommentForm(room) {
  $("#comment-label").textContent = state.draftPin ? `הערה על הנקודה שסימנת (${ROOMS[room]})` : `הערה על ${ROOMS[room]}`;
  $("#clear-pin").hidden = !state.draftPin;
}

$("#clear-pin").addEventListener("click", () => { state.draftPin = null; refresh(); });

$("#comment-form").addEventListener("submit", (event) => {
  event.preventDefault();
  state.project.comments.push({
    by: "client", room: state.room, x: state.draftPin?.x, y: state.draftPin?.y,
    text: $("#comment-text").value, when: "עכשיו", read: false,
  });
  state.draftPin = null;
  event.target.reset();
  showToast("ההערה נשלחה לרקפת");
  refresh();
});
