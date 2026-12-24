
document.addEventListener("DOMContentLoaded", () => {
    // =====================================
    // 1. Local Storage Keys
    // =====================================

    const THEME_KEY = "student-dashboard:theme";
    const NAME_KEY = "student-dashboard:name";
    const TASKS_KEY = "student-dashboard:tasks";

    // =====================================
    // 2. Helper Functions
    // =====================================

    function loadJSON(key, fallback) {
        try {
            const savedData = localStorage.getItem(key);

            if (savedData === null) {
                return fallback;
            }

            return JSON.parse(savedData);
        } catch (error) {
            console.error("Error loading data:", error);
            return fallback;
        }
    }

    function saveJSON(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error("Error saving data:", error);
        }
    }

    // =====================================
    // 3. Get Existing HTML Elements
    // =====================================

    const themeSwitch = document.querySelector("#theme-switch");
    const appContainer = document.querySelector(".app-container");
    const mainContent = document.querySelector(".main-content");
    const topbar = document.querySelector(".topbar");
    const pageHeader = document.querySelector(".page-header");
    const dashboardGrid = document.querySelector(".dashboard-grid");
    const profileName = document.querySelector(".user-name");
    const profileAvatar = document.querySelector(".avatar");

    if (!appContainer || !mainContent) {
        return;
    }

    // =====================================
    // 4. Create New Elements Safely
    // =====================================

    function createElement(tag, className, text) {
        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== undefined) {
            element.textContent = text;
        }

        return element;
    }

    // =====================================
    // 5. Live Clock
    // =====================================

    const clock = createElement("span", "dashboard-clock");

    if (topbar) {
        topbar.appendChild(clock);
    }

    let clockTimer = null;

    function updateClock() {
        const now = new Date();
    
        clock.textContent = now.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true
        });
    
        clock.setAttribute(
            "aria-label",
            `Current time: ${clock.textContent}`
        );
    }

    function startClock() {
        if (clockTimer !== null) {
            clearInterval(clockTimer);
        }

        updateClock();
        clockTimer = setInterval(updateClock, 1000);
    }

    startClock();

    // =====================================
    // 6. Theme Mode
    // =====================================

    const themeLabel = createElement(
        "span",
        "theme-button-text"
    );

    const themeLabelContainer = document.querySelector(
        ".theme-toggle-btn span"
    );

    if (themeLabelContainer) {
        themeLabelContainer.appendChild(themeLabel);
    }

    function applyTheme(theme) {
        const isDark = theme === "dark";

        if (themeSwitch) {
            themeSwitch.checked = !isDark;
        }

        themeLabel.textContent = isDark
            ? "Switch to light"
            : "Switch to dark";
    }

    let savedTheme = null;

    try {
        savedTheme = localStorage.getItem(THEME_KEY);
    } catch (error) {
        console.error("Could not read saved theme:", error);
    }

    let currentTheme;

    if (savedTheme === "light" || savedTheme === "dark") {
        currentTheme = savedTheme;
    } else {
        currentTheme = window.matchMedia(
            "(prefers-color-scheme: dark)"
        ).matches ? "dark" : "light";
    }

    applyTheme(currentTheme);

    if (themeSwitch) {
        themeSwitch.addEventListener("change", () => {
            currentTheme = themeSwitch.checked ? "light" : "dark";

            applyTheme(currentTheme);

            try {
                localStorage.setItem(THEME_KEY, currentTheme);
            } catch (error) {
                console.error("Could not save theme:", error);
            }
        });
    }

    // =====================================
    // 7. Name Feature
    // =====================================

    const nameSection = createElement("section", "dashboard-extra-card");
    const nameTitle = createElement("h3", "", "Your name");

    const nameInput = createElement("input", "dashboard-input");
    nameInput.type = "text";
    nameInput.id = "name-input";
    nameInput.name = "name";
    nameInput.placeholder = "Enter your name";

    const saveNameButton = createElement(
        "button",
        "dashboard-action-button",
        "Save name"
    );

    saveNameButton.type = "button";

    const forgetNameButton = createElement(
        "button",
        "dashboard-secondary-button",
        "Forget me"
    );

    forgetNameButton.type = "button";

    const nameMessage = createElement("p", "dashboard-greeting");
    nameMessage.id = "greeting";

    nameSection.append(
        nameTitle,
        nameInput,
        saveNameButton,
        forgetNameButton,
        nameMessage
    );

    if (dashboardGrid) {
        dashboardGrid.after(nameSection);
    } else {
        mainContent.appendChild(nameSection);
    }

    let savedName = "";

    try {
        savedName = localStorage.getItem(NAME_KEY) || "";
    } catch (error) {
        console.error("Could not load name:", error);
    }

    function updateGreeting() {
        if (savedName.trim()) {
            nameMessage.textContent = `Welcome back, ${savedName}!`;
    
            if (profileName) {
                profileName.textContent = savedName;
            }
    
            if (profileAvatar) {
                profileAvatar.textContent = savedName
                    .split(" ")
                    .filter(Boolean)
                    .map(word => word[0])
                    .join("")
                    .substring(0, 2)
                    .toUpperCase();
            }
    
        } else {
            nameMessage.textContent = "Welcome, student!";
    
            if (profileName) {
                profileName.textContent = "Student";
            }
    
            if (profileAvatar) {
                profileAvatar.textContent = "ST";
            }
        }
    }

    updateGreeting();

    saveNameButton.addEventListener("click", () => {
        const newName = nameInput.value.trim();

        if (newName === "") {
            return;
        }

        savedName = newName;

        try {
            localStorage.setItem(NAME_KEY, savedName);
        } catch (error) {
            console.error("Could not save name:", error);
        }

        nameInput.value = "";
        updateGreeting();
    });

    forgetNameButton.addEventListener("click", () => {
        if (!savedName) {
            return;
        }

        const confirmed = confirm("Forget your saved name?");

        if (!confirmed) {
            return;
        }

        savedName = "";

        try {
            localStorage.removeItem(NAME_KEY);
        } catch (error) {
            console.error("Could not remove name:", error);
        }

        updateGreeting();
    });

    // =====================================
    // 8. Tasks Feature
    // =====================================

    const tasksSection = createElement("section", "dashboard-extra-card");
    const tasksTitle = createElement("h3", "", "My Tasks");
    const taskSummary = createElement("p", "dashboard-empty");

