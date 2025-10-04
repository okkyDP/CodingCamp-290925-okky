const taskInput = document.getElementById("taskInput");
const deadlineInput = document.getElementById("deadlineInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");
const progressText = document.getElementById("progressText");
const progressBar = document.getElementById("progressBar");
const searchInput = document.getElementById("searchInput");
const deleteAllBtn = document.getElementById("deleteAllBtn");
const deadlineWarning = document.getElementById("deadline-warning");
const filterSelect = document.getElementById("filterSelect");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let countdownInterval;

function renderTasks() {
    taskList.innerHTML = "";
    let completed = 0;

    // filter
    let filteredTasks = tasks.filter(task => {
        if (filterSelect.value === "completed") return task.completed;
        if (filterSelect.value === "pending") return !task.completed;
        if (filterSelect.value === "overdue") return !task.completed && new Date(task.deadline) < new Date();
        return true; // all
    });

    // sort deadline terdekat dulu
    filteredTasks.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

    filteredTasks.forEach((task, index) => {
        if (task.completed) completed++;

        const tr = document.createElement("tr");
        tr.className = "task-row";

        tr.innerHTML = `
      <td class="${task.completed ? "line-through text-gray-400" : ""}">${task.text}</td>
      <td>${new Date(task.deadline).toLocaleString()}</td>
      <td><span class="task-status ${task.completed ? "completed" : "pending"}">${task.completed ? "Completed" : "Pending"}</span></td>
      <td>
        <span onclick="toggleTask(${tasks.indexOf(task)})" class="action-btn">✅</span>
        <span onclick="editTask(${tasks.indexOf(task)})" class="action-btn">✏️</span>
        <span onclick="deleteTask(${tasks.indexOf(task)})" class="action-btn">🗑️</span>
      </td>
    `;
        taskList.appendChild(tr);
    });

    totalTasks.textContent = tasks.length;
    completedTasks.textContent = tasks.filter(t => t.completed).length;
    pendingTasks.textContent = tasks.filter(t => !t.completed).length;
    const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
    progressText.textContent = `${progress}%`;
    progressBar.style.width = `${progress}%`;

    localStorage.setItem("tasks", JSON.stringify(tasks));
    checkNearestDeadline();
}

function addTask() {
    const text = taskInput.value.trim();
    const deadline = deadlineInput.value;

    if (!text || !deadline) {
        alert("Please fill in both task and deadline.");
        return;
    }

    tasks.push({ text, deadline, completed: false });
    taskInput.value = "";
    deadlineInput.value = "";
    renderTasks();
}

function toggleTask(index) {
    tasks[index].completed = !tasks[index].completed;
    renderTasks();
}

function editTask(index) {
    const newText = prompt("Edit task:", tasks[index].text);
    if (newText !== null && newText.trim() !== "") {
        tasks[index].text = newText.trim();
        renderTasks();
    }
}

function deleteTask(index) {
    if (confirm("Are you sure you want to delete this task?")) {
        tasks.splice(index, 1);
        renderTasks();
    }
}

deleteAllBtn.addEventListener("click", () => {
    if (confirm("Are you sure you want to delete ALL tasks?")) {
        tasks = [];
        renderTasks();
    }
});

// Deadline countdown
function checkNearestDeadline() {
    clearInterval(countdownInterval);

    if (tasks.length === 0) {
        deadlineWarning.innerHTML = "";
        deadlineWarning.className = "deadline-warning";
        return;
    }

    const nearest = tasks
        .filter((t) => !t.completed)
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))[0];

    if (!nearest) {
        deadlineWarning.innerHTML = "";
        deadlineWarning.className = "deadline-warning";
        return;
    }

    function updateCountdown() {
        const now = new Date();
        const deadline = new Date(nearest.deadline);
        const diffTime = deadline - now;

        if (diffTime > 0) {
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
            const diffHours = Math.floor((diffTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const diffMinutes = Math.floor((diffTime % (1000 * 60 * 60)) / (1000 * 60));
            const diffSeconds = Math.floor((diffTime % (1000 * 60)) / 1000);

            deadlineWarning.innerHTML = `⚠️ Task "<strong>${nearest.text}</strong>" deadline in 
        ${diffDays}d ${diffHours}h ${diffMinutes}m ${diffSeconds}s 
        (${deadline.toLocaleString()})`;

            if (diffTime < 60 * 60 * 1000) {
                deadlineWarning.className = "deadline-warning red";
            } else if (diffTime < 24 * 60 * 60 * 1000) {
                deadlineWarning.className = "deadline-warning orange";
            } else {
                deadlineWarning.className = "deadline-warning green";
            }
        } else {
            deadlineWarning.innerHTML = `⚠️ Task "<strong>${nearest.text}</strong>" is overdue! (${deadline.toLocaleString()})`;
            deadlineWarning.className = "deadline-warning red";
            clearInterval(countdownInterval);
        }
    }

    updateCountdown();
    countdownInterval = setInterval(updateCountdown, 1000);
}

addBtn.addEventListener("click", addTask);
filterSelect.addEventListener("change", renderTasks);

searchInput.addEventListener("input", (e) => {
    const term = e.target.value.toLowerCase();
    const rows = taskList.querySelectorAll("tr");
    rows.forEach((row) => {
        const text = row.firstChild.textContent.toLowerCase();
        row.style.display = text.includes(term) ? "" : "none";
    });
});

renderTasks();
