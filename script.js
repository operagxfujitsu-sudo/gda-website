// GDA Dynamic Client Configuration & State (Admin-Locked v2)
const GDA_CONFIG = {
  formEndpoint: "",
  apiEndpoint: "",
  adminPassphrase: "gda-admin"
};

const OFFICIAL_ACCOUNTS = [
  {
    badge: "Official Account 01",
    email: "operagxfujitsu@gmail.com",
    note: "Primary Gmail account for GDA inquiries and project discussions."
  },
  {
    badge: "Official Account 02",
    email: "taha.maged@hotmail.com",
    note: "Primary Hotmail account for GDA collaborations and direct support."
  }
];

const DEFAULT_PROJECTS = [
  {
    id: "proj-1",
    category: "web",
    tag: "Web",
    title: "GDA Core Web Platform",
    summary: "Responsive multi-page site architecture with admin-locked updates.",
    details: "Built with modular HTML, CSS, and JavaScript featuring animated backgrounds, local persistence, and optional API/backend integration."
  },
  {
    id: "proj-2",
    category: "design",
    tag: "Design",
    title: "Visual & Motion UI Kit",
    summary: "Glassmorphic dark-mode components with glowing gradient accents.",
    details: "Reusable cards, glowing buttons, and crisp dark-mode typography designed for high contrast and smooth hover interactions."
  },
  {
    id: "proj-3",
    category: "systems",
    tag: "Systems",
    title: "Protected Inbox & Node Server",
    summary: "Includes an Express backend (server.js) with key-protected inbox reads.",
    details: "Run `ADMIN_KEY=your-secret npm start` inside gda-website to serve the site and protect GET/DELETE /api/messages."
  }
];

const STORAGE_KEYS = {
  projects: "gda_projects_v2",
  messages: "gda_messages_v2",
  adminKey: "gda_admin_key_v2"
};

function getAdminKey() {
  return sessionStorage.getItem(STORAGE_KEYS.adminKey) || "";
}

function isAdminUnlocked() {
  return getAdminKey() === GDA_CONFIG.adminPassphrase;
}

function syncAdminBodyClass() {
  document.body.classList.toggle("admin-unlocked", isAdminUnlocked());
  document.querySelectorAll("[data-admin-toggle]").forEach((btn) => {
    btn.classList.toggle("active", isAdminUnlocked());
    btn.textContent = isAdminUnlocked() ? "Admin: Unlocked" : "Admin Login";
  });
}

function loadProjects() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.projects);
    if (!raw) return [...DEFAULT_PROJECTS];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : [...DEFAULT_PROJECTS];
  } catch {
    return [...DEFAULT_PROJECTS];
  }
}

function saveProjects(items) {
  localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(items));
}

function loadMessages() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.messages);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveMessages(items) {
  localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(items));
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const canvas = document.getElementById("bg-canvas");
if (canvas) {
  const ctx = canvas.getContext("2d");
  let particles = [];
  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  resize();
  window.addEventListener("resize", resize);
  for (let i = 0; i < 65; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.8 + 0.5,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35
    });
  }
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(34, 211, 238, 0.45)";
    particles.forEach((p) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    requestAnimationFrame(animate);
  }
  animate();
}

document.addEventListener("click", async (e) => {
  const copyBtn = e.target.closest("[data-copy]");
  if (copyBtn) {
    const value = copyBtn.getAttribute("data-copy");
    await navigator.clipboard.writeText(value);
    const orig = copyBtn.textContent;
    copyBtn.textContent = "Copied!";
    setTimeout(() => (copyBtn.textContent = orig), 1400);
    return;
  }

  const adminBtn = e.target.closest("[data-admin-toggle]");
  if (adminBtn) {
    if (isAdminUnlocked()) {
      sessionStorage.removeItem(STORAGE_KEYS.adminKey);
      syncAdminBodyClass();
      renderProjects();
      renderInbox();
    } else {
      const entered = prompt("Enter GDA admin passphrase:");
      if (entered === null) return;
      if (entered === GDA_CONFIG.adminPassphrase) {
        sessionStorage.setItem(STORAGE_KEYS.adminKey, entered);
        syncAdminBodyClass();
        renderProjects();
        renderInbox();
      } else {
        alert("Incorrect passphrase.");
      }
    }
  }
});

const accountsGrid = document.getElementById("accounts-grid");
if (accountsGrid) {
  accountsGrid.innerHTML = OFFICIAL_ACCOUNTS.map((acc) => `
    <div class="card">
      <span class="tag">${acc.badge}</span>
      <h3>${acc.email}</h3>
      <p>${acc.note}</p>
      <div class="account-actions">
        <a href="mailto:${acc.email}" class="btn btn-primary">Send Email</a>
        <button class="btn" data-copy="${acc.email}">Copy</button>
      </div>
    </div>
  `).join("");
}

const projectsGrid = document.getElementById("projects-grid");
const modal = document.getElementById("project-modal");
let activeFilter = "all";

function renderProjects() {
  if (!projectsGrid) return;
  const unlocked = isAdminUnlocked();
  const items = loadProjects().filter((p) => activeFilter === "all" || p.category === activeFilter);
  projectsGrid.innerHTML = items.map((p) => `
    <div class="card" data-category="${p.category}">
      <span class="tag">${p.tag}</span>
      <h3>${escapeHtml(p.title)}</h3>
      <p>${escapeHtml(p.summary)}</p>
      <div class="account-actions">
        <button class="btn" data-open-id="${p.id}">View Details</button>
        ${unlocked ? `<button class="btn btn-danger" data-delete-id="${p.id}">Remove</button>` : ""}
      </div>
    </div>
  `).join("") || `<div class="card"><p>No projects in this category yet.</p></div>`;
}

