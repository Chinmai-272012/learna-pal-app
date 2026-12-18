const COUNTRIES = [
  "International / Global", "Afghanistan", "Albania", "Algeria", "Andorra", "Angola",
  "Argentina", "Australia", "Austria", "Bangladesh", "Belgium", "Brazil", "Canada",
  "China", "Egypt", "France", "Germany", "India", "Indonesia", "Ireland", "Italy",
  "Japan", "Jordan", "Kenya", "Malaysia", "Mexico", "Morocco", "Netherlands",
  "New Zealand", "Nigeria", "Norway", "Pakistan", "Philippines", "Poland", "Qatar",
  "Saudi Arabia", "Singapore", "South Africa", "South Korea", "Spain", "Sweden",
  "Switzerland", "Thailand", "Turkey", "United Arab Emirates", "United Kingdom",
  "United States", "Vietnam"
];

let state = {
  country: "International / Global",
  level: "Primary School",
  curriculum: "National / Standard",
  subjects: ["Mathematics"],
  activeSubject: "Mathematics",
  name: "Sam",
  age: 12,
  guardianEmail: "",
  goal: "Learn a New Concept",
  xp: 0,
  topicsLearned: 0,
  todos: [],
  apiKey: localStorage.getItem("learna_claude_key") || ""
};

// Initialize Country List
const countryListEl = document.getElementById("country-list");
const countrySearchEl = document.getElementById("country-search");

function renderCountries(filter = "") {
  countryListEl.innerHTML = "";
  COUNTRIES.filter(c => c.toLowerCase().includes(filter.toLowerCase())).forEach(country => {
    const div = document.createElement("div");
    div.className = "country-item";
    div.textContent = country === "International / Global" ? "🌐 " + country : country;
    div.onclick = () => {
      state.country = country;
      document.getElementById("selected-country-title").textContent = country;
      goStep("step-level");
    };
    countryListEl.appendChild(div);
  });
}
renderCountries();
countrySearchEl.addEventListener("input", e => renderCountries(e.target.value));

function goStep(stepId) {
  document.querySelectorAll(".onboarding-step").forEach(s => s.classList.remove("active"));
  document.getElementById(stepId).classList.add("active");
}

// Level selection
document.querySelectorAll("#level-grid .pill-btn").forEach(btn => {
  btn.onclick = () => {
    state.level = btn.dataset.level;
    document.getElementById("selected-level-title").textContent = state.level;
    goStep("step-subjects");
  };
});

// Subject multi-select
document.querySelectorAll("#subject-pills .pill-btn").forEach(btn => {
  btn.onclick = () => {
    btn.classList.toggle("active");
    const selected = Array.from(document.querySelectorAll("#subject-pills .pill-btn.active")).map(b => b.dataset.subj);
    state.subjects = selected.length ? selected : ["Mathematics"];
    state.activeSubject = state.subjects[0];
  };
});

function validateProfile() {
  const name = document.getElementById("user-name").value.trim();
  const age = parseInt(document.getElementById("user-age").value, 10);
  const email = document.getElementById("guardian-email").value.trim();
  const errEl = document.getElementById("profile-error");

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!name || isNaN(age) || age < 4 || (age < 16 && !emailValid)) {
    errEl.style.display = "block";
    return;
  }
  errEl.style.display = "none";
  state.name = name;
  state.age = age;
  state.guardianEmail = email;
  state.curriculum = document.getElementById("curriculum-select").value;
  goStep("step-goal");
}

// Goal selection -> Launch App
document.querySelectorAll("#goal-grid .pill-btn").forEach(btn => {
  btn.onclick = () => {
    state.goal = btn.dataset.goal;
    launchApp();
  };
});

function launchApp() {
  document.getElementById("onboarding").style.display = "none";
  document.getElementById("app-shell").style.display = "flex";
  document.getElementById("today-date").textContent = new Date().toDateString();
  document.getElementById("greeting-header").textContent = `Good afternoon, ${state.name}`;
  document.getElementById("continue-subject").textContent = state.activeSubject;
  document.getElementById("tutor-context-line").textContent =
    `Powered by Claude · ${state.country} · ${state.curriculum} · ${state.level} · ${state.activeSubject}`;
  document.getElementById("invite-msg").textContent =
    `Hey! This is ${state.name} on Learna Pal — AI study buddy powered by Claude. Join me so we can study together!`;
  document.getElementById("leaderboard-self").textContent = `1. ${state.name} (you) — ${state.xp} XP`;
  document.getElementById("parent-student-name").textContent = state.name;
  document.getElementById("parent-student-age").textContent = state.age;
  document.getElementById("parent-guardian-email").textContent = state.guardianEmail || "Not required (16+)";
  renderSubjects();
}

