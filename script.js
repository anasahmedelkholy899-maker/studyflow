// ==========================================
// 1. Default Sample Data & Local Storage Keys
// ==========================================
const STORAGE_KEYS = {
  TASKS: "studyflow_tasks",
  SCHEDULE: "studyflow_schedule",
  THEME: "studyflow_theme",
  SESSIONS: "studyflow_sessions"
};

const DEFAULT_TASKS = [
  {
    id: 1,
    title: "Finish ICT HTML/CSS Project",
    subject: "ICT",
    priority: "High",
    dueDate: "2026-12-03",
    notes: "Test responsive layout on mobile and deploy online.",
    completed: false
  },
  {
    id: 2,
    title: "Algebra Practice Problems",
    subject: "Math",
    priority: "Medium",
    dueDate: "2026-12-05",
    notes: "Solve exercises 1 to 15 on quadratic equations.",
    completed: true
  },
  {
    id: 3,
    title: "Biology Lab Report",
    subject: "Science",
    priority: "High",
    dueDate: "2026-12-08",
    notes: "Include microscope observations and conclusion.",
    completed: false
  },
  {
    id: 4,
    title: "Basketball Practice",
    subject: "Activity",
    priority: "Low",
    dueDate: "2026-12-09",
    notes: "Bring sports shoes and water bottle.",
    completed: false
  }
];

const DEFAULT_SCHEDULE = {
  Sunday: [
    { id: 101, name: "ICT Web Lab", time: "09:00", room: "Computer Lab 2" },
    { id: 102, name: "Mathematics", time: "11:00", room: "Room 105" }
  ],
  Monday: [
    { id: 103, name: "Science & Biology", time: "08:30", room: "Lab 1" },
    { id: 104, name: "English Literature", time: "10:30", room: "Room 202" }
  ],
  Tuesday: [
    { id: 105, name: "World History", time: "09:30", room: "Room 108" }
  ],
  Wednesday: [
    { id: 106, name: "Math Revision", time: "10:00", room: "Library" }
  ],
  Thursday: [
    { id: 107, name: "ICT Project Review", time: "12:00", room: "Computer Lab 1" }
  ]
};

// ==========================================
// 2. Application State
// ==========================================
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS)) || [...DEFAULT_TASKS];
let schedule = JSON.parse(localStorage.getItem(STORAGE_KEYS.SCHEDULE)) || structuredClone(DEFAULT_SCHEDULE);
let sessionCount = Number(localStorage.getItem(STORAGE_KEYS.SESSIONS)) || 0;
let activeDay = "Sunday";
let activeModalTaskId = null;

// Timer state (25 minutes = 1500 seconds)
let timerSeconds = 25 * 60;
let timerInterval = null;

// ==========================================
// 3. DOM Elements
// ==========================================
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const todayDateEl = document.getElementById("todayDate");
const resetDemoBtn = document.getElementById("resetDemoBtn");

// Stats
const totalCountEl = document.getElementById("totalCount");
const completedCountEl = document.getElementById("completedCount");
const pendingCountEl = document.getElementById("pendingCount");
const progressPercentEl = document.getElementById("progressPercent");
const progressBarEl = document.getElementById("progressBar");

// Task Form & List
const taskForm = document.getElementById("taskForm");
const taskTitleInput = document.getElementById("taskTitle");
const taskSubjectInput = document.getElementById("taskSubject");
const taskPriorityInput = document.getElementById("taskPriority");
const taskDateInput = document.getElementById("taskDate");
const taskNotesInput = document.getElementById("taskNotes");
const titleErrorEl = document.getElementById("titleError");
const dateErrorEl = document.getElementById("dateError");

const searchInput = document.getElementById("searchInput");
const subjectFilter = document.getElementById("subjectFilter");
const statusFilter = document.getElementById("statusFilter");
const sortSelect = document.getElementById("sortSelect");
const taskListEl = document.getElementById("taskList");
const emptyStateEl = document.getElementById("emptyState");

// Tabs
const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

// Schedule
const dayPills = document.querySelectorAll(".day-pill");
const scheduleForm = document.getElementById("scheduleForm");
const classNameInput = document.getElementById("classNameInput");
const classTimeInput = document.getElementById("classTimeInput");
const classRoomInput = document.getElementById("classRoomInput");
const scheduleErrorEl = document.getElementById("scheduleError");
const scheduleListEl = document.getElementById("scheduleList");

// Timer & Counter
const timerDisplayEl = document.getElementById("timerDisplay");
const startTimerBtn = document.getElementById("startTimerBtn");
const pauseTimerBtn = document.getElementById("pauseTimerBtn");
const resetTimerBtn = document.getElementById("resetTimerBtn");
const sessionCountEl = document.getElementById("sessionCount");
const increaseSessionBtn = document.getElementById("increaseSessionBtn");
const decreaseSessionBtn = document.getElementById("decreaseSessionBtn");

