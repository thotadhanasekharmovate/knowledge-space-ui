// ===== AGENT DATA =====
const AGENTS = [
  {
    id: "ag_001",
    name: "Code Reviewer",
    description: "Reviews pull requests and suggests improvements based on best practices and team standards.",
    model: "gpt-4o",
    sources: 5,
    tools: 3,
    avatar: { type: "initial", value: "C", color: "#6366f1" },
    status: "healthy",
    publishedAt: "2026-03-17",
  },
  {
    id: "ag_002",
    name: "Customer Support Bot",
    description: "Handles tier-1 support tickets using knowledge base articles and escalates complex issues.",
    model: "gpt-4o-mini",
    sources: 12,
    tools: 4,
    avatar: { type: "initial", value: "S", color: "#0ea5e9" },
    status: "healthy",
    publishedAt: "2026-03-14",
  },
  {
    id: "ag_003",
    name: "Data Analyst",
    description: "Generates SQL queries, builds visualizations, and produces weekly metric summaries.",
    model: "gpt-4o",
    sources: 3,
    tools: 6,
    avatar: { type: "initial", value: "D", color: "#8b5cf6" },
    status: "healthy",
    publishedAt: "2026-03-12",
  },
  {
    id: "ag_004",
    name: "Onboarding Assistant",
    description: "Guides new hires through setup, policies, and first-week checklist items.",
    model: "gpt-4o-mini",
    sources: 8,
    tools: 2,
    avatar: { type: "initial", value: "O", color: "#f59e0b" },
    status: "error",
    publishedAt: "2026-03-10",
  },
  {
    id: "ag_005",
    name: "Release Notes Writer",
    description: "Summarizes changelogs from Git commits and formats release notes for stakeholders.",
    model: "gpt-4o",
    sources: 2,
    tools: 3,
    avatar: { type: "initial", value: "R", color: "#10b981" },
    status: "healthy",
    publishedAt: "2026-03-08",
  },
  {
    id: "ag_006",
    name: "Security Scanner",
    description: "Analyzes codebases for common vulnerabilities, misconfigurations, and dependency risks.",
    model: "gpt-4o",
    sources: 4,
    tools: 7,
    avatar: { type: "initial", value: "S", color: "#ef4444" },
    status: "healthy",
    publishedAt: "2026-03-05",
  },
  {
    id: "ag_007",
    name: "Meeting Summarizer",
    description: "Transcribes recordings, extracts action items, and distributes meeting summaries via Slack.",
    model: "gpt-4o-mini",
    sources: 1,
    tools: 3,
    avatar: { type: "initial", value: "M", color: "#ec4899" },
    status: "healthy",
    publishedAt: "2026-03-02",
  },
  {
    id: "ag_008",
    name: "Docs Generator",
    description: "Auto-generates API documentation from code annotations and OpenAPI specifications.",
    model: "gpt-4o-mini",
    sources: 6,
    tools: 2,
    avatar: { type: "initial", value: "D", color: "#14b8a6" },
    status: "error",
    publishedAt: "2026-02-28",
  },
  {
    id: "ag_009",
    name: "Incident Responder",
    description: "Triages production alerts, correlates logs, and suggests runbook actions for faster resolution.",
    model: "gpt-4o",
    sources: 9,
    tools: 5,
    avatar: { type: "initial", value: "I", color: "#f97316" },
    status: "healthy",
    publishedAt: "2026-02-25",
  },
];

// ===== DOM REFS =====
const grid = document.getElementById("agentsGrid");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const agentCount = document.getElementById("agentCount");
const modalOverlay = document.getElementById("deleteModal");
const modalName = document.getElementById("modalAgentName");
const btnModalCancel = document.getElementById("btnModalCancel");
const btnModalDelete = document.getElementById("btnModalDelete");
const toast = document.getElementById("toast");

let agents = [...AGENTS];
let pendingDeleteId = null;

// ===== HELPERS =====
function formatDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  setTimeout(() => toast.classList.remove("visible"), 2400);
}

// ===== ICONS (inline SVG) =====
const icons = {
  search: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"/></svg>`,
  plus: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 5v14m7-7H5"/></svg>`,
  chat: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" style="width:14px;height:14px;stroke-width:2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>`,
  settings: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37 1 .608 2.296.07 2.573-1.066z"/><circle cx="12" cy="12" r="3"/></svg>`,
  trash: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M1 7h22M8 7V4a1 1 0 011-1h6a1 1 0 011 1v3"/></svg>`,
  emptyBot: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 2a1 1 0 011 1v2h3a3 3 0 013 3v8a3 3 0 01-3 3H8a3 3 0 01-3-3V8a3 3 0 013-3h3V3a1 1 0 011-1zM9 12h.01M15 12h.01M9 16h6"/></svg>`,
};

