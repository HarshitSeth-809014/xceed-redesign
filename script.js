'use strict';

/* =====================================================================
   1. SAMPLE DATA — replace each block with your backend API response.
      (Deadlines use fromNow() so the demo always has "live" due dates;
       with a real API, set dueAt to the ISO date string from the server.)
   ===================================================================== */
const HOUR = 36e5, DAY = 24 * HOUR;
const fromNow = days => new Date(Date.now() + days * DAY).toISOString();

const DATA = {
  course: { name: 'FE class', semester: 'Sem B.Tech-BT+MCE-SectionA5', section: 'RCA (DC-I)',
            code: 'CY-202', teacher: 'Dr Harimurugan', itemCount: 6, members: 6 },
  attendance: { conducted: 30, attended: 26, goodPercent: 85, minPercent: 75 },
  deadlines: [
    { id: 1, title: 'Two-Port Networks Problem Set', type: 'Assignment', dueAt: fromNow(0.4), status: 'pending' },
    { id: 2, title: 'Unit 2 Quiz: Network Theorems', type: 'Quiz', dueAt: fromNow(1.6), status: 'pending' },
    { id: 3, title: 'Thevenin Lab Report', type: 'Assignment', dueAt: fromNow(4), status: 'pending' },
    { id: 4, title: 'Quiz 3: Resonance', type: 'Quiz', dueAt: fromNow(6.5), status: 'pending' },
    { id: 5, title: 'Mesh Analysis Worksheet', type: 'Assignment', dueAt: fromNow(12), status: 'pending' },   // beyond 7 days: hidden
    { id: 6, title: 'Ohm\'s Law Assignment', type: 'Assignment', dueAt: fromNow(-2), status: 'pending' },     // overdue: hidden
    { id: 7, title: 'Kirchhoff Assignment', type: 'Assignment', dueAt: fromNow(3), status: 'submitted' }      // submitted: hidden
  ],
  notifications: [
    { text: 'New quiz “Unit 2 Quiz: Network Theorems” was scheduled', ago: '2 days ago', read: false },
    { text: 'Mudit Golchha shared class notes', ago: '2 months ago', read: false },
    { text: 'Dr Harimurugan posted in FE class', ago: '4 months ago', read: true }
  ],
  posts: [
    { id: 1, author: 'Dr Harimurugan', initials: 'DH', role: 'Teacher', pinned: true, ago: '4 months ago',
      text: 'Test to check the email notification', likes: 3, liked: false, open: false,
      comments: [{ author: 'Mudit Golchha', text: 'Received it, thanks sir.' }] },
    { id: 2, author: 'Mudit Golchha', initials: 'MG', role: 'Student', ago: '2 months ago',
      text: 'Hello students this is todays class notes please go thrpugh them', likes: 0, liked: false, open: false,
      attachment: { name: 'Two-Port Networks 30 9 26.pptx', kind: 'Slides', size: '12 MB', url: '' }, // url: real file link
      comments: [] }
  ],
  quickLinks: ['Syllabus', 'Class schedule', 'Message teacher']
};

// Navigation. `more: true` tabs live in the "More" dropdown.
const TABS = [
  { id: 'stream', label: 'Stream', icon: 'stream' }, { id: 'material', label: 'Material', icon: 'book' },
  { id: 'quizzes', label: 'Quizzes', icon: 'quiz' }, { id: 'assignments', label: 'Assignments', icon: 'assign' },
  { id: 'grades', label: 'Grades', icon: 'chart' }, { id: 'forum', label: 'Forum', icon: 'forum' },
  { id: 'ai', label: 'AI Playground', icon: 'sparkles', cls: 'ai' },
  { id: 'shorts', label: 'Shorts', icon: 'play', more: true }, { id: 'tutorials', label: 'Tutorials', icon: 'cap', more: true },
  { id: 'forms', label: 'Forms', icon: 'list', more: true }, { id: 'coding', label: 'Coding', icon: 'code', more: true },
  { id: 'feedback', label: 'Anonymous Feedback', icon: 'shield', more: true }
];

const state = { tab: 'stream', query: '' };

