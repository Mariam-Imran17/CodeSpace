/* =================================
   CODESPACE STUDENT DASHBOARD
================================= */

const $ = id => document.getElementById(id);

const STORAGE_KEY = "codespaceDashboardData";

const defaultData = {
  name: "Maryam Imran",

  schedule: [
    {day:"Monday",time:"09:00 AM",subject:"Database Systems",type:"University"},
    {day:"Monday",time:"11:00 AM",subject:"Operating System",type:"University"},
    {day:"Tuesday",time:"10:00 AM",subject:"Python Practice",type:"Self Study"},
    {day:"Wednesday",time:"09:00 AM",subject:"Visual Programming",type:"University"},
    {day:"Thursday",time:"11:00 AM",subject:"HCI Preparation",type:"Self Study"},
    {day:"Friday",time:"10:00 AM",subject:"DSA Practice",type:"Coding"}
  ],

  assignments: [
    {id:1,title:"Operating System Assignment",subject:"Operating System",due:"2026-12-02",completed:false},
    {id:2,title:"HCI Notes Preparation",subject:"HCI",due:"2026-12-04",completed:false},
    {id:3,title:"Python Project",subject:"Python",due:"2026-12-07",completed:false},
    {id:4,title:"Database Assignment",subject:"Database",due:"2026-11-25",completed:true}
  ],

  todos: [
    {id:1,text:"Revise Operating System notes",done:false},
    {id:2,text:"Practice Python coding",done:false},
    {id:3,text:"Complete Database assignment",done:true}
  ],

  goals: [
    {id:1,text:"Practice Python for 30 minutes",done:false},
    {id:2,text:"Complete 5 DSA topics",done:false},
    {id:3,text:"Revise university lectures",done:true},
    {id:4,text:"Complete one mini project",done:false}
  ],

  dsa: [
    {name:"Arrays",done:true},
    {name:"Strings",done:true},
    {name:"Linked Lists",done:true},
    {name:"Stacks",done:true},
    {name:"Queues",done:true},
    {name:"Searching",done:true},
    {name:"Sorting",done:true},
    {name:"Recursion",done:true},
    {name:"Trees",done:true},
    {name:"Graphs",done:true},
    {name:"Hash Tables",done:true},
    {name:"Binary Search",done:true},
    {name:"Dynamic Programming",done:false},
    {name:"Greedy Algorithms",done:false},
    {name:"Backtracking",done:false},
    {name:"Heaps",done:false},
    {name:"Tries",done:false},
    {name:"Two Pointers",done:false},
    {name:"Sliding Window",done:false},
    {name:"Bit Manipulation",done:false}
  ],

  skills: [
    {name:"Python",progress:70},
    {name:"HTML & CSS",progress:85},
    {name:"JavaScript",progress:45},
    {name:"Database",progress:60},
    {name:"Operating System",progress:50},
    {name:"Data Structures",progress:40}
  ],

  codingDays: [],
  codingHours: 6.5
};

let data;

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

  data = saved
    ? {...defaultData, ...saved}
    : JSON.parse(JSON.stringify(defaultData));

} catch {
  data = JSON.parse(JSON.stringify(defaultData));
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function nextId(items) {
  return Math.max(0, ...items.map(item => item.id || 0)) + 1;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  })[char]);
}

/* =================================
   TOAST MESSAGE
================================= */

function toast(message) {
  const box = $("toast");
  box.textContent = message;
  box.classList.add("show");

  clearTimeout(window.toastTimer);

  window.toastTimer = setTimeout(() => {
    box.classList.remove("show");
  }, 2500);
}

/* =================================
   SIDEBAR PAGE NAVIGATION
================================= */

// Mobile menu button - sidebar open / close
$("menuBtn").addEventListener("click", () => {
  $("sidebar").classList.toggle("open");
});

const pageNames = {
  overview:"Overview",
  timetable:"Weekly timetable",
  assignments:"Assignments & deadlines",
  coding:"Coding streak",
  dsa:"DSA tracker",
  preparation:"Self preparation",
  todo:"To-do list",
  goals:"Weekly goals",
  settings:"Settings"
};

function openPage(page) {

  document.querySelectorAll(".page").forEach(section => {
    section.classList.remove("active");
  });

  document.querySelectorAll(".nav-link[data-page]").forEach(button => {
    button.classList.remove("active");
  });

  const selectedPage = document.getElementById("page-" + page);

  if (!selectedPage) {
    alert("Page not found: " + page);
    return;
  }

  selectedPage.classList.add("active");

  const activeButton = document.querySelector(
    `.nav-link[data-page="${page}"]`
  );

  if (activeButton) {
    activeButton.classList.add("active");
  }

  document.getElementById("crumb").textContent =
    pageNames[page];

  document.getElementById("sidebar").classList.remove("open");

  renderAll();
}