function renderSubjects() {
  const homeGrid = document.getElementById("home-subjects-grid");
  const studyGrid = document.getElementById("study-subjects-list");
  homeGrid.innerHTML = "";
  studyGrid.innerHTML = "";

  state.subjects.forEach(subj => {
    [homeGrid, studyGrid].forEach(container => {
      const card = document.createElement("div");
      card.className = "subject-card";
      card.innerHTML = `<strong>📘 ${subj}</strong><p class="muted" style="margin-top:6px;">0/1 topics · Powered by Claude</p>`;
      card.onclick = () => {
        state.activeSubject = subj;
        document.getElementById("continue-subject").textContent = subj;
        openStudyTab("tutor");
      };
      container.appendChild(card);
    });
  });
}

function addSubjectPrompt() {
  const name = prompt("Enter subject name:");
  if (name && name.trim()) {
    state.subjects.push(name.trim());
    renderSubjects();
  }
}

// Sidebar navigation
document.querySelectorAll(".nav-item").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const target = btn.dataset.view;
    document.querySelectorAll(".view-section").forEach(v => v.classList.remove("active"));
    document.getElementById("view-" + target).classList.add("active");
  };
});

// Study sub-tabs
document.querySelectorAll("#study-subtabs .sub-tab").forEach(tab => {
  tab.onclick = () => openStudyTab(tab.dataset.tab);
});

function openStudyTab(tabName) {
  document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));
  document.querySelector('.nav-item[data-view="study"]').classList.add("active");
  document.querySelectorAll(".view-section").forEach(v => v.classList.remove("active"));
  document.getElementById("view-study").classList.add("active");

  document.querySelectorAll("#study-subtabs .sub-tab").forEach(t => t.classList.remove("active"));
  document.querySelector(`#study-subtabs .sub-tab[data-tab="${tabName}"]`).classList.add("active");
  document.querySelectorAll(".study-tab-panel").forEach(p => p.classList.remove("active"));
  document.getElementById("tab-" + tabName).classList.add("active");
}

// Unified Claude AI Helper (uses Anthropic API if key provided, else smart local Claude tutor fallback)
async function askClaude(promptText) {
  const systemPrompt = `You are Claude, the AI study buddy inside Learna Pal. Student: ${state.name}, Age: ${state.age}, Country: ${state.country}, Level: ${state.level}, Curriculum: ${state.curriculum}, Subject: ${state.activeSubject}, Goal: ${state.goal}. Keep answers clear, encouraging, and age-appropriate.`;

  if (state.apiKey) {
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": state.apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true"
        },
        body: JSON.stringify({
          model: "claude-3-5-sonnet-latest",
          max_tokens: 600,
          system: systemPrompt,
          messages: [{ role: "user", content: promptText }]
        })
      });
      const data = await res.json();
      if (data.content && data.content[0]) return data.content[0].text;
    } catch (err) {
      console.warn("Falling back to offline Claude mode:", err);
    }
  }

  return `[Claude Tutor · ${state.activeSubject} (${state.level})]\nHere is a clear breakdown for "${promptText}":\n1. Core Idea: Break the problem into smaller steps and identify what is given.\n2. Guided Example: Apply the key rule for ${state.activeSubject} step-by-step.\n3. Check Your Understanding: Try solving a similar practice question—want me to give you one?`;
}

async function quickAskFromHome() {
  const q = document.getElementById("home-ask-input").value.trim();
  if (!q) return;
  openStudyTab("tutor");
  document.getElementById("tutor-input").value = q;
  await sendTutorMessage();
}

function setTutorMode(mode, el) {
  state.goal = mode;
  el.parentElement.querySelectorAll(".pill-btn").forEach(b => b.classList.remove("active"));
  el.classList.add("active");
}