/* =====================================================================
   2. HELPERS
   ===================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ICONS = {
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  stream: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  book: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  play: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M10 8l6 4-6 4z"/>',
  quiz: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 14l2 2 4-4"/>',
  cap: '<path d="M22 10L12 5 2 10l10 5zM6 12v5c3 2 9 2 12 0v-5"/>',
  assign: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h8"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  code: '<path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>',
  chart: '<path d="M18 20V10M12 20V4M6 20v-6"/>',
  forum: '<path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  like: '<path d="M7 10v12M15 5.9L14 10h5.8a2 2 0 0 1 2 2.3l-1.4 8a2 2 0 0 1-2 1.7H7V10l4-8a3 3 0 0 1 4 3.9z"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  pin: '<path d="M12 17v5M9 3h6l-1 7 3 3H7l3-3z"/>',
  chevron: '<path d="M9 6l6 6-6 6"/>',
  todo: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 12l3 3 5-6"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  hash: '<path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>'
};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const hydrateIcons = (root = document) => root.querySelectorAll('i[data-icon]').forEach(el => { el.outerHTML = icon(el.dataset.icon); });

let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 2600);
}

/* ---- Deadline logic (all computed from the current time) ---- */
const fmtDate = iso => new Date(iso).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const isUrgent = iso => new Date(iso) - Date.now() < 2 * DAY;           // under 48 h → red, otherwise amber
function relDue(iso) {
  const diff = new Date(iso) - Date.now();
  if (diff < HOUR) return `Due in ${Math.max(1, Math.round(diff / 6e4))} min`;
  if (diff < DAY) { const h = Math.round(diff / HOUR); return `Due in ${h} hour${h > 1 ? 's' : ''}`; }
  const d = Math.ceil(diff / DAY); return `Due in ${d} day${d > 1 ? 's' : ''}`;
}
// Not submitted, not overdue, due within 7 days; most urgent first.
const upcoming = () => DATA.deadlines
  .filter(d => d.status !== 'submitted' && new Date(d.dueAt) > Date.now() && new Date(d.dueAt) - Date.now() <= 7 * DAY)
  .sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
const duePill = d => `<span class="pill ${isUrgent(d.dueAt) ? 'urgent' : ''}">${relDue(d.dueAt)}</span>`;
const typeIcon = d => (d.type === 'Quiz' ? 'quiz' : 'assign');

/* =====================================================================
   3. RENDER FUNCTIONS
   ===================================================================== */
function renderHeader() {
  const c = DATA.course;
  $('#className').textContent = c.name;
  $('#memberCount').textContent = c.members;
  $('#classMeta').innerHTML = [['book', `${c.semester} · ${c.section}`], ['hash', c.code], ['user', c.teacher], ['assign', `${c.itemCount} items`]]
    .map(([i, t]) => `<li>${icon(i)}${esc(t)}</li>`).join('');
}

function renderDue() {
  const list = upcoming(), box = $('#dueList'), keep = box.scrollLeft;
  $('#dueCount').textContent = list.length;
  $('#viewAllDue').hidden = !list.length;
  // Every upcoming item goes into the slider; arrows appear only when they overflow.
  box.innerHTML = list.length
    ? list.map(d => `<div class="due-chip ${isUrgent(d.dueAt) ? 'urgent' : ''}">
        <div class="txt"><strong title="${esc(d.title)}">${esc(d.title)}</strong><small>${d.type} · ${fmtDate(d.dueAt)}</small></div>${duePill(d)}</div>`).join('')
    : `<p class="due-empty">${icon('check')}You're all caught up!</p>`;
  box.scrollLeft = keep;
  updateSlider();
}

// Show/disable the slider arrows depending on how much content overflows.
function updateSlider() {
  const l = $('#dueList'), max = l.scrollWidth - l.clientWidth, over = max > 2;
  const prev = $('.slide-btn.prev'), next = $('.slide-btn.next');
  prev.hidden = next.hidden = !over;
  prev.disabled = l.scrollLeft <= 2;
  next.disabled = l.scrollLeft >= max - 2;
}