document.querySelectorAll(".nav-link[data-page]").forEach(button => {

  button.addEventListener("click", function() {
    openPage(this.dataset.page);
  });

});

document.querySelectorAll("[data-go]").forEach(button => {

  button.addEventListener("click", function() {
    openPage(this.dataset.go);
  });

});

/* =================================
   DATE
================================= */

function updateDate() {
  $("todayDate").textContent =
    new Date().toLocaleDateString("en-US", {
      weekday:"short",
      day:"numeric",
      month:"short",
      year:"numeric"
    });
}

/* =================================
   COMMON DIALOG SYSTEM
================================= */

let dialogCallback = null;

function field(label,name,type="text",value="",options=[]) {
  let control = "";

  if (type === "select") {
    control = `
      <select name="${name}" required>
        ${options.map(option => `
          <option value="${escapeHTML(option)}"
            ${option === value ? "selected" : ""}>
            ${escapeHTML(option)}
          </option>
        `).join("")}
      </select>`;
  } else {
    control = `
      <input
        name="${name}"
        type="${type}"
        value="${escapeHTML(value)}"
        ${type === "date" ? "" : ""}
        required
      >`;
  }

  return `
    <label>
      ${label}
      ${control}
    </label>`;
}

function openDialog(title,fields,callback) {
  $("dialogTitle").textContent = title;
  $("dialogFields").innerHTML = fields;
  dialogCallback = callback;
  $("itemDialog").showModal();
}

$("dialogForm").addEventListener("submit", event => {
  if (event.submitter?.value === "cancel") return;

  event.preventDefault();

  const formData = new FormData(event.currentTarget);
  const values = Object.fromEntries(formData.entries());

  if (!event.currentTarget.reportValidity()) return;

  if (dialogCallback) dialogCallback(values);

  $("itemDialog").close();
  $("dialogForm").reset();
  dialogCallback = null;
  saveData();
  renderAll();
});

/* =================================
   TIMETABLE
================================= */

function renderSchedule() {
  const rows = data.schedule.map((item,index) => `
    <tr>
      <td>${escapeHTML(item.day)}</td>
      <td>${escapeHTML(item.time)}</td>
      <td>${escapeHTML(item.subject)}</td>
      <td><span class="status">${escapeHTML(item.type)}</span></td>
      <td>
        <button class="small-btn delete"
          onclick="deleteSchedule(${index})">Delete</button>
      </td>
    </tr>
  `).join("");

  $("scheduleTable").innerHTML =
    rows || `<tr><td colspan="5">No schedule added yet.</td></tr>`;

  renderWeekPreview(selectedDay);
}

let selectedDay = new Date().toLocaleDateString("en-US", {
  weekday:"long"
});

const weekDays = [
  "Monday","Tuesday","Wednesday",
  "Thursday","Friday","Saturday","Sunday"
];

function renderWeekPreview(day) {
  $("weekStrip").innerHTML = weekDays.map((d,index) => `
    <div class="day-box ${d === day ? "selected" : ""}"
      onclick="selectDay('${d}')">
      <small>${d.slice(0,3)}</small>
      <strong>${index+1}</strong>
    </div>
  `).join("");

  const entries = data.schedule.filter(item => item.day === day);

  $("todaySchedule").innerHTML = entries.length
    ? entries.map(item => `
      <div class="schedule-item">
        <div class="schedule-dot"></div>
        <div>
          <strong>${escapeHTML(item.subject)}</strong>
          <small>${escapeHTML(item.time)} · ${escapeHTML(item.type)}</small>
        </div>
      </div>
    `).join("")
    : `<div class="empty-state">No activities planned for ${day}.</div>`;
}

function selectDay(day) {
  selectedDay = day;
  renderWeekPreview(day);
}

$("addScheduleBtn").addEventListener("click", () => {
  openDialog("Add time slot",`
    ${field("Day","day","select","Monday",weekDays)}
    ${field("Time","time","text","09:00 AM")}
    ${field("Subject / Activity","subject")}
    ${field("Type","type","select","University",[
      "University","Self Study","Coding","Personal"
    ])}
  `, values => {
    data.schedule.push(values);
    toast("Time slot added!");
  });
});

function deleteSchedule(index) {
  if (!confirm("Delete this time slot?")) return;
  data.schedule.splice(index,1);
  saveData();
  renderAll();
  toast("Time slot deleted!");
}