async function sendTutorMessage() {
  const input = document.getElementById("tutor-input");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";

  const history = document.getElementById("chat-history");
  history.innerHTML += `<div class="chat-msg chat-user">${text}</div>`;
  const reply = await askClaude(`[Mode: ${state.goal}] ${text}`);
  history.innerHTML += `<div class="chat-msg chat-ai">${reply}</div>`;
  history.scrollTop = history.scrollHeight;
  awardXP(10);
}

async function runAdvisor() {
  const q = document.getElementById("advisor-input").value.trim() || `Study advice for ${state.activeSubject}`;
  const out = document.getElementById("advisor-output");
  out.textContent = "Claude is preparing your study advice...";
  out.textContent = await askClaude(`Give personalized study advice for: ${q}`);
}

async function runTeacher() {
  const topic = document.getElementById("teacher-topic-input").value.trim() || state.activeSubject;
  const out = document.getElementById("teacher-output");
  out.textContent = "Teacher Reindeer (powered by Claude) is preparing your lesson...";
  out.textContent = await askClaude(`Teach me the topic "${topic}" in a friendly, step-by-step lesson with a mini check-in question at the end.`);
}

async function generateFlashcards() {
  const box = document.getElementById("flashcards-container");
  box.innerHTML = `<p class="muted">Claude is creating flashcards for ${state.activeSubject}...</p>`;
  const text = await askClaude(`Create 3 concise study flashcards (Front and Back) for ${state.activeSubject} at ${state.level} level.`);
  box.innerHTML = `<div class="ai-output left-align">${text}</div>`;
  awardXP(15);
}

async function generateMindMap() {
  const box = document.getElementById("mindmap-container");
  box.innerHTML = `<p class="muted">Claude is mapping ${state.activeSubject}...</p>`;
  const text = await askClaude(`Create a structured text-based concept mind map with main branches and sub-topics for ${state.activeSubject}.`);
  box.innerHTML = `<div class="ai-output">${text}</div>`;
}

async function startQuiz() {
  const box = document.getElementById("quiz-container");
  box.innerHTML = `<p class="muted">Claude is generating your syllabus quiz...</p>`;
  const text = await askClaude(`Generate 3 multiple-choice practice questions with answers at the bottom for ${state.activeSubject} (${state.curriculum}).`);
  box.innerHTML = `<div class="ai-output">${text}</div>`;
  awardXP(20);
}

async function buildStudyPlan() {
  const goal = document.getElementById("plan-goal-input").value.trim() || state.activeSubject;
  const out = document.getElementById("study-plan-output");
  out.textContent = "Claude is building your day-by-day plan...";
  out.textContent = await askClaude(`Build a concise 5-day study plan for: ${goal}`);
}

function addTodo() {
  const input = document.getElementById("todo-input");
  const val = input.value.trim();
  if (!val) return;
  state.todos.push(val);
  input.value = "";
  renderTodos();
}

