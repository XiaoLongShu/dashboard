const $ = (selector) => document.querySelector(selector);

const clock = $("#clock");
const fullDate = $("#full-date");
const dateLabel = $("#date-label");

function updateClock() {
  const now = new Date();
  clock.textContent = now.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false });
  fullDate.textContent = now.toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric", weekday: "long" });
  dateLabel.textContent = now.toLocaleDateString("zh-CN", { month: "long", day: "numeric", weekday: "short" });
  const hour = now.getHours();
  $("#greeting").textContent = hour < 6 ? "A QUIET NIGHT" : hour < 11 ? "GOOD MORNING" : hour < 14 ? "GOOD AFTERNOON" : hour < 18 ? "GOOD DAY" : "GOOD EVENING";
  $("#year").textContent = now.getFullYear();
}
updateClock();
setInterval(updateClock, 1000);

// Theme preference
const themeToggle = $("#theme-toggle");
const savedTheme = localStorage.getItem("xl-dashboard-theme");
if (savedTheme) document.documentElement.dataset.theme = savedTheme;
themeToggle.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("xl-dashboard-theme", next);
});

// Tasks
const taskForm = $("#task-form");
const taskInput = $("#task-input");
const taskList = $("#task-list");
const taskEmpty = $("#task-empty");
const taskCount = $("#task-count");
let tasks = JSON.parse(localStorage.getItem("xl-dashboard-tasks") || "[]");

function saveTasks() {
  localStorage.setItem("xl-dashboard-tasks", JSON.stringify(tasks));
}
function renderTasks() {
  taskList.replaceChildren();
  tasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = `task-item${task.done ? " done" : ""}`;
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", "标记完成");
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveTasks();
      renderTasks();
    });
    const label = document.createElement("span");
    label.textContent = task.text;
    const remove = document.createElement("button");
    remove.className = "delete-task";
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "删除待办");
    remove.addEventListener("click", () => {
      tasks = tasks.filter((entry) => entry.id !== task.id);
      saveTasks();
      renderTasks();
    });
    item.append(checkbox, label, remove);
    taskList.append(item);
  });
  const remaining = tasks.filter((task) => !task.done).length;
  taskCount.textContent = `${remaining} 项未完成`;
  taskEmpty.hidden = tasks.length > 0;
}
taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;
  tasks.unshift({ id: crypto.randomUUID(), text, done: false });
  saveTasks();
  renderTasks();
  taskInput.value = "";
  taskInput.focus();
});
renderTasks();

// Quick notes
const notes = $("#quick-notes");
const saveState = $("#save-state");
notes.value = localStorage.getItem("xl-dashboard-notes") || "";
let saveTimeout;
notes.addEventListener("input", () => {
  saveState.textContent = "正在保存…";
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    localStorage.setItem("xl-dashboard-notes", notes.value);
    saveState.textContent = "已自动保存";
  }, 250);
});
$("#clear-notes").addEventListener("click", () => {
  if (!notes.value || confirm("确定清空这段笔记吗？")) {
    notes.value = "";
    localStorage.removeItem("xl-dashboard-notes");
    saveState.textContent = "已清空";
  }
});