/* =================================
   ASSIGNMENTS
================================= */

function renderAssignments() {
  const active = data.assignments.filter(a => !a.completed);
  const completed = data.assignments.filter(a => a.completed);

  const today = new Date();
  today.setHours(0,0,0,0);

  const soon = active.filter(a => {
    const due = new Date(a.due + "T00:00:00");
    const days = (due - today) / 86400000;
    return days >= 0 && days <= 3;
  });

  $("activeAssignments").textContent = active.length;
  $("completedAssignments").textContent = completed.length;
  $("dueSoon").textContent = soon.length;
  $("assignmentStat").textContent = active.length + " active";

  $("assignmentList").innerHTML = data.assignments.length
    ? data.assignments.map(a => `
      <div class="assignment-card">
        <div>
          <strong>${escapeHTML(a.title)}</strong>
          <small>${escapeHTML(a.subject)} · Due: ${escapeHTML(a.due)}</small>
          <div class="item-actions">
            <button class="small-btn"
              onclick="editAssignment(${a.id})">Edit</button>
            <button class="small-btn"
              onclick="toggleAssignment(${a.id})">
              ${a.completed ? "Reopen" : "Complete"}
            </button>
            <button class="small-btn delete"
              onclick="deleteAssignment(${a.id})">Delete</button>
          </div>
        </div>
        <span class="status ${a.completed ? "completed" : ""}">
          ${a.completed ? "Completed" : "Active"}
        </span>
      </div>
    `).join("")
    : `<div class="empty-state">No assignments yet.</div>`;

  const upcoming = active.slice().sort((a,b) =>
    a.due.localeCompare(b.due)
  ).slice(0,3);

  $("overviewAssignments").innerHTML = upcoming.length
    ? upcoming.map(a => `
      <div class="assignment-card">
        <div>
          <strong>${escapeHTML(a.title)}</strong>
          <small>Due: ${escapeHTML(a.due)}</small>
        </div>
        <span class="status">Active</span>
      </div>
    `).join("")
    : `<div class="empty-state">All caught up!</div>`;
}

$("addAssignmentBtn").addEventListener("click", () => {
  openDialog("Add assignment",`
    ${field("Assignment title","title")}
    ${field("Subject","subject")}
    ${field("Due date","due","date")}
  `, values => {
    data.assignments.push({
      id:nextId(data.assignments),
      ...values,
      completed:false
    });
    toast("Assignment added!");
  });
});

function editAssignment(id) {
  const a = data.assignments.find(x => x.id === id);
  if (!a) return;

  openDialog("Edit assignment",`
    ${field("Assignment title","title","text",a.title)}
    ${field("Subject","subject","text",a.subject)}
    ${field("Due date","due","date",a.due)}
  `, values => {
    Object.assign(a,values);
    toast("Assignment updated!");
  });
}

function toggleAssignment(id) {
  const a = data.assignments.find(x => x.id === id);
  if (!a) return;
  a.completed = !a.completed;
  saveData();
  renderAll();
  toast("Assignment status updated!");
}

function deleteAssignment(id) {
  if (!confirm("Delete this assignment?")) return;
  data.assignments = data.assignments.filter(a => a.id !== id);
  saveData();
  renderAll();
  toast("Assignment deleted!");
}

/* =================================
   CODING STREAK
================================= */

function getTodayKey() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth()+1).padStart(2,"0");
  const day = String(d.getDate()).padStart(2,"0");
  return `${year}-${month}-${day}`;
}

function calculateStreak() {
  let count = 0;
  let date = new Date();

  while (true) {
    const key = date.toLocaleDateString("en-CA");
    if (!data.codingDays.includes(key)) {
      if (count === 0) {
        date.setDate(date.getDate()-1);
        const yesterday = date.toLocaleDateString("en-CA");
        if (!data.codingDays.includes(yesterday)) break;
      } else break;
    } else {
      count++;
      date.setDate(date.getDate()-1);
    }
  }

  return count;
}

function renderCoding() {
  const streak = calculateStreak();

  $("codingStreak").textContent = streak;
  $("streakStat").textContent = streak + " days";

  const calendar = [];

  for (let i=6;i>=0;i--) {
    const date = new Date();
    date.setDate(date.getDate()-i);
    const key = date.toLocaleDateString("en-CA");

    calendar.push(`
      <div class="streak-day ${data.codingDays.includes(key) ? "done" : ""}">
        ${data.codingDays.includes(key) ? "✓" : date.getDate()}
      </div>
    `);
  }

  $("streakCalendar").innerHTML = calendar.join("");

  $("codingLanguages").innerHTML = data.skills.map(skill => `
    <div class="skill-row">
      <div class="skill-info">
        <strong>${escapeHTML(skill.name)}</strong>
        <span>${skill.progress}%</span>
      </div>
      <div class="progress-track">
        <i style="width:${skill.progress}%"></i>
      </div>
    </div>
  `).join("");
}