const clearCompletedButton = createElement(
    "button",
    "dashboard-action-button",
    "Clear Completed"
);

clearCompletedButton.type = "button";

    const taskForm = createElement("form", "dashboard-task-form");
    taskForm.id = "task-form";

    const taskInput = createElement("input", "dashboard-input");
    taskInput.type = "text";
    taskInput.id = "task-input";
    taskInput.name = "task";
    taskInput.placeholder = "New task";

    const addTaskButton = createElement(
        "button",
        "dashboard-action-button",
        "Add task"
    );

    addTaskButton.type = "submit";

    taskForm.append(taskInput, addTaskButton);
    const taskMessage = createElement("p", "dashboard-empty");
taskMessage.setAttribute("aria-live", "polite");

    const filtersContainer = createElement(
        "div",
        "dashboard-task-filters"
    );

    const taskList = createElement("div", "dashboard-task-list");
    taskList.id = "task-list";

    const taskEmpty = createElement(
        "p",
        "dashboard-empty",
        "No tasks yet."
    );

    taskEmpty.id = "task-empty";

    tasksSection.append(
        tasksTitle,
        taskSummary,
        taskForm,
        taskMessage,
        filtersContainer,
        clearCompletedButton,
        taskList,
        taskEmpty
    );

    nameSection.after(tasksSection);

    let tasks = loadJSON(TASKS_KEY, []);

    if (!Array.isArray(tasks)) {
        tasks = [];
    }

    let currentFilter = "all";
    // =====================================
// Read filter from URL
// =====================================

function updateURLFilter(filter) {
    const currentURL = new URL(window.location.href);

    currentURL.searchParams.set("filter", filter);

    history.replaceState(
        null,
        "",
        currentURL.pathname +
        currentURL.search +
        currentURL.hash
    );
}

const urlParams = new URLSearchParams(window.location.search);
const requestedFilter = urlParams.get("filter");

if (
    requestedFilter === "all" ||
    requestedFilter === "pending" ||
    requestedFilter === "done"
) {
    currentFilter = requestedFilter;
} else {
    currentFilter = "all";
    updateURLFilter("all");
}

const filterNames = ["all", "pending", "done"];
const resetFilterButton = createElement(
    "button",
    "dashboard-secondary-button",
    "Reset Filter"
);

resetFilterButton.type = "button";