// Modal
const taskModal = document.getElementById("taskModal");
const modalTitle = document.getElementById("modalTitle");
const modalSubject = document.getElementById("modalSubject");
const modalPriority = document.getElementById("modalPriority");
const modalStatus = document.getElementById("modalStatus");
const modalDate = document.getElementById("modalDate");
const modalNotes = document.getElementById("modalNotes");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalCloseFooterBtn = document.getElementById("modalCloseFooterBtn");
const modalToggleCompleteBtn = document.getElementById("modalToggleCompleteBtn");

// ==========================================
// 4. Dark / Light Mode & Mobile Menu
// ==========================================
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || "light";
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => navLinks.classList.remove("open"));
});

// ==========================================
// 5. Tabs Navigation
// ==========================================
tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.dataset.tab;
    tabButtons.forEach((b) => b.classList.remove("active"));
    tabPanels.forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(targetId).classList.add("active");
  });
});

// ==========================================
// 6. Task Management (CRUD, Search, Filter, Sort)
// ==========================================
function saveTasks() {
  localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  totalCountEl.textContent = total;
  completedCountEl.textContent = completed;
  pendingCountEl.textContent = pending;
  progressPercentEl.textContent = `${percent}%`;
  progressBarEl.style.width = `${percent}%`;
}

function getFilteredAndSortedTasks() {
  const query = searchInput.value.trim().toLowerCase();
  const subject = subjectFilter.value;
  const status = statusFilter.value;
  const sortBy = sortSelect.value;

  const filtered = tasks.filter((task) => {
    const matchesQuery =
      task.title.toLowerCase().includes(query) ||
      task.notes.toLowerCase().includes(query);
    const matchesSubject = subject === "All" || task.subject === subject;
    const matchesStatus =
      status === "All" ||
      (status === "Completed" && task.completed) ||
      (status === "Pending" && !task.completed);

    return matchesQuery && matchesSubject && matchesStatus;
  });

  const priorityRank = { High: 1, Medium: 2, Low: 3 };

  filtered.sort((a, b) => {
    if (sortBy === "priority") {
      return priorityRank[a.priority] - priorityRank[b.priority];
    }
    if (sortBy === "name") {
      return a.title.localeCompare(b.title);
    }
    return new Date(a.dueDate) - new Date(b.dueDate);
  });

  return filtered;
}