$("logCodingBtn").addEventListener("click", () => {
  const today = getTodayKey();

  if (data.codingDays.includes(today)) {
    toast("You have already logged today's coding!");
    return;
  }

  data.codingDays.push(today);
  saveData();
  renderAll();
  toast("Great! Today's coding logged 🔥");
});

/* =================================
   DSA TRACKER
================================= */

function renderDSA() {
  const completed = data.dsa.filter(t => t.done).length;
  const total = data.dsa.length;
  const percent = total ? Math.round(completed/total*100) : 0;

  $("dsaCount").textContent = completed;
  $("dsaTotal").textContent = total;
  $("dsaPercent").textContent = percent + "%";
  $("dsaStat").textContent = completed + " / " + total;
  $("dsaMini").style.width = percent + "%";
  $("dsaProgressBar").style.width = percent + "%";

  $("dsaTopics").innerHTML = data.dsa.map((topic,index) => `
    <div class="topic-card">
      <h3>${escapeHTML(topic.name)}</h3>
      <p>Data Structures & Algorithms</p>
      <label>
        <input type="checkbox"
          ${topic.done ? "checked" : ""}
          onchange="toggleDSA(${index},this.checked)">
        ${topic.done ? "Completed" : "Mark as completed"}
      </label>
      <div class="item-actions">
        <button class="small-btn delete"
          onclick="deleteDSA(${index})">Delete</button>
      </div>
    </div>
  `).join("");
}

function toggleDSA(index,checked) {
  data.dsa[index].done = checked;
  saveData();
  renderAll();
  toast("DSA progress updated!");
}

$("addDsaBtn").addEventListener("click", () => {
  openDialog("Add DSA topic",`
    ${field("Topic name","name")}
  `, values => {
    data.dsa.push({
      name:values.name,
      done:false
    });
    toast("New DSA topic added!");
  });
});

function deleteDSA(index) {
  if (!confirm("Delete this topic?")) return;
  data.dsa.splice(index,1);
  saveData();
  renderAll();
  toast("Topic deleted!");
}

/* =================================
   SELF PREPARATION
================================= */

function renderSkills() {
  $("overviewSkills").innerHTML = data.skills.slice(0,4).map(skill => `
    <div class="skill-row">
      <div class="skill-info">
        <strong>${escapeHTML(skill.name)}</strong>
        <span>${skill.progress}%</span>
      </div>
      <div class="progress-track">
        <i style="width:${skill.progress}%"></i>
      </div>
    </div>
  `).join("");

  $("skillGrid").innerHTML = data.skills.map((skill,index) => `
    <div class="skill-card">
      <h3>${escapeHTML(skill.name)}</h3>
      <p>Personal learning progress</p>
      <div class="skill-info">
        <strong>Progress</strong>
        <span>${skill.progress}%</span>
      </div>
      <div class="progress-track">
        <i style="width:${skill.progress}%"></i>
      </div>
      <div class="item-actions">
        <button class="small-btn"
          onclick="editSkill(${index})">Update progress</button>
        <button class="small-btn delete"
          onclick="deleteSkill(${index})">Delete</button>
      </div>
    </div>
  `).join("");
}

$("addSkillBtn").addEventListener("click", () => {
  openDialog("Add subject",`
    ${field("Subject name","name")}
    ${field("Progress (%)","progress","number","0")}
  `, values => {
    const progress = Number(values.progress);
    if (progress < 0 || progress > 100) {
      toast("Progress must be between 0 and 100.");
      return;
    }

    data.skills.push({
      name:values.name,
      progress
    });
    toast("Subject added!");
  });
});

function editSkill(index) {
  const skill = data.skills[index];

  openDialog("Update progress",`
    ${field("Subject name","name","text",skill.name)}
    ${field("Progress (%)","progress","number",String(skill.progress))}
  `, values => {
    const progress = Number(values.progress);
    if (progress < 0 || progress > 100) {
      toast("Progress must be between 0 and 100.");
      return;
    }

    skill.name = values.name;
    skill.progress = progress;
    toast("Progress updated!");
  });
}

