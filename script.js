/* ==========================================================
   StudyFlow — Student Study Planner JavaScript
   Task management, progress tracking, localStorage & Dark Mode
   ========================================================== */

const STORAGE_KEY = "studyflow_tasks_v1";
const THEME_STORAGE_KEY = "studyflow_theme_v1";

// Available subjects with colors and clean inline SVG icons
const SUBJECTS = [
  {
    id: "math",
    name: "Mathematics",
    subtitle: "Calculus & Algebra",
    color: "indigo",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`
  },
  {
    id: "cs",
    name: "Computer Science",
    subtitle: "Web Basics & Logic",
    color: "teal",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`
  },
  {
    id: "physics",
    name: "Physics",
    subtitle: "Mechanics & Optics",
    color: "amber",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(45 12 12)"></ellipse><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-45 12 12)"></ellipse></svg>`
  },
  {
    id: "english",
    name: "English Literature",
    subtitle: "Essay & Reading",
    color: "rose",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`
  }
];

let currentFilter = "all";

// DOM element references
const taskForm = document.getElementById("task-form");
const taskNameInput = document.getElementById("task-name");
const taskSubjectInput = document.getElementById("task-subject");
const taskDueInput = document.getElementById("task-due");
const taskPriorityInput = document.getElementById("task-priority");

const taskListEl = document.getElementById("task-list");
const taskFiltersEl = document.getElementById("task-filters");

const totalCountEl = document.getElementById("total-count");
const completedCountEl = document.getElementById("completed-count");
const pendingCountEl = document.getElementById("pending-count");
const totalNoteEl = document.getElementById("total-note");
const completedNoteEl = document.getElementById("completed-note");
const pendingNoteEl = document.getElementById("pending-note");
const navPendingBadgeEl = document.getElementById("nav-pending-badge");

const progressBadgeEl = document.getElementById("progress-badge");
const progressSummaryEl = document.getElementById("progress-summary");
const progressPercentEl = document.getElementById("progress-percent");
const overallProgressFillEl = document.getElementById("overall-progress-fill");
const overallProgressbarEl = document.getElementById("overall-progressbar");

const subjectProgressListEl = document.getElementById("subject-progress-list");
const subjectListEl = document.getElementById("subject-list");
const subjectCountPillEl = document.getElementById("subject-count-pill");
const modalOverlayEl = document.getElementById("add-task-modal");
const themeToggleBtn = document.getElementById("theme-toggle");

let tasks = loadTasks();

// ---------------- Theme (Light / Dark Mode) ----------------

function getSavedTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch (error) {
    return "light";
  }
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  if (isDark) {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }

  if (themeToggleBtn) {
    themeToggleBtn.setAttribute("aria-pressed", String(isDark));
    themeToggleBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    const labelEl = themeToggleBtn.querySelector(".theme-label");
    if (labelEl) {
      labelEl.textContent = isDark ? "Light" : "Dark";
    }
  }
}

function toggleTheme() {
  const nextTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch (error) {
    // Ignore storage errors in restricted environments
  }
}

// ---------------- Helper Functions ----------------

function getDateString(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getStarterTasks() {
  return [
    {
      id: 1,
      title: "Solve Chapter 4 Integration Practice Problems",
      subject: "math",
      dueDate: getDateString(0),
      priority: "high",
      completed: false
    },
    {
      id: 2,
      title: "Write Lab Report on Newton's Laws of Motion",
      subject: "physics",
      dueDate: getDateString(2),
      priority: "medium",
      completed: false
    },
    {
      id: 3,
      title: "Read Chapters 3–5 and Outline Essay Notes",
      subject: "english",
      dueDate: getDateString(4),
      priority: "low",
      completed: false
    },
    {
      id: 4,
      title: "Build Semantic HTML Layout for Study Planner",
      subject: "cs",
      dueDate: getDateString(-1),
      priority: "medium",
      completed: true
    },
    {
      id: 5,
      title: "Review CSS Flexbox & Grid Responsive Rules",
      subject: "cs",
      dueDate: getDateString(0),
      priority: "medium",
      completed: true
    },
    {
      id: 6,
      title: "Revise Derivative Formulas Flashcards",
      subject: "math",
      dueDate: getDateString(-2),
      priority: "low",
      completed: true
    },
    {
      id: 7,
      title: "Complete Matrix Operations Worksheet",
      subject: "math",
      dueDate: getDateString(-1),
      priority: "medium",
      completed: true
    },
    {
      id: 8,
      title: "Summarize Optics & Refraction Formulas",
      subject: "physics",
      dueDate: getDateString(-2),
      priority: "low",
      completed: true
    }
  ];
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      const starter = getStarterTasks();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(starter));
      return starter;
    }

    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    // Ignore storage quota or privacy-mode errors gracefully
  }
}

function getNextTaskId() {
  const maxId = tasks.reduce((max, task) => Math.max(max, Number(task.id) || 0), 0);
  return maxId + 1;
}

