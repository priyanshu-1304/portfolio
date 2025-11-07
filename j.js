/* script.js - portfolio logic with theme toggle and localStorage persistence */

// --- THEME SYSTEM ---
const themes = {
  dark: {
    accent: '#0b71ff',
    bgStart: '#071126',
    bgEnd: '#081226',
    surface: '#0b1220',
    text: '#e6eef8',
    muted: '#9aa4b2'
  },
  light: {
    accent: '#0077ff',
    bgStart: '#ffffff',
    bgEnd: '#eaf6ff',
    surface: '#ffffff',
    text: '#1e293b',
    muted: '#6b7280'
  }
};

const root = document.documentElement;
let currentTheme = localStorage.getItem('portfolio-theme') || 'dark';

function applyTheme(name) {
  const t = themes[name] || themes.dark;
  root.style.setProperty('--accent', t.accent);
  root.style.setProperty('--bg', `linear-gradient(180deg, ${t.bgStart} 0%, ${t.bgEnd} 100%)`);
  root.style.setProperty('--surface', t.surface);
  root.style.setProperty('--text', t.text);
  root.style.setProperty('--muted', t.muted);
  document.body.style.background = `linear-gradient(180deg, ${t.bgStart} 0%, ${t.bgEnd} 100%)`;
  document.body.style.color = t.text;
  currentTheme = name;
  localStorage.setItem('portfolio-theme', name);

  // update aria-pressed of toggle
  const toggle = document.getElementById('themeToggle');
  if (toggle) toggle.setAttribute('aria-pressed', name === 'dark' ? 'false' : 'true');
}

function toggleTheme() {
  applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
}

// Attach theme toggle
document.addEventListener('DOMContentLoaded', () => {
  applyTheme(currentTheme);
  const btn = document.getElementById('themeToggle');
  if (btn) btn.addEventListener('click', toggleTheme);
});

// --- PROJECTS (persistent) ---
const STORAGE_KEY = 'priyanshu_portfolio_projects';
let projects = [];

/* Utilities */
function uid() { return 'p' + Math.random().toString(36).slice(2, 9); }
function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;')
                  .replace(/</g, '&lt;')
                  .replace(/>/g, '&gt;');
}
function escapeAttr(s) {
  return String(s).replace(/"/g, '%22');
}

/* Toast */
function animateToast(message, isWarning = false) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.style.background = isWarning ? '#ff5a5f' : getComputedStyle(document.documentElement).getPropertyValue('--accent') || '#0b71ff';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => (toast.style.opacity = 1), 80);
  setTimeout(() => (toast.style.opacity = 0), 2500);
  setTimeout(() => toast.remove(), 3000);
}

/* Persistence */
function saveProjects() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}
function loadProjects() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    projects = raw ? JSON.parse(raw) : [];
  } catch (e) {
    projects = [];
  }
}

/* Render */
function createProjectCard(p) {
  const el = document.createElement('article');
  el.className = 'project fade-in';
  el.innerHTML = `
    <h3>${escapeHtml(p.title)}</h3>
    <p>${escapeHtml(p.desc || '')}</p>
    <div class="project-actions">
      <a class="btn" href="${escapeAttr(p.link || '#')}" target="_blank" rel="noopener noreferrer">Open Project</a>
      <button class="btn-secondary" data-action="edit" data-id="${p.id}">Edit</button>
      <button class="btn-secondary" data-action="delete" data-id="${p.id}">Delete</button>
    </div>
  `;
  return el;
}

function renderProjects() {
  const grid = document.getElementById('projectsGrid');
  grid.innerHTML = '';
  if (!projects.length) {
    const notice = document.createElement('div');
    notice.className = 'muted';
    notice.textContent = 'No projects added yet — use the controls above to add one.';
    grid.appendChild(notice);
    return;
  }
  projects.forEach(p => grid.appendChild(createProjectCard(p)));
  attachProjectHandlers();
}

/* CRUD */
function addProject(title, link, desc) {
  const p = { id: uid(), title: title || 'Untitled', link: link || '#', desc: desc || '' };
  projects.unshift(p); // newest first
  saveProjects();
  renderProjects();
  animateToast(`${p.title} added`);
}

function editProject(id) {
  const p = projects.find(x => x.id === id);
  if (!p) return;
  const newTitle = prompt('Edit project title:', p.title);
  if (newTitle === null) return; // cancelled
  p.title = newTitle.trim() || p.title;
  const newLink = prompt('Edit project link (URL):', p.link);
  if (newLink !== null) p.link = newLink.trim() || p.link;
  const newDesc = prompt('Edit short description (optional):', p.desc || '');
  if (newDesc !== null) p.desc = newDesc.trim();
  saveProjects();
  renderProjects();
  animateToast(`${p.title} updated`);
}

function deleteProject(id) {
  const p = projects.find(x => x.id === id);
  if (!p) return;
  const ok = confirm(`Delete project "${p.title}"? This cannot be undone.`);
  if (!ok) return;
  projects = projects.filter(x => x.id !== id);
  saveProjects();
  renderProjects();
  animateToast(`${p.title} removed`);
}

/* Event wiring for project buttons */
function attachProjectHandlers() {
  const grid = document.getElementById('projectsGrid');
  grid.querySelectorAll('button[data-action]').forEach(btn => {
    const action = btn.getAttribute('data-action');
    const id = btn.getAttribute('data-id');
    btn.addEventListener('click', () => {
      if (action === 'edit') editProject(id);
      if (action === 'delete') deleteProject(id);
    });
  });
}

/* UI: Add project from controls */
document.addEventListener('DOMContentLoaded', () => {
  loadProjects();

  // If there are no saved projects, preload with the typical four
  if (!projects.length) {
    projects = [
      { id: uid(), title: 'OOPs - Student Management System', link: '', desc: 'C++ project for managing student records (OOPs).' },
      { id: uid(), title: 'DBMS - Inventory Management System', link: '', desc: 'Inventory management with product, suppliers, stock and purchase records.' },
      { id: uid(), title: 'Team Management Program (C)', link: '', desc: 'Team details & performance tracking system.' },
      { id: uid(), title: 'Movie Recommendation System (Python)', link: '', desc: 'Simple preference-based recommendation system.' },
    ];
    saveProjects();
  }

  renderProjects();

  // Add project button
  document.getElementById('addProjectBtn').addEventListener('click', () => {
    const title = document.getElementById('projTitle').value.trim();
    const link = document.getElementById('projLink').value.trim();
    const desc = document.getElementById('projDesc').value.trim();
    if (!title) { animateToast('Please provide a project title', true); return; }
    addProject(title, link, desc);
    document.getElementById('projTitle').value = '';
    document.getElementById('projLink').value = '';
    document.getElementById('projDesc').value = '';
  });

  // Keyboard: allow Enter to add when focus is on last input
  document.getElementById('projDesc').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('addProjectBtn').click();
  });

  // Theme toggle (extra small fixed button)
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) themeBtn.addEventListener('click', () => {
    toggleTheme(); // defined earlier in DOMContentLoaded in index.html flow (keeps behavior consistent)
  });
});