function deleteSkill(index) {
  if (!confirm("Delete this subject?")) return;
  data.skills.splice(index,1);
  saveData();
  renderAll();
  toast("Subject deleted!");
}

/* =================================
   TODO LIST
================================= */

function renderTodos() {
  const remaining = data.todos.filter(t => !t.done).length;

  $("todoCount").textContent = remaining + " tasks left";

  $("todoList").innerHTML = data.todos.length
    ? data.todos.map(todo => `
      <div class="todo-item ${todo.done ? "done" : ""}">
        <input type="checkbox"
          ${todo.done ? "checked" : ""}
          onchange="toggleTodo(${todo.id})">
        <span>${escapeHTML(todo.text)}</span>
        <button class="small-btn delete"
          onclick="deleteTodo(${todo.id})">Delete</button>
      </div>
    `).join("")
    : `<div class="empty-state">Your task list is empty. Add a new task!</div>`;

  $("overviewTodos").innerHTML = data.todos.filter(t => !t.done)
    .slice(0,3).map(todo => `
      <div class="todo-item">
        <input type="checkbox"
          onchange="toggleTodo(${todo.id})">
        <span>${escapeHTML(todo.text)}</span>
      </div>
    `).join("") || `<div class="empty-state">No pending tasks!</div>`;
}

$("todoForm").addEventListener("submit",event => {
  event.preventDefault();

  const text = $("todoInput").value.trim();
  if (!text) return;

  data.todos.push({
    id:nextId(data.todos),
    text,
    done:false
  });

  $("todoInput").value = "";
  saveData();
  renderAll();
  toast("Task added!");
});

function toggleTodo(id) {
  const todo = data.todos.find(t => t.id === id);
  if (!todo) return;

  todo.done = !todo.done;
  saveData();
  renderAll();
}

function deleteTodo(id) {
  data.todos = data.todos.filter(t => t.id !== id);
  saveData();
  renderAll();
  toast("Task deleted!");
}

$("clearCompleted").addEventListener("click", () => {
  data.todos = data.todos.filter(t => !t.done);
  saveData();
  renderAll();
  toast("Completed tasks cleared!");
});

/* =================================
   WEEKLY GOALS
================================= */

function renderGoals() {
  const completed = data.goals.filter(g => g.done).length;

  $("goalCount").textContent =
    completed + " / " + data.goals.length + " completed";

  $("goalList").innerHTML = data.goals.length
    ? data.goals.map(goal => `
      <div class="goal-item ${goal.done ? "done" : ""}">
        <input type="checkbox"
          ${goal.done ? "checked" : ""}
          onchange="toggleGoal(${goal.id})">
        <span>${escapeHTML(goal.text)}</span>
        <button class="small-btn delete"
          onclick="deleteGoal(${goal.id})">Delete</button>
      </div>
    `).join("")
    : `<div class="empty-state">Add your first weekly goal!</div>`;
}

$("addGoalBtn").addEventListener("click", () => {
  openDialog("Add weekly goal",`
    ${field("Goal description","text")}
  `, values => {
    data.goals.push({
      id:nextId(data.goals),
      text:values.text,
      done:false
    });
    toast("New goal added!");
  });
});

function toggleGoal(id) {
  const goal = data.goals.find(g => g.id === id);
  if (!goal) return;
  goal.done = !goal.done;
  saveData();
  renderAll();
}

function deleteGoal(id) {
  data.goals = data.goals.filter(g => g.id !== id);
  saveData();
  renderAll();
  toast("Goal deleted!");
}

/* =================================
   SETTINGS
================================= */

function renderSettings() {
  $("nameSetting").value = data.name;

  document.querySelector(".profile-mini strong").textContent =
    data.name;

  document.querySelectorAll(".avatar").forEach(avatar => {
    avatar.textContent = data.name.split(" ")
      .map(word => word[0]).join("").slice(0,2).toUpperCase();
  });

  document.querySelector("#page-overview h1").innerHTML =
    `Hello, ${escapeHTML(data.name.split(" ")[0])} <span>✦</span>`;
}

$("saveSettings").addEventListener("click", () => {
  const name = $("nameSetting").value.trim();

  if (!name) {
    toast("Please enter your name.");
    return;
  }

  data.name = name;
  saveData();
  renderAll();
  toast("Profile saved successfully!");
});

/* =================================
   OVERVIEW AND RENDER ALL
================================= */

function renderAll() {
  renderSchedule();
  renderAssignments();
  renderCoding();
  renderDSA();
  renderSkills();
  renderTodos();
  renderGoals();
  renderSettings();

  saveData();
}

updateDate();
renderAll();
openPage("overview");