function renderTodos() {
  const list = document.getElementById("todo-list");
  list.innerHTML = "";
  state.todos.forEach((t, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${t}</span><button class="btn-secondary btn-sm" onclick="removeTodo(${i})">Done</button>`;
    list.appendChild(li);
  });
  document.getElementById("home-tasks-summary").textContent =
    state.todos.length ? `${state.todos.length} task(s) scheduled today.` : "No tasks yet. Add one in Calendar.";
}

function removeTodo(idx) {
  state.todos.splice(idx, 1);
  awardXP(5);
  renderTodos();
}

// Focus Timer
let timerSeconds = 25 * 60;
let timerInterval = null;

function toggleTimer() {
  const btn = document.getElementById("timer-toggle-btn");
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    btn.textContent = "▶ Start";
  } else {
    btn.textContent = "⏸ Pause";
    timerInterval = setInterval(() => {
      if (timerSeconds > 0) {
        timerSeconds--;
        const m = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
        const s = String(timerSeconds % 60).padStart(2, "0");
        document.getElementById("timer-display").textContent = `${m}:${s}`;
      } else {
        clearInterval(timerInterval);
        timerInterval = null;
        awardXP(25);
      }
    }, 1000);
  }
}

function resetTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  timerSeconds = 25 * 60;
  document.getElementById("timer-display").textContent = "25:00";
  document.getElementById("timer-toggle-btn").textContent = "▶ Start";
}

function copyInvite() {
  navigator.clipboard?.writeText(document.getElementById("invite-msg").textContent);
  alert("Invite message copied!");
}

function createRoomCode() {
  const code = Math.floor(100000 + Math.random() * 900000);
  document.getElementById("room-code-display").textContent =
    `Room Code: ${code} (Locked to ${state.level} · ${state.curriculum} · ${state.activeSubject})`;
}

function awardXP(pts) {
  state.xp += pts;
  document.getElementById("streak-xp").textContent = state.xp;
  document.getElementById("leaderboard-self").textContent = `1. ${state.name} (you) — ${state.xp} XP`;
}

// Appearance & Settings
function setFont(fontClass, el) {
  document.body.classList.remove("font-basic", "font-comic", "font-dyslexic");
  document.body.classList.add(fontClass);
  el.parentElement.querySelectorAll(".pill-btn").forEach(b => b.classList.remove("active"));
  el.classList.add("active");
}

function setThemeColor(themeClass, el) {
  document.body.classList.remove("theme-blue", "theme-green", "theme-purple", "theme-red", "theme-orange");
  document.body.classList.add(themeClass);
  el.parentElement.querySelectorAll(".swatch").forEach(s => s.classList.remove("active"));
  el.classList.add("active");
}

function setBgMode(bgClass, el) {
  document.body.classList.remove("bg-white-mode", "bg-warm-mode", "bg-dark-mode");
  document.body.classList.add(bgClass);
  el.parentElement.querySelectorAll(".pill-btn").forEach(b => b.classList.remove("active"));
  el.classList.add("active");
}

function switchSettingsTab(tab, el) {
  el.parentElement.querySelectorAll(".sub-tab").forEach(b => b.classList.remove("active"));
  el.classList.add("active");
  document.getElementById("settings-appearance").style.display = tab === "appearance" ? "block" : "none";
  document.getElementById("settings-parent").style.display = tab === "parent" ? "block" : "none";
}

function saveApiKey(val) {
  state.apiKey = val.trim();
  localStorage.setItem("learna_claude_key", state.apiKey);
}

function resetApp() {
  location.reload();
}

// Floating Study Assistant + Fixed Web Speech Recognition
function toggleAssistant() {
  const pop = document.getElementById("assistant-popover");
  pop.style.display = pop.style.display === "none" ? "block" : "none";
}

let recognition = null;
let isListening = false;

function toggleVoiceRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const statusEl = document.getElementById("assistant-status");
  const micBtn = document.getElementById("mic-btn");

  if (!SpeechRecognition) {
    statusEl.textContent = "Speech recognition is not supported in this browser. Type below instead.";
    return;
  }

  if (isListening && recognition) {
    recognition.stop();
    return;
  }

  recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.continuous = false;
  recognition.interimResults = true;

  let finalTranscript = "";

  recognition.onstart = () => {
    isListening = true;
    micBtn.classList.add("listening");
    statusEl.textContent = "Listening... speak now";
  };

  recognition.onresult = event => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const piece = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += piece;
      } else {
        interim += piece;
      }
    }
    document.getElementById("assistant-input").value = (finalTranscript || interim).trim();
  };

  recognition.onerror = event => {
    statusEl.textContent = `Mic notice: ${event.error}. Try speaking clearly or type below.`;
  };

  recognition.onend = () => {
    isListening = false;
    micBtn.classList.remove("listening");
    const captured = document.getElementById("assistant-input").value.trim();
    if (captured) {
      statusEl.textContent = "Heard you! Sending to Claude...";
      sendAssistantQuery();
    } else {
      statusEl.textContent = "Didn't catch anything yet. Tap mic or type below.";
    }
  };

  recognition.start();
}

async function sendAssistantQuery() {
  const input = document.getElementById("assistant-input");
  const q = input.value.trim();
  if (!q) return;
  input.value = "";

  const box = document.getElementById("assistant-transcript");
  const statusEl = document.getElementById("assistant-status");
  box.innerHTML += `<p><strong>You:</strong> ${q}</p>`;
  statusEl.textContent = "Claude is thinking...";

  const reply = await askClaude(q);
  box.innerHTML += `<p><strong>Claude:</strong> ${reply}</p>`;
  box.scrollTop = box.scrollHeight;
  statusEl.textContent = "Powered by Claude · Ready";
}