function renderAttendance() {
  const a = DATA.attendance, el = $('#attendance');
  if (!a.conducted) {
    el.className = 'card attendance';
    el.innerHTML = `<div class="att-main"><h2 id="attTitle">Attendance</h2></div><p class="att-note">No attendance recorded yet for this subject.</p>`;
    return;
  }
  const missed = a.conducted - a.attended, pct = Math.round(a.attended / a.conducted * 100);
  const level = pct >= a.goodPercent ? 'good' : pct >= a.minPercent ? 'warn' : 'low';   // green / amber / red
  const note = { good: 'Good standing', warn: `Close to the ${a.minPercent}% minimum`, low: `Below the ${a.minPercent}% minimum` }[level];
  el.className = `card attendance ${level}`;
  el.innerHTML = `
    <div class="att-main"><h2 id="attTitle">Attendance</h2><div class="att-pct">${pct}%</div></div>
    <div class="att-bar">
      <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Attendance"><span style="width:${pct}%"></span></div>
      <p class="att-note">${a.attended} classes attended of ${a.conducted} · ${note}</p>
    </div>
    <dl class="att-stats">
      <div><dt>Conducted</dt><dd>${a.conducted}</dd></div>
      <div><dt>Attended</dt><dd>${a.attended}</dd></div>
      <div><dt>Missed</dt><dd class="miss">${missed}</dd></div>
    </dl>`;
}

function renderTabs() {
  const btn = t => `<button class="tab ${t.cls || ''} ${state.tab === t.id ? 'active' : ''}" data-tab="${t.id}" ${state.tab === t.id ? 'aria-current="page"' : ''}>${icon(t.icon)}${t.label}</button>`;
  const moreActive = TABS.some(t => t.more && t.id === state.tab);
  $('#tabs').innerHTML = TABS.filter(t => !t.more).map(btn).join('') +
    `<div class="popover-wrap"><button class="tab ${moreActive ? 'active' : ''}" data-pop="morePanel" aria-haspopup="true" aria-expanded="false">${icon('more')}More</button>
     <div class="popover menu" id="morePanel" hidden>${TABS.filter(t => t.more).map(btn).join('')}</div></div>`;
  // On phones the tab row scrolls sideways: keep the selected tab in view.
  if (matchMedia('(max-width:700px)').matches) $('.tab.active')?.scrollIntoView({ inline: 'center', block: 'nearest' });
}

function fileKind(name) { const e = name.split('.').pop().toLowerCase(); return e.startsWith('ppt') ? ['PPT', ''] : e === 'pdf' ? ['PDF', 'pdf'] : ['DOC', 'doc']; }

function postCard(p) {
  const f = p.attachment, [lbl, cls] = f ? fileKind(f.name) : [];
  return `<article class="card post ${p.pinned ? 'pinned' : ''}" data-id="${p.id}">
    <header class="post-head">
      <span class="avatar ${p.role === 'Teacher' ? 't' : 's'}">${esc(p.initials)}</span>
      <div><h3>${esc(p.author)} <span class="tag">${p.role}</span>${p.pinned ? `<span class="tag pin">${icon('pin')}Pinned</span>` : ''}</h3><time>${esc(p.ago)}</time></div>
    </header>
    <p class="post-text">${esc(p.text)}</p>
    ${f ? `<div class="file"><span class="file-ico ${cls}">${lbl}</span>
      <div class="file-info"><strong>${esc(f.name)}</strong><small>${esc(f.kind)} · ${esc(f.size)}</small></div>
      <button class="ghost-btn" data-act="download" aria-label="Download ${esc(f.name)}">${icon('download')}</button></div>` : ''}
    <footer class="post-actions">
      <button class="chip ${p.liked ? 'on' : ''}" data-act="like" aria-pressed="${p.liked}">${icon('like')}Like${p.likes ? ` · ${p.likes}` : ''}</button>
      <button class="chip" data-act="comments" aria-expanded="${p.open}">${icon('stream')}Comment${p.comments.length ? ` · ${p.comments.length}` : ''}</button>
    </footer>
    <div class="comments" ${p.open ? '' : 'hidden'}>
      ${p.comments.map(c => `<div class="comment"><span class="avatar">${esc(c.author[0])}</span><p><b>${esc(c.author)}</b>${esc(c.text)}</p></div>`).join('')}
      <form class="comment-form"><input name="c" placeholder="Add a class comment…" aria-label="Add a comment" autocomplete="off"><button class="btn">Post</button></form>
      <p class="hint">Demo only: comments are kept in memory and not saved to a server.</p>
    </div>
  </article>`;
}