resetFilterButton.addEventListener("click", () => {
    currentFilter = "all";
    updateURLFilter("all");
    renderTasks();
});

    function renderFilters() {
        filtersContainer.replaceChildren();
        filtersContainer.appendChild(resetFilterButton);

        filterNames.forEach((filter) => {
            const button = createElement(
                "button",
                "dashboard-filter-button",
                filter.charAt(0).toUpperCase() + filter.slice(1)
            );

            button.type = "button";

            if (currentFilter === filter) {
                button.classList.add("active");
            }

            button.addEventListener("click", () => {
                currentFilter = filter;
                updateURLFilter(filter);
                renderTasks();
            });

            filtersContainer.appendChild(button);
        });
    }

    function renderTasks() {
        taskList.replaceChildren();
        const completedCount = tasks.filter(task => task.done).length;

taskSummary.textContent =
    `${tasks.length} tasks | ${completedCount} completed | ${tasks.length - completedCount} pending`;

clearCompletedButton.hidden = completedCount === 0;

        const filteredTasks = tasks.filter((task) => {
            if (currentFilter === "pending") {
                return !task.done;
            }

            if (currentFilter === "done") {
                return task.done;
            }

            return true;
        });

        if (filteredTasks.length === 0) {
            taskEmpty.textContent = tasks.length === 0
                ? "No tasks yet."
                : "No tasks in this view.";

            taskEmpty.hidden = false;
        } else {
            taskEmpty.hidden = true;
        }

        filteredTasks.forEach((task) => {
            const taskRow = createElement("div", "dashboard-task-row");

            const taskLabel = createElement(
                "label",
                "dashboard-task-label"
            );

            const checkbox = createElement("input");

            checkbox.type = "checkbox";
            checkbox.checked = Boolean(task.done);
            checkbox.name = `task-${task.id}`;

            const taskText = createElement("span", "", task.text);

            if (task.done) {
                taskText.classList.add("completed");
            }

            checkbox.addEventListener("change", () => {
                tasks = tasks.map((item) => {
                    if (item.id === task.id) {
                        return {
                            ...item,
                            done: checkbox.checked
                        };
                    }

                    return item;
                });

                saveJSON(TASKS_KEY, tasks);
                renderTasks();
            });

            taskLabel.append(checkbox, taskText);

            const deleteButton = createElement(
                "button",
                "dashboard-delete-button",
                "Delete"
            );

            deleteButton.type = "button";

            deleteButton.addEventListener("click", () => {
                tasks = tasks.filter((item) => item.id !== task.id);

                saveJSON(TASKS_KEY, tasks);
                renderTasks();
            });

            taskRow.append(taskLabel, deleteButton);
            taskList.appendChild(taskRow);
        });

        renderFilters();
    }

    clearCompletedButton.addEventListener("click", () => {
        tasks = tasks.filter(task => !task.done);
    
        saveJSON(TASKS_KEY, tasks);
        renderTasks();
    });
         
    taskForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const taskText = taskInput.value.trim();

        if (taskText === "") {
            taskMessage.textContent = "Please enter a task.";
            return;
        }
        
        const alreadyExists = tasks.some(
            task => task.text.trim().toLowerCase() === taskText.toLowerCase()
        );
        
        if (alreadyExists) {
            taskMessage.textContent = "This task already exists.";
            return;
        }
        
        taskMessage.textContent = "";

        let newTaskId = Date.now();

while (tasks.some(task => task.id === newTaskId)) {
    newTaskId++;
}

const newTask = {
    id: newTaskId,
    text: taskText,
    done: false
};

        tasks = [...tasks, newTask];

        saveJSON(TASKS_KEY, tasks);

        taskInput.value = "";
        currentFilter = "all";

        updateURLFilter("all");
        renderTasks();
    });

    renderTasks();

    // =====================================
    // 9. Offline / Online Status
    // =====================================

    const offlineBanner = createElement(
        "div",
        "dashboard-offline-banner",
        "You are offline. Your changes are still saved on this device."
    );

    offlineBanner.id = "offline-banner";

    if (topbar) {
        topbar.after(offlineBanner);
    } else {
        mainContent.prepend(offlineBanner);
    }

    function updateOnlineStatus() {
        offlineBanner.hidden = navigator.onLine;
    }

    window.addEventListener("online", updateOnlineStatus);
    window.addEventListener("offline", updateOnlineStatus);

    updateOnlineStatus();
});