// ===== RENDER =====
function renderAgents(list) {
  grid.innerHTML = "";

  if (list.length === 0) {
    grid.style.display = "none";
    emptyState.classList.add("visible");
    agentCount.textContent = "0 agents";
    return;
  }

  emptyState.classList.remove("visible");
  grid.style.display = "";
  agentCount.textContent = `${list.length} agent${list.length !== 1 ? "s" : ""}`;

  list.forEach((agent) => {
    const card = document.createElement("div");
    card.className = "agent-card";
    card.dataset.id = agent.id;
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");

    const statusClass = agent.status === "healthy" ? "status-dot--healthy" : "status-dot--error";
    const statusLabel = agent.status === "healthy" ? "Healthy" : "Misconfigured";

    card.innerHTML = `
      <div class="card-top">
        <div class="card-avatar" style="background:${escapeHtml(agent.avatar.color)}">
          ${agent.avatar.type === "initial" ? escapeHtml(agent.avatar.value) : `<img src="${escapeHtml(agent.avatar.value)}" alt="">`}
        </div>
        <div class="card-info">
          <div class="card-info__name">${escapeHtml(agent.name)}</div>
          <div class="card-info__desc">${escapeHtml(agent.description)}</div>
        </div>
        <span class="model-badge">${escapeHtml(agent.model)}</span>
      </div>
      <div class="card-meta">
        <span>📚 ${agent.sources} source${agent.sources !== 1 ? "s" : ""}</span>
        <span class="sep"></span>
        <span>🧰 ${agent.tools} tool${agent.tools !== 1 ? "s" : ""}</span>
      </div>
      <div class="card-divider"></div>
      <div class="card-bottom">
        <div class="card-bottom__left">
          <span class="card-date">${formatDate(agent.publishedAt)}</span>
          <span class="card-status"><span class="status-dot ${statusClass}"></span>${statusLabel}</span>
        </div>
        <div class="card-actions">
          <button class="btn-chat" data-action="chat" title="Open chat">${icons.chat} Chat</button>
          <button class="btn-icon" data-action="settings" title="Settings">${icons.settings}</button>
          <button class="btn-icon btn-delete" data-action="delete" title="Delete">${icons.trash}</button>
        </div>
      </div>
    `;

    grid.appendChild(card);
  });
}

// ===== SEARCH =====
function handleSearch() {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) {
    renderAgents(agents);
    return;
  }
  const filtered = agents.filter(
    (a) =>
      a.name.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q) ||
      a.model.toLowerCase().includes(q)
  );
  renderAgents(filtered);
}

searchInput.addEventListener("input", handleSearch);

// ===== CARD CLICK DELEGATION =====
grid.addEventListener("click", (e) => {
  const actionEl = e.target.closest("[data-action]");
  const card = e.target.closest(".agent-card");
  if (!card) return;

  const agentId = card.dataset.id;
  const agent = agents.find((a) => a.id === agentId);
  if (!agent) return;

  if (actionEl) {
    e.stopPropagation();
    const action = actionEl.dataset.action;

    if (action === "chat") {
      showToast(`Opening chat with "${agent.name}"…`);
    } else if (action === "settings") {
      showToast(`Opening settings for "${agent.name}"…`);
    } else if (action === "delete") {
      pendingDeleteId = agentId;
      modalName.textContent = agent.name;
      modalOverlay.classList.add("active");
    }
    return;
  }

  // Card body click → agent workspace
  showToast(`Opening workspace for "${agent.name}"…`);
});

// Keyboard support on cards
grid.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.classList.contains("agent-card")) {
    e.target.click();
  }
});

// ===== DELETE MODAL =====
function closeModal() {
  modalOverlay.classList.remove("active");
  pendingDeleteId = null;
}

btnModalCancel.addEventListener("click", closeModal);

modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modalOverlay.classList.contains("active")) closeModal();
});

btnModalDelete.addEventListener("click", () => {
  if (!pendingDeleteId) return;
  const name = agents.find((a) => a.id === pendingDeleteId)?.name;
  agents = agents.filter((a) => a.id !== pendingDeleteId);
  closeModal();
  handleSearch();
  showToast(`"${name}" has been deleted.`);
});

// ===== NEW AGENT BUTTON =====
document.getElementById("btnNewAgent").addEventListener("click", () => {
  showToast("Opening new agent wizard…");
});

document.getElementById("btnEmptyCreate").addEventListener("click", () => {
  showToast("Opening new agent wizard…");
});

// ===== INIT =====
renderAgents(agents);
