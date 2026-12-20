// users - התחברות, יציאה והגדרות

document.querySelectorAll("[data-role]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-role]").forEach((b) => b.setAttribute("aria-pressed", b === button));
    $("#architect-form").hidden = button.dataset.role !== "architect";
    $("#client-form").hidden = button.dataset.role !== "client";
  });
});

$("#architect-form").addEventListener("submit", (event) => {
  event.preventDefault();
  state.role = "architect";
  location.hash = "projects";
});

$("#client-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const project = projects.find((p) => p.id === $("#code").value.trim());
  $("#code-error").hidden = Boolean(project);
  if (!project) return;
  state.role = "client";
  state.project = project;
  location.hash = "client";
});

$("#logout-btn").addEventListener("click", () => {
  state.role = null;
  state.project = null;
  location.hash = "login";
});

$("#settings-btn").addEventListener("click", () => $("#settings-dialog").showModal());