function getSubjectInfo(subjectId) {
  return SUBJECTS.find((subject) => subject.id === subjectId) || SUBJECTS[0];
}

function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function formatShortDate(dateString) {
  if (!dateString || typeof dateString !== "string") return "";
  const [year, month, day] = dateString.split("-").map(Number);
  if (!year || !month || !day) return dateString;

  const dateObj = new Date(year, month - 1, day);
  if (Number.isNaN(dateObj.getTime())) return dateString;
  return dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function getDueInfo(dueDate, isCompleted) {
  if (isCompleted) {
    return { label: "Completed", className: "due-done", iconType: "check" };
  }

  if (!dueDate) {
    return { label: "No Due Date", className: "due-upcoming", iconType: "calendar" };
  }

  const today = getDateString(0);
  if (dueDate < today) {
    return { label: `Overdue (${formatShortDate(dueDate)})`, className: "due-overdue", iconType: "alert" };
  }
  if (dueDate === today) {
    return { label: "Due Today", className: "due-today", iconType: "calendar" };
  }

  return { label: `Due ${formatShortDate(dueDate)}`, className: "due-upcoming", iconType: "calendar" };
}

function getDueBadgeIcon(iconType) {
  if (iconType === "check") {
    return `<svg class="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
  }
  if (iconType === "alert") {
    return `<svg class="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
  }
  return `<svg class="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`;
}

// ---------------- Render Functions ----------------

function renderStatsAndProgress() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const pending = total - completed;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  const today = getDateString(0);
  const dueTodayCount = tasks.filter((task) => !task.completed && task.dueDate === today).length;
  const overdueCount = tasks.filter((task) => !task.completed && task.dueDate && task.dueDate < today).length;

  totalCountEl.textContent = total;
  completedCountEl.textContent = completed;
  pendingCountEl.textContent = pending;

  if (navPendingBadgeEl) {
    navPendingBadgeEl.textContent = pending;
  }

  totalNoteEl.textContent = `Across ${SUBJECTS.length} active subjects`;
  completedNoteEl.textContent = completed === total && total > 0 ? "All tasks completed!" : "Keep up the steady work!";

  if (overdueCount > 0 && dueTodayCount > 0) {
    pendingNoteEl.textContent = `${overdueCount} overdue, ${dueTodayCount} due today`;
  } else if (overdueCount > 0) {
    pendingNoteEl.textContent = `${overdueCount} overdue task${overdueCount > 1 ? "s" : ""}`;
  } else if (dueTodayCount > 0) {
    pendingNoteEl.textContent = `${dueTodayCount} task${dueTodayCount > 1 ? "s" : ""} due today`;
  } else {
    pendingNoteEl.textContent = pending === 0 ? "Nothing pending right now" : "All pending tasks are on track";
  }

  progressBadgeEl.textContent = `${percentage}% Done`;
  progressSummaryEl.textContent = `${completed} of ${total} tasks completed`;
  progressPercentEl.textContent = `${percentage}%`;
  overallProgressFillEl.style.width = `${percentage}%`;
  overallProgressbarEl.setAttribute("aria-valuenow", String(percentage));
}

function renderSubjects() {
  subjectCountPillEl.textContent = `${SUBJECTS.length} Subjects`;

  subjectProgressListEl.innerHTML = SUBJECTS.map((subject) => {
    const subjectTasks = tasks.filter((task) => task.subject === subject.id);
    const subjectTotal = subjectTasks.length;
    const subjectDone = subjectTasks.filter((task) => task.completed).length;
    const subjectPercent = subjectTotal === 0 ? 0 : Math.round((subjectDone / subjectTotal) * 100);

    return `
      <div class="subject-progress-item">
        <div class="subject-progress-label">
          <span>${escapeHTML(subject.name)}</span>
          <span>${subjectDone} / ${subjectTotal}</span>
        </div>
        <div class="progress-track progress-track-sm">
          <div class="progress-fill fill-${subject.color}" style="width: ${subjectPercent}%;"></div>
        </div>
      </div>
    `;
  }).join("");

  subjectListEl.innerHTML = SUBJECTS.map((subject) => {
    const count = tasks.filter((task) => task.subject === subject.id).length;

    return `
      <li class="subject-item">
        <div class="subject-name-wrap">
          <span class="subject-icon-badge subject-icon-${subject.color}" aria-hidden="true">${subject.icon}</span>
          <div>
            <p class="subject-name">${escapeHTML(subject.name)}</p>
            <p class="subject-meta">${escapeHTML(subject.subtitle)}</p>
          </div>
        </div>
        <span class="subject-count">${count} task${count === 1 ? "" : "s"}</span>
      </li>
    `;
  }).join("");
}

