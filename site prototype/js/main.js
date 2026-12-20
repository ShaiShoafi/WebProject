// main - ניווט. זה המקום היחיד שמחבר בין המודולים.

const SCREENS = {
  login: () => {},
  projects: renderProjects,
  upload: renderUpload,
  results: () => { renderResults(); renderComments("#architect-comments", true); renderRefs(); },
  client: () => {
    const shared = Boolean(sharedVersion(state.project));
    $("#client-title").textContent = `שלום ${state.project.client}`;
    $("#client-empty").hidden = shared;
    $("#client-content").hidden = !shared;
    if (!shared) return;
    renderClientImages();
    renderCommentForm(state.room);
    renderComments("#client-comments", false);
    renderRefs();
  },
};

// אילו מסכים פתוחים למשתמש הנוכחי
function allowedScreen(name) {
  if (state.role === "client") return "client";
  if (state.role !== "architect") return "login";
  if (name === "upload" && state.project) return "upload";
  if (name === "results" && state.project?.versions.length) return "results";
  return "projects";
}

function refresh() {
  const name = allowedScreen(location.hash.slice(1));
  if (location.hash !== `#${name}`) history.replaceState(null, "", `#${name}`);

  document.querySelectorAll("[data-screen]").forEach((s) => (s.hidden = s.dataset.screen !== name));
  $("#header").hidden = name === "login";
  $("#user-name").textContent = state.role === "architect" ? "רקפת וקנין" : "";
  $("#home-link").href = state.role === "client" ? "#client" : "#projects";

  const links = state.role === "architect" ? [["projects", "פרויקטים"]] : [];
  if (state.role === "architect" && state.project && name !== "projects") {
    links.push(["upload", "העלאה ויצירה"]);
    if (state.project.versions.length) links.push(["results", "הדמיות"]);
  }
  $("#nav").innerHTML = links.map(([screen, text]) =>
    `<a href="#${screen}" ${screen === name ? 'aria-current="page"' : ""} class="px-3 py-2 rounded-md font-semibold hover:bg-slate-100 aria-[current]:underline underline-offset-8 decoration-2">${text}</a>`).join("");

  if (state.project) document.querySelectorAll("[data-project-bar]").forEach((bar) => (bar.innerHTML = projectBar(state.project)));
  SCREENS[name]();
}

window.addEventListener("hashchange", () => { refresh(); window.scrollTo(0, 0); });
state.room = "kitchen";
refresh();
