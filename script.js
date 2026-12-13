
"use strict";

// ==========================================
// 1. DOM ELEMENTS
// ==========================================

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");

const totalTasks = document.getElementById("total-tasks");
const pendingTasks = document.getElementById("pending-tasks");
const finishedTasks = document.getElementById("finished-tasks");

const allCount = document.getElementById("all-count");
const activeCount = document.getElementById("active-count");
const completedCount = document.getElementById("completed-count");

const taskCount = document.getElementById("task-count");
const progressPercentage = document.getElementById("progress-percentage");
const progressFill = document.getElementById("progress-fill");
const progressTrack = document.getElementById("progress-track");

const taskHeading = document.getElementById("task-heading");
const currentView = document.getElementById("current-view");
const navItems = document.querySelectorAll(".nav-item");

const STORAGE_KEY = "taskflow_tasks";

// ==========================================
// 2. APPLICATION STATE
// ==========================================

let tasks = [];
let currentFilter = "all";

// ==========================================
// 3. LOCAL STORAGE
// ==========================================

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Unable to save tasks:", error);
  }
}

function loadTasks() {
  try {
    const savedTasks = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    );

    if (!Array.isArray(savedTasks)) {
      tasks = [];
      return;
    }

    // Validate stored task data
    tasks = savedTasks.filter(function (task) {
      return (
        task &&
        typeof task.id === "string" &&
        typeof task.title === "string" &&
        typeof task.completed === "boolean"
      );
    });

  } catch (error) {
    console.error("Unable to load tasks:", error);
    tasks = [];
  }
}

// ==========================================
// 4. ADD NEW TASK
// ==========================================

taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const taskTitle = taskInput.value.trim();

  if (!taskTitle) {
    taskInput.focus();
    return;
  }

  const newTask = {
    id: crypto.randomUUID(),
    title: taskTitle,
    completed: false
  };

  tasks.push(newTask);

  saveTasks();

  taskInput.value = "";

  currentFilter = "all";
  updateNavigation();

  renderTasks();

  taskInput.focus();
});

// ==========================================
// 5. RENDER TASKS
// ==========================================

function renderTasks() {
  taskList.innerHTML = "";

  const filteredTasks = tasks.filter(function (task) {
    if (currentFilter === "active") {
      return !task.completed;
    }

    if (currentFilter === "completed") {
      return task.completed;
    }

    return true;
  });

  emptyMessage.hidden = filteredTasks.length > 0;

  filteredTasks.forEach(function (task) {
    const listItem = document.createElement("li");
    listItem.className = "task-item";

    // Task content
    const taskContent = document.createElement("div");
    taskContent.className = "task-content";

    // Checkbox
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.className = "task-checkbox";

    checkbox.setAttribute(
      "aria-label",
      `Complete ${task.title}`
    );

    checkbox.addEventListener("change", function () {
      toggleTask(task.id);
    });

    // Task title
    const title = document.createElement("span");

    title.className = "task-title";
    title.textContent = task.title;

    if (task.completed) {
      title.classList.add("completed");
    }

    taskContent.append(checkbox, title);

    // Delete button
    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";

    deleteButton.setAttribute(
      "aria-label",
      `Delete ${task.title}`
    );

    deleteButton.addEventListener("click", function () {
      deleteTask(task.id);
    });

    listItem.append(taskContent, deleteButton);

    taskList.appendChild(listItem);
  });

  updateStatistics();
}

// ==========================================
// 6. UPDATE DASHBOARD STATISTICS
// ==========================================

function updateStatistics() {
  const total = tasks.length;

  const completed = tasks.filter(function (task) {
    return task.completed;
  }).length;

  const active = total - completed;

  const percentage = total === 0
    ? 0
    : Math.round((completed / total) * 100);

  // Dashboard cards
  totalTasks.textContent = total;
  pendingTasks.textContent = active;
  finishedTasks.textContent = completed;

  // Sidebar counts
  allCount.textContent = total;
  activeCount.textContent = active;
  completedCount.textContent = completed;

  // Visible task count
  const visibleCount = tasks.filter(function (task) {
    if (currentFilter === "active") {
      return !task.completed;
    }

    if (currentFilter === "completed") {
      return task.completed;
    }

    return true;
  }).length;

  taskCount.textContent =
    `${visibleCount} ${visibleCount === 1 ? "task" : "tasks"}`;

  // Progress bar
  progressPercentage.textContent = `${percentage}%`;
  progressFill.style.width = `${percentage}%`;

  progressTrack.setAttribute(
    "aria-valuenow",
    percentage
  );
}

// ==========================================
// 7. TOGGLE TASK COMPLETION
// ==========================================

function toggleTask(taskId) {
  tasks = tasks.map(function (task) {
    if (task.id === taskId) {
      return {
        ...task,
        completed: !task.completed
      };
    }

    return task;
  });

  saveTasks();
  renderTasks();
}

// ==========================================
// 8. DELETE TASK
// ==========================================

function deleteTask(taskId) {
  tasks = tasks.filter(function (task) {
    return task.id !== taskId;
  });

  saveTasks();
  renderTasks();
}

// ==========================================
// 9. NAVIGATION FILTERS
// ==========================================

function updateNavigation() {
  navItems.forEach(function (item) {
    const isActive = item.dataset.filter === currentFilter;

    item.classList.toggle("active", isActive);
  });

  const viewNames = {
    all: "All Tasks",
    active: "Active",
    completed: "Completed"
  };

  const selectedView = viewNames[currentFilter];

  taskHeading.textContent = selectedView;
  currentView.textContent = selectedView;
}

navItems.forEach(function (item) {
  item.addEventListener("click", function () {
    currentFilter = item.dataset.filter;

    updateNavigation();
    renderTasks();
  });
});

// ==========================================
// 10. DISPLAY TODAY'S DATE
// ==========================================

function displayTodayDate() {
  const todayDate = document.getElementById("today-date");

  const today = new Date();

  todayDate.textContent = today.toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    }
  ).toUpperCase();
}

// ==========================================
// 11. INITIALIZE APPLICATION
// ==========================================

function initializeApp() {
  loadTasks();
  displayTodayDate();
  updateNavigation();
  renderTasks();
}

initializeApp();