if (projectsGrid) {
  renderProjects();

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.getAttribute("data-filter");
      renderProjects();
    });
  });

  projectsGrid.addEventListener("click", (e) => {
    const openBtn = e.target.closest("[data-open-id]");
    if (openBtn && modal) {
      const proj = loadProjects().find((p) => p.id === openBtn.getAttribute("data-open-id"));
      if (proj) {
        document.getElementById("modal-tag").textContent = proj.tag;
        document.getElementById("modal-title").textContent = proj.title;
        document.getElementById("modal-desc").textContent = proj.details;
        modal.classList.add("open");
      }
    }
    const delBtn = e.target.closest("[data-delete-id]");
    if (delBtn && isAdminUnlocked()) {
      const next = loadProjects().filter((p) => p.id !== delBtn.getAttribute("data-delete-id"));
      saveProjects(next);
      renderProjects();
    }
  });

  const addForm = document.getElementById("add-project-form");
  if (addForm) {
    addForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!isAdminUnlocked()) return alert("Admin login required.");
      const title = document.getElementById("proj-title").value.trim();
      const category = document.getElementById("proj-category").value;
      const summary = document.getElementById("proj-summary").value.trim();
      const details = document.getElementById("proj-details").value.trim() || summary;
      const labelMap = { web: "Web", design: "Design", systems: "Systems" };
      const items = loadProjects();
      items.unshift({ id: "proj-" + Date.now(), category, tag: labelMap[category] || "Web", title, summary, details });
      saveProjects(items);
      addForm.reset();
      renderProjects();
    });
  }

  const resetBtn = document.getElementById("reset-projects");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (!isAdminUnlocked()) return alert("Admin login required.");
      saveProjects([...DEFAULT_PROJECTS]);
      renderProjects();
    });
  }
}

const modalClose = document.getElementById("modal-close");
if (modalClose && modal) {
  modalClose.addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("open"); });
}

document.querySelectorAll(".faq-q").forEach((btn) => {
  btn.addEventListener("click", () => btn.parentElement.classList.toggle("open"));
});

const contactForm = document.getElementById("contact-form");
const inboxList = document.getElementById("inbox-list");
const statusBanner = document.getElementById("form-status");

function showStatus(type, text) {
  if (!statusBanner) return;
  statusBanner.className = `status-banner show ${type}`;
  statusBanner.textContent = text;
}

async function renderInbox() {
  if (!inboxList) return;
  if (!isAdminUnlocked()) {
    inboxList.innerHTML = `<p style="color:var(--muted)">Locked. Click <strong>Admin Login</strong> to view or export messages.</p>`;
    return;
  }

  let messages = loadMessages();
  if (GDA_CONFIG.apiEndpoint) {
    try {
      const res = await fetch(GDA_CONFIG.apiEndpoint, {
        headers: { "x-admin-key": getAdminKey() }
      });
      if (res.ok) messages = await res.json();
    } catch {}
  }

  if (!messages.length) {
    inboxList.innerHTML = `<p style="color:var(--muted)">No messages logged yet.</p>`;
    return;
  }

  inboxList.innerHTML = messages.map((m) => `
    <div class="msg-item">
      <div class="msg-meta">
        <span>To: ${escapeHtml(m.to)}</span>
        <span>${escapeHtml(m.date)}</span>
      </div>
      <div><strong>${escapeHtml(m.name)}</strong> (${escapeHtml(m.email)})</div>
      <p style="margin-top:0.35rem;">${escapeHtml(m.message)}</p>
    </div>
  `).join("");
}

if (contactForm) {
  renderInbox();

  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const to = document.getElementById("recipient").value;
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();
    const entry = { to, name, email, message, date: new Date().toLocaleString() };

    const items = loadMessages();
    items.unshift(entry);
    saveMessages(items);

    if (GDA_CONFIG.apiEndpoint) {
      try {
        const res = await fetch(GDA_CONFIG.apiEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry)
        });
        if (res.ok) {
          showStatus("ok", "Message submitted to server inbox.");
          contactForm.reset();
          renderInbox();
          return;
        }
      } catch {}
    }

    if (GDA_CONFIG.formEndpoint) {
      try {
        const res = await fetch(GDA_CONFIG.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ _replyto: email, _subject: `GDA Inquiry for ${to}`, name, email, message })
        });
        if (res.ok) {
          showStatus("ok", `Sent to ${to} via form endpoint.`);
          contactForm.reset();
          renderInbox();
          return;
        }
      } catch {}
    }

    showStatus("warn", `Saved locally (admin-locked) and opening your email client to ${to}.`);
    const subject = encodeURIComponent(`GDA Inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nReply-To: ${email}\n\n${message}`);
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    renderInbox();
  });

  const exportBtn = document.getElementById("export-messages");
  if (exportBtn) {
    exportBtn.addEventListener("click", () => {
      if (!isAdminUnlocked()) return alert("Admin login required.");
      const blob = new Blob([JSON.stringify(loadMessages(), null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "gda-messages.json";
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  const clearBtn = document.getElementById("clear-messages");
  if (clearBtn) {
    clearBtn.addEventListener("click", async () => {
      if (!isAdminUnlocked()) return alert("Admin login required.");
      saveMessages([]);
      if (GDA_CONFIG.apiEndpoint) {
        try {
          await fetch(GDA_CONFIG.apiEndpoint, {
            method: "DELETE",
            headers: { "x-admin-key": getAdminKey() }
          });
        } catch {}
      }
      renderInbox();
    });
  }
}

syncAdminBodyClass();