function renderPanel() {
  const panel = $('#panel'), tab = TABS.find(t => t.id === state.tab);
  $('.search').hidden = state.tab !== 'stream';
  if (state.tab !== 'stream') {
    panel.innerHTML = `<div class="card empty ${tab.cls || ''}">${icon(tab.icon)}<h3>${tab.label}</h3><p>Nothing to show here yet.</p><p class="hint">Demo UI: connect this section to your backend.</p></div>`;
    return;
  }
  const q = state.query.toLowerCase();
  const posts = DATA.posts.filter(p => !q || [p.author, p.text, p.attachment?.name || ''].join(' ').toLowerCase().includes(q));
  panel.innerHTML = posts.length ? posts.map(postCard).join('')
    : `<div class="card empty">${icon('search')}<h3>${q ? `No results for “${esc(state.query)}”` : 'No posts yet'}</h3><p>${q ? 'Try a different keyword.' : 'Announcements will appear here.'}</p></div>`;
}

function renderSide() {
  const list = upcoming(), pending = DATA.deadlines.filter(d => d.status !== 'submitted').length;
  const quizzes = list.filter(d => d.type === 'Quiz').length;
  const row = (cls, ic, title, sub, attrs) => `<button class="link-row" ${attrs}><span class="ico-box ${cls}">${icon(ic)}</span><span class="txt"><strong>${title}</strong><small>${sub}</small></span>${icon('chevron')}</button>`;
  $('#side').innerHTML = `
    <section><h2>Upcoming</h2>
      ${row('amber', 'todo', 'To-do', `${pending} pending`, 'data-act="view-all"')}
      ${row('purple', 'quiz', 'Quizzes', `${quizzes} due this week`, 'data-tab="quizzes"')}
      ${row('green', 'book', 'Class material', `${DATA.course.itemCount} items`, 'data-tab="material"')}
    </section>
    <section><h2>Upcoming deadlines</h2>
      ${list.length ? list.slice(0, 3).map(d => `<div class="row"><span class="ico-box ${d.type === 'Quiz' ? 'purple' : 'blue'}">${icon(typeIcon(d))}</span>
        <div class="txt"><strong>${esc(d.title)}</strong><small>${fmtDate(d.dueAt)}</small></div>${duePill(d)}</div>`).join('')
        : `<p class="caught">${icon('check')}You're all caught up!</p>`}
    </section>
    <section class="quick"><h2>Quick links</h2>${DATA.quickLinks.map(l => `<a role="button" tabindex="0" data-demo="${l}">${l}</a>`).join('')}</section>`;
}

function renderBell() {
  const unread = DATA.notifications.filter(n => !n.read).length, badge = $('#bellBadge');
  badge.hidden = !unread; badge.textContent = unread;
  $('#bellPanel').innerHTML = `<header>Notifications ${unread ? '<button class="link-btn" data-act="mark-read">Mark all read</button>' : ''}</header>` +
    (DATA.notifications.length ? `<ul>${DATA.notifications.map(n => `<li class="${n.read ? '' : 'unread'}"><div>${esc(n.text)}<small>${esc(n.ago)}</small></div></li>`).join('')}</ul>`
      : '<p class="none">No notifications</p>');
}

function openDueDialog() {
  const list = upcoming(), dlg = $('#dueDialog');
  dlg.innerHTML = `<div class="dlg-head"><h2 id="dlgTitle">Due this week (${list.length})</h2><button class="ghost-btn" data-act="close-dialog" aria-label="Close">${icon('x')}</button></div>
    <div class="dlg-body">${list.length ? list.map(d => `<div class="row"><span class="ico-box ${d.type === 'Quiz' ? 'purple' : 'blue'}">${icon(typeIcon(d))}</span>
      <div class="txt"><strong>${esc(d.title)}</strong><small>${d.type} · ${fmtDate(d.dueAt)}</small></div>${duePill(d)}</div>`).join('')
      : `<p class="caught">${icon('check')}You're all caught up!</p>`}</div>`;
  dlg.showModal();
}

/* =====================================================================
   4. THEME (saved in localStorage)
   ===================================================================== */
function applyTheme(theme, save) {
  const root = document.documentElement;
  root.classList.add('theme-anim'); setTimeout(() => root.classList.remove('theme-anim'), 300);
  root.dataset.theme = theme;
  if (save) { try { localStorage.setItem('lms-theme', theme); } catch (e) { /* storage unavailable */ } }
  $('#themeBtn').innerHTML = icon(theme === 'dark' ? 'moon' : 'sun');       // sun = light mode, moon = dark mode
  $('#themeBtn').setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
}

/* =====================================================================
   5. EVENTS (delegated, so re-rendered elements keep working)
   ===================================================================== */
function refreshPost(id, focusInput) {
  const old = $(`.post[data-id="${id}"]`), p = DATA.posts.find(x => x.id === +id);
  old.outerHTML = postCard(p);
  if (focusInput) $(`.post[data-id="${id}"] .comment-form input`).focus();
}

document.addEventListener('click', e => {
  // Popovers (bell, More menu): toggle the clicked one, close the rest.
  const pop = e.target.closest('[data-pop]');
  if (pop) { const panel = document.getElementById(pop.dataset.pop); panel.hidden = !panel.hidden; }
  document.querySelectorAll('.popover').forEach(p => { if (!(pop && p.id === pop.dataset.pop) && !p.contains(e.target)) p.hidden = true; });
  document.querySelectorAll('[data-pop]').forEach(b => b.setAttribute('aria-expanded', String(!document.getElementById(b.dataset.pop).hidden)));

  const sl = e.target.closest('[data-slide]');
  if (sl) { const l = $('#dueList'), w = (l.querySelector('.due-chip')?.offsetWidth || 300) + 10; l.scrollBy({ left: +sl.dataset.slide * w, behavior: 'smooth' }); return; }

  const tab = e.target.closest('[data-tab]');
  if (tab) { state.tab = tab.dataset.tab; renderTabs(); renderPanel(); return; }

  const demo = e.target.closest('[data-demo]');
  if (demo) { toast(`Demo: “${demo.dataset.demo}” needs a backend`); return; }

  const act = e.target.closest('[data-act]'); if (!act) return;
  const post = act.closest('.post'), p = post && DATA.posts.find(x => x.id === +post.dataset.id);
  switch (act.dataset.act) {
    case 'like': p.liked = !p.liked; p.likes += p.liked ? 1 : -1; refreshPost(p.id); break;       // demo: not saved
    case 'comments': p.open = !p.open; refreshPost(p.id, p.open); break;
    case 'download':
      if (p.attachment.url) { const a = Object.assign(document.createElement('a'), { href: p.attachment.url, download: p.attachment.name }); a.click(); }
      else toast('Demo: set attachment.url in script.js to enable downloads');
      break;
    case 'view-all': openDueDialog(); break;
    case 'close-dialog': $('#dueDialog').close(); break;
    case 'mark-read': DATA.notifications.forEach(n => (n.read = true)); renderBell(); break;       // demo: not saved
  }
});

// Post a comment (frontend-only demo)
document.addEventListener('submit', e => {
  e.preventDefault();
  const post = e.target.closest('.post'), input = e.target.elements.c, text = input.value.trim();
  if (!text) return;
  DATA.posts.find(x => x.id === +post.dataset.id).comments.push({ author: 'You', text });
  refreshPost(post.dataset.id, true);
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelectorAll('.popover').forEach(p => (p.hidden = true));
  if (e.key === 'Enter' && e.target.matches('[role="button"][data-demo]')) e.target.click();
});

$('#dueDialog').addEventListener('click', e => { if (e.target.id === 'dueDialog') e.target.close(); });   // click backdrop to close
$('#dueList').addEventListener('scroll', updateSlider);
window.addEventListener('resize', updateSlider);
$('#search').addEventListener('input', e => { state.query = e.target.value.trim(); renderPanel(); });
$('#themeBtn').addEventListener('click', () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true));

/* =====================================================================
   6. INIT
   ===================================================================== */
function renderAll() { renderDue(); renderSide(); }
renderHeader(); renderAttendance(); renderTabs(); renderPanel(); renderBell(); renderAll();
hydrateIcons();
applyTheme(document.documentElement.dataset.theme || 'light', false);
setInterval(renderAll, 60000);   // keep "Due in …" labels fresh
window.addEventListener('load', updateSlider);   // re-check after fonts load