// shared - פונקציות ורכיבים שכל המודולים משתמשים בהם

const $ = (selector) => document.querySelector(selector);

// מצב האפליקציה: מי מחובר, ואיזה פרויקט פתוח
const state = { role: null, project: null };

// הופך טקסט שהמשתמש הקליד לבטוח להצגה בתוך HTML
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => (toast.hidden = true), 3500);
}

// הכתובת של הדמיה לפי חדר וגרסה
function renderImage(room, version) {
  if (version.wrongRoom === room) return `images/${room}-wrong.jpg`;
  return `images/${room}-${version.time}.jpg`;
}

const latestVersion = (project) => project.versions[project.versions.length - 1];
const sharedVersion = (project) => project.versions.filter((v) => v.shared).pop();
const unreadCount = (project) => project.comments.filter((c) => !c.read).length;

// ----- רכיבים -----

function projectBar(project) {
  return `<div class="bg-white border border-line rounded-lg px-5 py-3 mb-5 flex flex-wrap gap-x-5 gap-y-1 text-lg">
    <b dir="ltr">${project.id}</b><span>${escapeHtml(project.client)}</span>
    <span>${escapeHtml(project.city)}, ${escapeHtml(project.street)}</span></div>`;
}

function chip(text, value, pressed) {
  return `<button type="button" class="chip" data-value="${value}" aria-pressed="${pressed}">${text}</button>`;
}

function pin(number, x, y) {
  return `<span class="pin" style="left:${x}%;top:${y}%">${number}</span>`;
}

// מיקום הלחיצה על תמונה, באחוזים
function clickPosition(event, element) {
  const box = element.getBoundingClientRect();
  return {
    x: Math.round(((event.clientX - box.left) / box.width) * 100),
    y: Math.round(((event.clientY - box.top) / box.height) * 100),
  };
}

// סגירת חלונות קופצים
document.addEventListener("click", (event) => {
  if (event.target.closest("[data-close]")) event.target.closest("dialog").close();
});
