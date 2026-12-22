const STORAGE_KEY = "today-tasks";
const THEME_KEY = "today-theme";

let tasks = loadTasks();
let currentFilter = "all";

const elements = {
  form: document.querySelector("#taskForm"),
  input: document.querySelector("#taskInput"),
  list: document.querySelector("#taskList"),
  filters: document.querySelector(".filters"),
  clearCompleted: document.querySelector("#clearCompleted"),
  themeToggle: document.querySelector("#themeToggle"),
  todayLabel: document.querySelector("#todayLabel"),
  totalCount: document.querySelector("#totalCount"),
  activeCount: document.querySelector("#activeCount"),
  doneCount: document.querySelector("#doneCount"),
  allBadge: document.querySelector("#allBadge"),
  activeBadge: document.querySelector("#activeBadge"),
  completedBadge: document.querySelector("#completedBadge"),
  progressRing: document.querySelector("#progressRing"),
  progressText: document.querySelector("#progressText")
};

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function formatToday() {
  const now = new Date();
  return new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric"
  }).format(now);
}

function render() {
  const active = tasks.filter((task) => !task.completed).length;
  const completed = tasks.length - active;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  elements.totalCount.textContent = tasks.length;
  elements.activeCount.textContent = active;
  elements.doneCount.textContent = completed;
  elements.allBadge.textContent = tasks.length;
  elements.activeBadge.textContent = active;
  elements.completedBadge.textContent = completed;
  elements.progressText.textContent = `${progress}%`;
  elements.progressRing.style.setProperty("--progress", `${progress * 3.6}deg`);

  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  if (!visibleTasks.length) {
    const emptyCopy = {
      all: ["No tasks yet", "Add a task above to get started"],
      active: ["All caught up", "You have no active tasks"],
      completed: ["Nothing completed", "Finish a task and it will appear here"]
    }[currentFilter];
    elements.list.innerHTML = `<div class="empty-state"><strong>${emptyCopy[0]}</strong><span>${emptyCopy[1]}</span></div>`;
    return;
  }

  elements.list.innerHTML = visibleTasks.map((task) => `
    <article class="task-item${task.completed ? " completed" : ""}" data-id="${task.id}">
      <button class="check-button" type="button" aria-label="${task.completed ? "Mark as active" : "Mark as completed"}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6.5 12 3.5 3.5 7.5-8"></path></svg>
      </button>
      <span class="task-title">${escapeHtml(task.title)}</span>
      <button class="delete-button" type="button" aria-label="Delete task">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h16M9 7V4h6v3M8 7l1 12h6l1-12M10 11v5M14 11v5"></path>
        </svg>
      </button>
    </article>
  `).join("");
}

elements.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = elements.input.value.trim();
  if (!title) {
    elements.input.focus();
    return;
  }

  tasks.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title,
    completed: false
  });
  elements.input.value = "";
  saveTasks();
  render();
});

elements.list.addEventListener("click", (event) => {
  const item = event.target.closest(".task-item");
  if (!item) return;
  const task = tasks.find((entry) => entry.id === item.dataset.id);
  if (!task) return;

  if (event.target.closest(".check-button")) {
    task.completed = !task.completed;
  } else if (event.target.closest(".delete-button")) {
    item.classList.add("removing");
    setTimeout(() => {
      tasks = tasks.filter((entry) => entry.id !== task.id);
      saveTasks();
      render();
    }, 160);
    return;
  } else {
    return;
  }

  saveTasks();
  render();
});

elements.filters.addEventListener("click", (event) => {
  const button = event.target.closest(".filter");
  if (!button) return;
  currentFilter = button.dataset.filter;
  document.querySelectorAll(".filter").forEach((filter) => {
    filter.classList.toggle("active", filter === button);
  });
  render();
});

elements.clearCompleted.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  render();
});

elements.themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem(THEME_KEY, document.body.classList.contains("dark") ? "dark" : "light");
});

if (localStorage.getItem(THEME_KEY) === "dark") {
  document.body.classList.add("dark");
}

elements.todayLabel.textContent = formatToday();
render();