function renderFilters() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const pending = total - completed;

  const counts = { all: total, pending, completed };
  const labels = { all: "All", pending: "Pending", completed: "Completed" };

  taskFiltersEl.querySelectorAll(".filter-chip").forEach((button) => {
    const filterKey = button.dataset.filter;
    button.textContent = `${labels[filterKey]} (${counts[filterKey]})`;
    button.classList.toggle("active", filterKey === currentFilter);
  });
}

function renderTasks() {
  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    const dateA = a.dueDate || "9999-99-99";
    const dateB = b.dueDate || "9999-99-99";
    return dateA.localeCompare(dateB);
  });

  const visibleTasks = sortedTasks.filter((task) => {
    if (currentFilter === "pending") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  if (visibleTasks.length === 0) {
    const emptyMessage =
      tasks.length === 0
        ? 'No study tasks yet. Click "+ Add Task" above to create your first one!'
        : `No ${currentFilter} tasks found.`;
    taskListEl.innerHTML = `
      <li class="empty-state">
        <span class="empty-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 11l3 3L22 4"></path>
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
          </svg>
        </span>
        <span>${emptyMessage}</span>
      </li>`;
    return;
  }

  taskListEl.innerHTML = visibleTasks
    .map((task) => {
      const subject = getSubjectInfo(task.subject);
      const due = getDueInfo(task.dueDate, task.completed);
      const priorityLabels = {
        high: "High Priority",
        medium: "Medium Priority",
        low: "Low Priority"
      };
      const safePriority = priorityLabels[task.priority] ? task.priority : "medium";
      const priorityMarkup = task.completed
        ? ""
        : `<span class="priority-tag priority-${safePriority}">${priorityLabels[safePriority]}</span>`;

      return `
        <li class="task-item" data-id="${task.id}">
          <label class="task-check-wrap">
            <input type="checkbox" class="task-checkbox" ${task.completed ? "checked" : ""} />
            <span class="custom-checkbox" aria-hidden="true"></span>
            <span class="task-details">
              <span class="task-title">${escapeHTML(task.title)}</span>
              <span class="task-meta">
                <span class="subject-badge badge-${subject.color}">${escapeHTML(subject.name)}</span>
                <span class="due-badge ${due.className}">${getDueBadgeIcon(due.iconType)}<span>${escapeHTML(due.label)}</span></span>
                ${priorityMarkup}
              </span>
            </span>
          </label>
          <button type="button" class="delete-btn" aria-label="Delete task" title="Delete task">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
              <path d="M10 11v6"></path>
              <path d="M14 11v6"></path>
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
            </svg>
          </button>
        </li>
      `;
    })
    .join("");
}

function renderAll() {
  renderStatsAndProgress();
  renderSubjects();
  renderFilters();
  renderTasks();
}

// ---------------- Event Handlers ----------------

function closeModal() {
  window.location.hash = "close";
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = taskNameInput.value.trim();
  const subject = taskSubjectInput.value;
  const dueDate = taskDueInput.value;
  const priority = taskPriorityInput.value;

  if (!title) {
    taskNameInput.value = "";
    taskNameInput.reportValidity();
    taskNameInput.focus();
    return;
  }

  const newTask = {
    id: getNextTaskId(),
    title,
    subject,
    dueDate,
    priority,
    completed: false
  };

  tasks.push(newTask);
  saveTasks();
  renderAll();

  taskForm.reset();
  taskDueInput.value = getDateString(0);
  closeModal();
});

taskListEl.addEventListener("click", (event) => {
  const taskItem = event.target.closest(".task-item");
  if (!taskItem) return;

  const taskId = Number(taskItem.dataset.id);

  if (event.target.closest(".delete-btn")) {
    tasks = tasks.filter((task) => task.id !== taskId);
    saveTasks();
    renderAll();
  }
});

taskListEl.addEventListener("change", (event) => {
  if (!event.target.classList.contains("task-checkbox")) return;

  const taskItem = event.target.closest(".task-item");
  if (!taskItem) return;

  const taskId = Number(taskItem.dataset.id);
  const task = tasks.find((item) => item.id === taskId);

  if (task) {
    task.completed = event.target.checked;
    saveTasks();
    renderAll();
  }
});

taskFiltersEl.addEventListener("click", (event) => {
  const button = event.target.closest(".filter-chip");
  if (!button) return;

  currentFilter = button.dataset.filter;
  renderFilters();
  renderTasks();
});

modalOverlayEl.addEventListener("click", (event) => {
  if (event.target === modalOverlayEl) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && window.location.hash === "#add-task-modal") {
    closeModal();
  }
});

window.addEventListener("hashchange", () => {
  if (window.location.hash === "#add-task-modal") {
    taskNameInput.focus();
  }
});

const sidebarToggle = document.getElementById("sidebar-toggle");
const navLinks = document.querySelectorAll(".nav-link");
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
    if (sidebarToggle) {
      sidebarToggle.checked = false;
    }
  });
});

if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", toggleTheme);
}

// ---------------- Initialize App ----------------

applyTheme(getSavedTheme());
taskDueInput.value = getDateString(0);
renderAll();