function renderTasks() {
  const visibleTasks = getFilteredAndSortedTasks();
  taskListEl.innerHTML = "";

  if (visibleTasks.length === 0) {
    emptyStateEl.classList.remove("hidden");
  } else {
    emptyStateEl.classList.add("hidden");
  }

  visibleTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task-item ${task.completed ? "completed" : ""}`;

    li.innerHTML = `
      <div class="task-left">
        <input type="checkbox" class="task-check" ${task.completed ? "checked" : ""} aria-label="Mark ${task.title} complete" />
        <div>
          <div class="task-title">${escapeHtml(task.title)}</div>
          <div class="task-meta">
            <span class="tag">${escapeHtml(task.subject)}</span>
            <span class="tag ${task.priority.toLowerCase()}">${task.priority}</span>
            <span class="muted">Due: ${task.dueDate}</span>
          </div>
        </div>
      </div>
      <div class="task-actions">
        <button type="button" class="small-btn details-btn">Details</button>
        <button type="button" class="small-btn delete delete-btn">Delete</button>
      </div>
    `;

    li.querySelector(".task-check").addEventListener("change", () => toggleTask(task.id));
    li.querySelector(".details-btn").addEventListener("click", () => openTaskModal(task.id));
    li.querySelector(".delete-btn").addEventListener("click", () => deleteTask(task.id));

    taskListEl.appendChild(li);
  });

  updateStats();
}

function toggleTask(id) {
  tasks = tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();
}

// Form Validation & Submission
taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  titleErrorEl.textContent = "";
  dateErrorEl.textContent = "";

  const title = taskTitleInput.value.trim();
  const dueDate = taskDateInput.value;
  let isValid = true;

  if (title.length < 3) {
    titleErrorEl.textContent = "Please enter at least 3 characters for the task title.";
    isValid = false;
  }

  if (!dueDate) {
    dateErrorEl.textContent = "Please select a due date.";
    isValid = false;
  }

  if (!isValid) return;

  const newTask = {
    id: Date.now(),
    title,
    subject: taskSubjectInput.value,
    priority: taskPriorityInput.value,
    dueDate,
    notes: taskNotesInput.value.trim() || "No additional notes.",
    completed: false
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
  taskForm.reset();
});

[searchInput, subjectFilter, statusFilter, sortSelect].forEach((el) => {
  el.addEventListener("input", renderTasks);
  el.addEventListener("change", renderTasks);
});

// ==========================================
// 7. Task Details Modal (Popup)
// ==========================================
function openTaskModal(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  activeModalTaskId = id;
  modalTitle.textContent = task.title;
  modalSubject.textContent = task.subject;
  modalPriority.textContent = `${task.priority} Priority`;
  modalPriority.className = `tag ${task.priority.toLowerCase()}`;
  modalStatus.textContent = task.completed ? "Completed" : "Pending";
  modalDate.textContent = task.dueDate;
  modalNotes.textContent = task.notes;

  taskModal.classList.remove("hidden");
}

function closeModal() {
  taskModal.classList.add("hidden");
  activeModalTaskId = null;
}

closeModalBtn.addEventListener("click", closeModal);
modalCloseFooterBtn.addEventListener("click", closeModal);
taskModal.addEventListener("click", (e) => {
  if (e.target === taskModal) closeModal();
});

modalToggleCompleteBtn.addEventListener("click", () => {
  if (activeModalTaskId !== null) {
    toggleTask(activeModalTaskId);
    openTaskModal(activeModalTaskId);
  }
});

// ==========================================
// 8. Weekly Schedule
// ==========================================
function saveSchedule() {
  localStorage.setItem(STORAGE_KEYS.SCHEDULE, JSON.stringify(schedule));
}

function renderSchedule() {
  const items = (schedule[activeDay] || []).sort((a, b) => a.time.localeCompare(b.time));
  scheduleListEl.innerHTML = "";

  if (items.length === 0) {
    scheduleListEl.innerHTML = `<p class="muted">No classes or study blocks for ${activeDay} yet.</p>`;
    return;
  }

  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "schedule-card";
    card.innerHTML = `
      <div>
        <strong>${escapeHtml(item.name)}</strong>
        <p class="muted">${item.time} • ${escapeHtml(item.room || "Self-Study")}</p>
      </div>
      <button type="button" class="small-btn delete" aria-label="Remove block">✕</button>
    `;

    card.querySelector("button").addEventListener("click", () => {
      schedule[activeDay] = schedule[activeDay].filter((s) => s.id !== item.id);
      saveSchedule();
      renderSchedule();
    });

    scheduleListEl.appendChild(card);
  });
}

dayPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    dayPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    activeDay = pill.dataset.day;
    renderSchedule();
  });
});

scheduleForm.addEventListener("submit", (e) => {
  e.preventDefault();
  scheduleErrorEl.textContent = "";

  const name = classNameInput.value.trim();
  const time = classTimeInput.value;
  const room = classRoomInput.value.trim();

  if (!name || !time) {
    scheduleErrorEl.textContent = "Please enter both a class name and a time.";
    return;
  }

  if (!schedule[activeDay]) schedule[activeDay] = [];
  schedule[activeDay].push({ id: Date.now(), name, time, room });
  saveSchedule();
  renderSchedule();
  scheduleForm.reset();
});

// ==========================================
// 9. Focus Timer & Session Counter
// ==========================================
function updateTimerDisplay() {
  const mins = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
  const secs = String(timerSeconds % 60).padStart(2, "0");
  timerDisplayEl.textContent = `${mins}:${secs}`;
}

startTimerBtn.addEventListener("click", () => {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    if (timerSeconds > 0) {
      timerSeconds--;
      updateTimerDisplay();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;
      sessionCount++;
      updateSessionDisplay();
      alert("Great job! 25-minute study session complete!");
      timerSeconds = 25 * 60;
      updateTimerDisplay();
    }
  }, 1000);
});

pauseTimerBtn.addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
});

resetTimerBtn.addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  timerSeconds = 25 * 60;
  updateTimerDisplay();
});

function updateSessionDisplay() {
  sessionCountEl.textContent = sessionCount;
  localStorage.setItem(STORAGE_KEYS.SESSIONS, sessionCount);
}

increaseSessionBtn.addEventListener("click", () => {
  sessionCount++;
  updateSessionDisplay();
});

decreaseSessionBtn.addEventListener("click", () => {
  if (sessionCount > 0) {
    sessionCount--;
    updateSessionDisplay();
  }
});

// ==========================================
// 10. Helpers & Initialization
// ==========================================
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

resetDemoBtn.addEventListener("click", () => {
  tasks = [...DEFAULT_TASKS];
  schedule = structuredClone(DEFAULT_SCHEDULE);
  sessionCount = 0;
  saveTasks();
  saveSchedule();
  updateSessionDisplay();
  renderTasks();
  renderSchedule();
});

// Display today's formatted date
todayDateEl.textContent = new Date().toLocaleDateString("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric"
});

// Initial Render
renderTasks();
renderSchedule();
updateTimerDisplay();
updateSessionDisplay();