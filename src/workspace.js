import '@fontsource-variable/inter';
import './styles/workspace.css';
import Chart from 'chart.js/auto';
import {
  createIcons,
  AlertCircle, AlertOctagon, AlertTriangle, Archive, ArrowUp, ArrowUpRight, Bell,
  Calendar, CheckCircle2, CheckSquare, ChevronDown, ChevronRight, ChevronUp,
  ChevronsUpDown, Circle, Clapperboard, Clock, CornerUpLeft, Edit3, Eye, FileText, Flag,
  Inbox, Info, LayoutGrid, Link2, Mail, MailOpen, MapPin, Menu, Mic, Paperclip, Pencil,
  Plus, RotateCcw, Search, SearchX, Send, Settings, SlidersHorizontal, Sparkles, Star,
  Tag, Trash2, Users, X,
} from 'lucide';
import { ASSETS } from './data/assets.js';
import { getDefaultState } from './data/demo-state.js';

const icons = {
  AlertCircle, AlertOctagon, AlertTriangle, Archive, ArrowUp, ArrowUpRight, Bell,
  Calendar, CheckCircle2, CheckSquare, ChevronDown, ChevronRight, ChevronUp,
  ChevronsUpDown, Circle, Clapperboard, Clock, CornerUpLeft, Edit3, Eye, FileText, Flag,
  Inbox, Info, LayoutGrid, Link2, Mail, MailOpen, MapPin, Menu, Mic, Paperclip, Pencil,
  Plus, RotateCcw, Search, SearchX, Send, Settings, SlidersHorizontal, Sparkles, Star,
  Tag, Trash2, Users, X,
};

function handleBrokenImage(image) {
  if (image.hasAttribute('data-avatar-fallback')) {
    image.removeAttribute('data-avatar-fallback');
    image.src = ASSETS.fallback;
  } else if (image.hasAttribute('data-hide-broken-image')) {
    image.hidden = true;
  }
}

const STORAGE_KEY = 'heroes_workspace_state_v2';

// Escape HTML to prevent XSS / broken markup from CRUD inputs
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.emails) || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.webinars)) {
      return getDefaultState();
    }
    return Object.assign(getDefaultState(), parsed);
  } catch (err) {
    return getDefaultState();
  }
}

let state = loadState();
const chartInstances = {};

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    // Ignore storage quota errors safely
  }
}

// Safe Chart.js lifecycle cleanup (prevents "Canvas is already in use")
function destroyAllCharts() {
  Object.keys(chartInstances).forEach((key) => {
    if (chartInstances[key]) {
      try { chartInstances[key].destroy(); } catch (e) {}
      delete chartInstances[key];
    }
  });
}

// Toast notification feedback
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const colors = {
    success: 'bg-brand-900 text-white border-brand-700',
    info: 'bg-white text-slate-800 border-slate-200',
    warning: 'bg-amber-500 text-white border-amber-600',
    error: 'bg-rose-600 text-white border-rose-700'
  };
  const iconName = type === 'error' ? 'alert-circle' : type === 'warning' ? 'alert-triangle' : type === 'info' ? 'info' : 'check-circle-2';
  const toast = document.createElement('div');
  toast.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs font-medium animate-enter ${colors[type] || colors.success}`;
  toast.innerHTML = `<i data-lucide="${iconName}" class="w-4 h-4 shrink-0"></i><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);
  createIcons({ icons });
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(6px)';
    toast.style.transition = 'all 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 2800);
}

// Count-up animation for KPI stats
function animateCountUps() {
  document.querySelectorAll('[data-countup]').forEach((el) => {
    const target = parseFloat(el.getAttribute('data-countup')) || 0;
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 550;
    const start = performance.now();
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = Math.round(target * eased);
      el.textContent = val.toLocaleString('id-ID') + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

// Navigation metadata
const NAV_ITEMS = [
  { id: 'inbox', label: 'Inbox Workspace', icon: 'mail' },
  { id: 'starred', label: 'Starred & Priority', icon: 'star' },
  { id: 'scheduled', label: 'Webinars & Jadwal', icon: 'clock' },
  { id: 'sent', label: 'Sent & Analitik', icon: 'send' },
  { id: 'drafts', label: 'Events & Drafts', icon: 'file-text' },
  { id: 'tasks', label: 'Manajemen Tasks', icon: 'check-square' },
  { id: 'labels', label: 'Labels & Kategori', icon: 'tag' }
];

function renderNavigation() {
  const iconMap = { inbox: 'mail', starred: 'star', scheduled: 'clock', sent: 'send', drafts: 'file-text', labels: 'tag' };
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    const navId = btn.getAttribute('data-nav');
    const active = state.activeNav === navId;
    btn.className = `nav-btn tooltip-right w-11 h-11 rounded-full flex items-center justify-center transition ${
      active
        ? 'bg-brand-600 text-white shadow-pill scale-105'
        : 'bg-white/95 text-slate-600 shadow-card hover:text-brand-600 hover:shadow-cardHover'
    }`;
    btn.innerHTML = `<i data-lucide="${iconMap[navId] || 'circle'}" class="w-[18px] h-[18px]"></i>`;
  });

  // Mobile drawer nav list
  const mobileList = document.getElementById('mobileNavList');
  if (mobileList) {
    mobileList.innerHTML = NAV_ITEMS.map((item) => {
      const active = state.activeNav === item.id;
      return `<button type="button" data-mobile-nav="${item.id}" class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
        active ? 'bg-brand-600 text-white shadow-pill' : 'text-slate-700 hover:bg-brand-50 hover:text-brand-700'
      }"><i data-lucide="${item.icon}" class="w-4 h-4"></i><span>${escapeHtml(item.label)}</span></button>`;
    }).join('');
  }

  // Topbar breadcrumb
  const bc = document.getElementById('topbarBreadcrumb');
  const currentMeta = NAV_ITEMS.find((n) => n.id === state.activeNav);
  if (bc && currentMeta) bc.textContent = currentMeta.label;

  // User status dot
  const dot = document.getElementById('userStatusDot');
  if (dot) {
    dot.className = `absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-white ${
      state.userStatus === 'focus' ? 'bg-accent-500' : 'bg-emerald-500'
    }`;
  }
}

function renderNotifications() {
  const unread = state.notifications.filter((n) => !n.read).length;
  const badge = document.getElementById('notifBadge');
  const sub = document.getElementById('notifSubtitle');
  const list = document.getElementById('notifList');
  if (badge) {
    badge.textContent = unread;
    badge.classList.toggle('hidden', unread === 0);
  }
  if (sub) sub.textContent = unread > 0 ? `${unread} belum dibaca` : 'Semua notifikasi telah dibaca';
  if (list) {
    list.innerHTML = state.notifications.map((n) => `
      <div data-notif-id="${escapeHtml(n.id)}" class="px-4 py-3 flex items-start gap-3 hover:bg-slate-50 cursor-pointer transition ${n.read ? 'opacity-65' : 'bg-brand-50/35'}">
        <span class="mt-1.5 w-2 h-2 rounded-full shrink-0 ${n.read ? 'bg-slate-300' : 'bg-brand-600'}"></span>
        <div class="min-w-0 flex-1">
          <p class="text-xs font-semibold text-slate-900">${escapeHtml(n.title)}</p>
          <p class="text-[11px] text-slate-500 mt-0.5">${escapeHtml(n.desc)}</p>
          <p class="text-[10px] text-slate-400 mt-1">${escapeHtml(n.time)}</p>
        </div>
      </div>
    `).join('');
  }
}

// Status badge styling helper
function getStatusBadgeClass(status) {
  const s = String(status || '').toLowerCase();
  if (s === 'urgent') return 'bg-rose-500 text-white';
  if (s === 'to-do' || s === 'pending' || s === 'scheduled') return 'bg-brand-900 text-white';
  if (s === 'unread' || s === 'live soon' || s === 'in progress') return 'bg-accent-100 text-amber-800';
  if (s === 'replied' || s === 'confirmed' || s === 'completed' || s === 'active' || s === 'done') return 'bg-emerald-100 text-emerald-700';
  return 'bg-slate-100 text-slate-700';
}

// =========================================================================
// MAIN VIEW RENDERER
// =========================================================================
function renderCurrentView() {
  destroyAllCharts();
  renderNavigation();
  renderNotifications();

  const main = document.getElementById('mainWorkspace');
  if (!main) return;

  if (state.activeNav === 'inbox') {
    main.innerHTML = buildInboxViewHTML();
    bindInboxEvents();
    initWorkspaceCharts('inbox');
  } else {
    main.innerHTML = buildSubPageViewHTML(state.activeNav);
    bindSubPageEvents(state.activeNav);
    initWorkspaceCharts(state.activeNav);
  }

  createIcons({ icons });
  animateCountUps();
}

// =========================================================================
// 1:1 PIXEL-PERFECT INBOX VIEW + BELOW-THE-FOLD ANALYTICS & INTERACTIVE TABLE
// =========================================================================
function getFilteredInboxFeed() {
  const q = state.searchQuery.trim().toLowerCase();
  return state.emails.filter((m) => {
    if (m.folder !== 'inbox' && m.folder !== 'starred') return false;
    if (m.spam) return false;
    if (state.globalCategory !== 'all' && m.category !== state.globalCategory) return false;
    if (state.globalStatus !== 'all' && m.status !== state.globalStatus) return false;
    if (q) {
      const hay = `${m.sender} ${m.subject} ${m.preview} ${m.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function buildInboxViewHTML() {
  const feed = getFilteredInboxFeed();
  let selected = state.emails.find((e) => e.id === state.selectedEmailId && !e.spam);
  if (!selected) selected = feed[0] || state.emails[0];
  if (selected) state.selectedEmailId = selected.id;

  // Feed cards excluding selected? No—screenshot shows Brendan, Adriana, Donny, Diana on left and Alana in center!
  // Let's display all inbox feed items neatly so clicking any updates the center reading pane seamlessly.
  const feedCardsHTML = feed.length === 0
    ? `<div class="heroes-card rounded-[24px] p-6 text-center space-y-2">
        <div class="w-11 h-11 rounded-full bg-brand-50 text-brand-600 mx-auto flex items-center justify-center"><i data-lucide="inbox" class="w-5 h-5"></i></div>
        <p class="text-sm font-semibold text-slate-800">Tidak ada email cocok</p>
        <p class="text-xs text-slate-500">Coba ubah kata kunci atau reset filter pencarian.</p>
        <button type="button" id="emptyFeedResetBtn" class="mt-2 px-4 py-1.5 rounded-full bg-brand-600 text-white text-xs font-medium hover:bg-brand-700 transition">Reset Filter</button>
      </div>`
    : feed.filter((m) => m.id !== 'mail-alana' || feed.length <= 2).map((m, idx) => {
        const isActive = selected && selected.id === m.id;
        const avatarEl = m.avatar
          ? `<img src="${m.avatar}" alt="${escapeHtml(m.sender)}" data-avatar-fallback class="w-9 h-9 rounded-full object-cover shrink-0 ring-2 ring-white shadow-xs" />`
          : `<div class="w-9 h-9 rounded-full bg-brand-900 text-accent-500 font-bold text-sm flex items-center justify-center shrink-0 shadow-xs">${escapeHtml(m.brandBadge || m.sender.charAt(0))}</div>`;

        const locCard = m.featuredLocation ? `
          <div class="mt-3 relative rounded-[18px] overflow-hidden bg-gradient-to-br from-[#F7EFE9] via-[#F2E9E4] to-[#E6E9F8] p-3 border border-white/70">
            <img src="${m.featuredLocation.image}" alt="${escapeHtml(m.featuredLocation.name)}"
              data-hide-broken-image
              class="absolute right-0 bottom-0 w-[48%] h-[64%] object-cover rounded-tl-2xl opacity-95 pointer-events-none" />
            <div class="relative z-10 flex flex-col justify-between min-h-[112px]">
              <div class="flex items-start gap-2.5">
                <span class="w-8 h-8 rounded-full bg-brand-900 text-white text-[9px] font-semibold flex flex-col items-center justify-center leading-tight shrink-0 shadow">
                  <span>2.3</span><span class="opacity-75">km</span>
                </span>
                <div class="min-w-0 pr-2">
                  <p class="text-xs font-bold text-slate-900 leading-tight">${escapeHtml(m.featuredLocation.name)}</p>
                  <p class="text-[10px] text-slate-500 mt-0.5">${escapeHtml(m.featuredLocation.address)}</p>
                </div>
              </div>
              <div class="flex items-center gap-2 mt-4">
                <span class="w-8 h-8 rounded-full bg-brand-900/90 text-white text-[9px] font-semibold flex flex-col items-center justify-center leading-tight shrink-0">
                  <span>45</span><span class="opacity-75">min</span>
                </span>
                <button type="button" data-route-modal="true"
                  class="px-3 py-1.5 rounded-full bg-brand-900 hover:bg-brand-600 text-white text-[10px] font-semibold flex items-center gap-1.5 shadow transition">
                  <span>Route</span>
                  <i data-lucide="arrow-up-right" class="w-3 h-3"></i>
                  <span class="text-[9px] opacity-75 font-normal">by car</span>
                </button>
              </div>
            </div>
          </div>` : '';

        const progressEl = m.progressBar ? `
          <div class="mt-3 h-2.5 w-full rounded-full bg-emerald-50 overflow-hidden border border-emerald-100">
            <div class="h-full rounded-full striped-progress" style="width: ${m.progressBar}%"></div>
          </div>` : '';

        return `
          <article data-select-email="${escapeHtml(m.id)}"
            class="heroes-card heroes-card-interactive rounded-[22px] p-4 cursor-pointer animate-enter stagger-${Math.min(idx + 1, 4)} ${
              isActive ? 'ring-2 ring-brand-500/70 bg-white' : ''
            }">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-2.5 min-w-0">
                ${avatarEl}
                <div class="min-w-0">
                  <p class="text-xs font-medium text-slate-600 leading-tight truncate">${escapeHtml(m.sender)}</p>
                  ${m.status === 'Unread' ? '<span class="inline-block w-1.5 h-1.5 rounded-full bg-brand-600 mr-1"></span><span class="text-[10px] text-brand-600 font-medium">Baru</span>' : ''}
                </div>
              </div>
              <button type="button" data-open-detail="${escapeHtml(m.id)}" data-tooltip="Lihat Detail"
                class="w-7 h-7 rounded-full hover:bg-brand-50 text-slate-400 hover:text-brand-600 flex items-center justify-center shrink-0 transition">
                <i data-lucide="arrow-up-right" class="w-4 h-4"></i>
              </button>
            </div>
            <h3 class="mt-2.5 text-[15px] font-bold text-slate-900 leading-snug">${escapeHtml(m.subject)}</h3>
            ${m.timeRange ? `<p class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(m.timeRange)}</p>` : ''}
            ${!m.featuredLocation ? `<p class="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">${escapeHtml(m.preview)}</p>` : ''}
            ${locCard}
            ${progressEl}
          </article>
        `;
      }).join('');

  // Center Email Detail Pane (1:1 matching Alana Coleton layout!)
  const centerHTML = selected ? `
    <section class="heroes-card rounded-[26px] p-5 sm:p-7 flex flex-col justify-between min-h-[600px] animate-enter stagger-2">
      <div>
        <!-- Top Row: Mark as spam + Date + Expand -->
        <div class="flex items-center justify-between gap-2">
          <button type="button" id="markSpamBtn"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition">
            <i data-lucide="alert-octagon" class="w-3.5 h-3.5"></i>
            <span>Mark as spam</span>
          </button>
          <div class="flex items-center gap-2.5">
            <span class="text-xs text-slate-400 font-medium">${escapeHtml(selected.dateDisplay)}</span>
            <button type="button" data-open-detail="${escapeHtml(selected.id)}" data-tooltip="Buka Layar Penuh"
              class="w-7 h-7 rounded-full hover:bg-brand-50 text-slate-400 hover:text-brand-600 flex items-center justify-center transition">
              <i data-lucide="arrow-up-right" class="w-4 h-4"></i>
            </button>
          </div>
        </div>

        <!-- Centered Sender Hero Profile -->
        <div class="mt-4 flex flex-col items-center text-center">
          <div class="relative">
            <img src="${selected.avatar || ASSETS.alana}" alt="${escapeHtml(selected.sender)}"
              data-avatar-fallback
              class="w-[76px] h-[76px] rounded-full object-cover ring-4 ring-brand-50 shadow-md" />
            <span class="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-brand-900 text-accent-500 text-[11px] font-bold flex items-center justify-center ring-2 ring-white shadow">H</span>
          </div>
          <h1 class="mt-3 text-lg font-bold text-slate-900 tracking-tight">${escapeHtml(selected.sender)}</h1>
          <p class="text-xs text-slate-400 font-medium mt-0.5">${escapeHtml(selected.role || selected.email)}</p>

          <!-- 6-Button Centered Action Toolbar -->
          <div class="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button type="button" id="focusReplyBtn"
              class="h-9 px-4 rounded-full bg-slate-50 hover:bg-brand-50 border border-slate-200/80 text-xs font-semibold text-slate-700 hover:text-brand-700 flex items-center gap-1.5 transition">
              <i data-lucide="corner-up-left" class="w-3.5 h-3.5"></i>
              <span>Reply</span>
            </button>
            <button type="button" id="archiveMailBtn" data-tooltip="Arsipkan"
              class="w-9 h-9 rounded-full bg-slate-50 hover:bg-brand-50 border border-slate-200/70 text-slate-500 hover:text-brand-600 flex items-center justify-center transition">
              <i data-lucide="archive" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" id="starMailBtn" data-tooltip="${selected.starred ? 'Hapus Bintang' : 'Tandai Bintang'}"
              class="w-9 h-9 rounded-full bg-slate-50 hover:bg-amber-50 border border-slate-200/70 ${selected.starred ? 'text-accent-500' : 'text-slate-500'} hover:text-accent-600 flex items-center justify-center transition">
              <i data-lucide="flag" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" id="editCurrentMailBtn" data-tooltip="Edit Email"
              class="w-9 h-9 rounded-full bg-slate-50 hover:bg-brand-50 border border-slate-200/70 text-slate-500 hover:text-brand-600 flex items-center justify-center transition">
              <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" id="toggleUnreadMailBtn" data-tooltip="Tandai Belum Dibaca"
              class="w-9 h-9 rounded-full bg-slate-50 hover:bg-brand-50 border border-slate-200/70 text-slate-500 hover:text-brand-600 flex items-center justify-center transition">
              <i data-lucide="mail-open" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" id="deleteCurrentMailBtn" data-tooltip="Hapus Email"
              class="w-9 h-9 rounded-full bg-slate-50 hover:bg-rose-50 border border-slate-200/70 text-slate-500 hover:text-rose-600 flex items-center justify-center transition">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>

        <!-- Email Body Copy -->
        <div class="mt-6 pt-5 border-t border-slate-100/90 space-y-3.5 text-[13.5px] leading-[1.68] text-slate-700">
          ${selected.body.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
          <p class="pt-1 text-slate-800 font-medium">Best,<br/>${escapeHtml(selected.sender)}</p>
        </div>

        <!-- Thread Replies (Live appended when user sends reply) -->
        ${selected.replies && selected.replies.length > 0 ? `
          <div class="mt-5 space-y-2.5">
            ${selected.replies.map((r) => `
              <div class="rounded-2xl bg-brand-50/60 border border-brand-100 p-3.5">
                <div class="flex items-center justify-between text-[11px] mb-1">
                  <span class="font-semibold text-brand-900">${escapeHtml(r.author)}</span>
                  <span class="text-slate-400">${escapeHtml(r.time)}</span>
                </div>
                <p class="text-xs text-slate-700 leading-relaxed">${escapeHtml(r.text)}</p>
              </div>
            `).join('')}
          </div>` : ''}

        <!-- Attachment Cards Row (1:1 matching Video Presentation & Reel Showcase) -->
        ${selected.attachments && selected.attachments.length > 0 ? `
          <div class="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${selected.attachments.map((att, i) => `
              <button type="button" data-preview-att="${i}"
                class="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-slate-50/90 hover:bg-brand-50/70 border border-slate-200/70 hover:border-brand-200 text-left transition group">
                <div class="min-w-0">
                  <p class="text-xs font-bold text-slate-800 group-hover:text-brand-700 truncate">${escapeHtml(att.name)}</p>
                  <p class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(att.size)}</p>
                </div>
                <div class="w-8 h-8 rounded-xl bg-white shadow-xs flex items-center justify-center text-slate-600 group-hover:text-brand-600 shrink-0">
                  <i data-lucide="${att.type === 'pdf' ? 'file-text' : 'clapperboard'}" class="w-4 h-4"></i>
                </div>
              </button>
            `).join('')}
          </div>` : ''}
      </div>

      <!-- Quick Reply Composer Box (1:1 bottom rounded container) -->
      <form id="quickReplyForm" class="mt-6 rounded-[20px] bg-slate-50/95 border border-slate-200/80 p-3.5 focus-within:ring-2 focus-within:ring-brand-500/25 focus-within:border-brand-400 transition">
        <textarea id="quickReplyInput" rows="2" placeholder="Start typing your reply here..."
          class="w-full bg-transparent text-xs sm:text-[13px] text-slate-800 placeholder:text-slate-400 resize-none focus:outline-none"></textarea>
        <div class="mt-2 flex items-center justify-between">
          <div class="flex items-center gap-1.5">
            <button type="button" id="quickAttachBtn" data-tooltip="Lampirkan File"
              class="w-8 h-8 rounded-full hover:bg-white text-slate-500 hover:text-brand-600 flex items-center justify-center transition">
              <i data-lucide="paperclip" class="w-4 h-4"></i>
            </button>
            <button type="button" id="quickTemplateBtn" data-tooltip="Sisipkan Balasan Cepat"
              class="w-8 h-8 rounded-full hover:bg-white text-slate-500 hover:text-brand-600 flex items-center justify-center transition">
              <i data-lucide="sliders-horizontal" class="w-4 h-4"></i>
            </button>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" id="voiceDictateBtn" data-tooltip="Dikte Suara"
              class="w-8 h-8 rounded-full hover:bg-white text-slate-500 hover:text-brand-600 flex items-center justify-center transition">
              <i data-lucide="mic" class="w-4 h-4"></i>
            </button>
            <button type="submit" data-tooltip="Kirim Balasan"
              class="w-9 h-9 rounded-full bg-brand-600 hover:bg-brand-700 text-white shadow-pill flex items-center justify-center transition active:scale-95">
              <i data-lucide="arrow-up" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      </form>
    </section>` : '';

  // Right Column Stacked Widgets: Webinars, Events, Tasks (1:1 matching screenshot!)
  const webPage = state.widgetPages.webinars % Math.max(1, Math.ceil(state.webinars.length / 2));
  const visibleWebinars = state.webinars.slice(webPage * 2, webPage * 2 + 2);

  const evtPage = state.widgetPages.events % Math.max(1, state.events.length);
  const activeEvent = state.events[evtPage] || state.events[0];

  const tskPage = state.widgetPages.tasks % Math.max(1, Math.ceil(state.tasks.length / 2));
  const visibleTasks = state.tasks.slice(tskPage * 2, tskPage * 2 + 2);

  const rightColumnHTML = `
    <div class="space-y-4">
      <!-- WIDGET 1: WEBINARS -->
      <section class="heroes-card rounded-[24px] p-4 sm:p-5 animate-enter stagger-2">
        <div class="flex items-center justify-between mb-3.5">
          <div class="flex items-center gap-2">
            <i data-lucide="layout-grid" class="w-4 h-4 text-brand-600"></i>
            <h2 class="text-sm font-bold text-slate-900">Webinars</h2>
          </div>
          <button type="button" data-go-view="scheduled" data-tooltip="Kelola Webinars"
            class="w-7 h-7 rounded-full hover:bg-brand-50 text-slate-400 hover:text-brand-600 flex items-center justify-center transition">
            <i data-lucide="arrow-up-right" class="w-4 h-4"></i>
          </button>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          ${visibleWebinars.map((w) => `
            <div data-webinar-detail="${escapeHtml(w.id)}"
              class="rounded-2xl bg-slate-50/90 hover:bg-brand-50/60 border border-slate-100 p-3 cursor-pointer transition">
              <div class="flex items-center justify-between gap-1 mb-3">
                <img src="${w.avatar || ASSETS.david}" alt="${escapeHtml(w.host)}"
                  data-avatar-fallback
                  class="w-7 h-7 rounded-full object-cover ring-2 ring-white" />
                <span class="text-[9px] font-semibold uppercase tracking-wide text-slate-400">${escapeHtml(w.dateShort)}</span>
              </div>
              <p class="text-lg font-bold text-slate-900 tracking-tight leading-none">${escapeHtml(w.time)}</p>
              <p class="text-[11px] text-slate-500 mt-1.5 leading-snug line-clamp-2">${escapeHtml(w.title)}</p>
            </div>
          `).join('')}
        </div>
        <div class="mt-3.5 flex items-center justify-between">
          <button type="button" data-go-view="scheduled" class="text-[11px] font-semibold text-slate-500 hover:text-brand-600 transition">View All Webinars</button>
          <div class="flex items-center gap-1">
            ${[0, 1].map((idx) => `
              <button type="button" data-pager="webinars:${idx}" aria-label="Halaman webinar ${idx + 1}"
                class="h-1.5 rounded-full transition-all ${webPage === idx ? 'w-4 bg-brand-600' : 'w-1.5 bg-slate-200 hover:bg-slate-300'}"></button>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- WIDGET 2: EVENTS -->
      <section class="heroes-card rounded-[24px] p-4 sm:p-5 animate-enter stagger-3">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2">
            <i data-lucide="calendar" class="w-4 h-4 text-brand-600"></i>
            <h2 class="text-sm font-bold text-slate-900">Events</h2>
          </div>
          <span class="text-[11px] font-medium text-slate-400">Today, Nov 21</span>
        </div>
        ${activeEvent ? `
          <div data-event-detail="${escapeHtml(activeEvent.id)}"
            class="rounded-2xl bg-slate-50/90 hover:bg-brand-50/50 border border-slate-100 p-3.5 cursor-pointer transition">
            <p class="text-[11px] text-slate-400 font-medium">${escapeHtml(activeEvent.organizer)}</p>
            <div class="mt-3 flex items-end justify-between gap-2">
              <div class="min-w-0">
                <h3 class="text-xs font-bold text-slate-900 truncate">${escapeHtml(activeEvent.title)}</h3>
                <p class="text-[10px] text-slate-400 mt-0.5">${escapeHtml(activeEvent.timeRange)}</p>
              </div>
              <div class="flex items-center -space-x-2 shrink-0">
                ${(activeEvent.avatars || [ASSETS.brendan, ASSETS.adriana]).map((av) => `
                  <img src="${av}" alt="Peserta" data-avatar-fallback
                    class="w-6 h-6 rounded-full object-cover ring-2 ring-white" />
                `).join('')}
                <span class="w-6 h-6 rounded-full bg-brand-900 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">+${activeEvent.extraCount || 3}</span>
              </div>
            </div>
          </div>` : ''}
        <div class="mt-3.5 flex items-center justify-between">
          <button type="button" data-go-view="drafts" class="text-[11px] font-semibold text-slate-500 hover:text-brand-600 transition">View All Events</button>
          <div class="flex items-center gap-1">
            ${state.events.slice(0, 3).map((_, idx) => `
              <button type="button" data-pager="events:${idx}" aria-label="Event ${idx + 1}"
                class="h-1.5 rounded-full transition-all ${evtPage === idx ? 'w-4 bg-brand-600' : 'w-1.5 bg-slate-200 hover:bg-slate-300'}"></button>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- WIDGET 3: TASKS -->
      <section class="heroes-card rounded-[24px] p-4 sm:p-5 animate-enter stagger-4">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2">
            <i data-lucide="check-circle-2" class="w-4 h-4 text-brand-600"></i>
            <h2 class="text-sm font-bold text-slate-900">Tasks</h2>
          </div>
          <button type="button" id="quickAddTaskBtn" data-tooltip="Tambah Task Baru"
            class="w-7 h-7 rounded-full hover:bg-brand-50 text-slate-500 hover:text-brand-600 flex items-center justify-center transition">
            <i data-lucide="plus" class="w-4 h-4"></i>
          </button>
        </div>
        <div class="space-y-3">
          ${visibleTasks.map((t) => `
            <div class="flex items-center justify-between gap-2.5 p-2 rounded-xl hover:bg-slate-50 transition">
              <div class="flex items-center gap-2.5 min-w-0">
                <button type="button" data-toggle-task="${escapeHtml(t.id)}" aria-label="Toggle status ${escapeHtml(t.title)}"
                  class="task-switch ${t.done ? 'checked' : 'unchecked'}">
                  <span class="task-switch-knob"></span>
                </button>
                <div class="min-w-0">
                  <p class="text-xs font-semibold truncate ${t.done ? 'line-through text-slate-400' : 'text-slate-800'}">${escapeHtml(t.title)}</p>
                  <p class="text-[10px] text-slate-400">${escapeHtml(t.time)}</p>
                </div>
              </div>
              <span class="px-2.5 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${getStatusBadgeClass(t.priority)}">${escapeHtml(t.priority)}</span>
            </div>
          `).join('')}
        </div>
        <div class="mt-3.5 flex items-center justify-between">
          <button type="button" data-go-view="tasks" class="text-[11px] font-semibold text-slate-500 hover:text-brand-600 transition">View All Tasks</button>
          <div class="flex items-center gap-1">
            ${[0, 1, 2].map((idx) => `
              <button type="button" data-pager="tasks:${idx}" aria-label="Halaman task ${idx + 1}"
                class="h-1.5 rounded-full transition-all ${tskPage === idx ? 'w-4 bg-brand-600' : 'w-1.5 bg-slate-200 hover:bg-slate-300'}"></button>
            `).join('')}
          </div>
        </div>
      </section>
    </div>
  `;

  // Below-the-fold Live Analytics + Full Interactive CRUD Table
  return `
    <!-- ABOVE THE FOLD: 1:1 3-COLUMN WORKSPACE -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div class="lg:col-span-3 space-y-3.5">${feedCardsHTML}</div>
      <div class="lg:col-span-6">${centerHTML}</div>
      <div class="lg:col-span-3">${rightColumnHTML}</div>
    </div>

    <!-- BELOW THE FOLD: REAL-TIME KPI, INTERACTIVE CHARTS & FULL CRUD DATA TABLE -->
    ${buildAnalyticsAndTableSection('inbox')}
  `;
}

// =========================================================================
// SUB-PAGE VIEWS (Starred, Scheduled/Webinars, Sent, Drafts/Events, Tasks, Labels)
// =========================================================================
function buildSubPageViewHTML(viewId) {
  const headers = {
    starred: { title: 'Starred & Priority Mail', sub: 'Pesan penting yang ditandai bintang dan perlu tindak lanjut segera', cta: 'Tambah Email', ctaAction: 'create-email' },
    scheduled: { title: 'Webinars & Jadwal Sesi', sub: 'Kelola seluruh jadwal webinar, pembicara, dan proyeksi audiens Heroes', cta: 'Tambah Webinar', ctaAction: 'create-webinar' },
    sent: { title: 'Sent Mail & Engagement Analytics', sub: 'Pantau pesan terkirim, tingkat balasan, dan performa komunikasi tim', cta: 'Kirim Email Baru', ctaAction: 'create-email' },
    drafts: { title: 'Events & Drafts Hub', sub: 'Rangkaian agenda rapat kantor, jadwal tim, dan draf komunikasi', cta: 'Tambah Event', ctaAction: 'create-event' },
    tasks: { title: 'Manajemen Tasks & Sprint', sub: 'Kelola prioritas tugas harian dengan sinkronisasi real-time ke sidebar widget', cta: 'Tambah Task', ctaAction: 'create-task' },
    labels: { title: 'Labels & Kategori Workspace', sub: 'Atur label warna kustom untuk klasifikasi pesan dan filter cepat', cta: 'Tambah Label', ctaAction: 'create-label' }
  };
  const meta = headers[viewId] || headers.starred;

  return `
    <div class="heroes-card rounded-[24px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-enter">
      <div>
        <div class="flex items-center gap-2 text-xs font-medium text-brand-600 mb-1">
          <button type="button" data-go-view="inbox" class="hover:underline">Inbox</button>
          <i data-lucide="chevron-right" class="w-3.5 h-3.5 text-slate-400"></i>
          <span class="text-slate-500">${escapeHtml(meta.title)}</span>
        </div>
        <h1 class="text-xl font-bold text-slate-900 tracking-tight">${escapeHtml(meta.title)}</h1>
        <p class="text-xs sm:text-sm text-slate-500 mt-0.5">${escapeHtml(meta.sub)}</p>
      </div>
      <div class="flex items-center gap-2.5">
        <button type="button" data-go-view="inbox" class="px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition">Kembali ke Inbox</button>
        <button type="button" data-sub-cta="${meta.ctaAction}" class="btn-shimmer px-4 py-2.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-pill flex items-center gap-1.5 transition">
          <i data-lucide="plus" class="w-4 h-4"></i><span>${escapeHtml(meta.cta)}</span>
        </button>
      </div>
    </div>
    ${buildAnalyticsAndTableSection(viewId)}
  `;
}

// =========================================================================
// SHARED REAL-TIME KPI + INTERACTIVE CHART.JS + INTERACTIVE CRUD TABLE
// =========================================================================
function getDatasetForView(viewId) {
  if (viewId === 'scheduled') {
    return {
      entity: 'webinar',
      title: 'Daftar Webinars Interaktif',
      addLabel: 'Tambah Webinar',
      rows: state.webinars.map((w) => ({
        id: w.id, name: w.title, sub: w.host, avatar: w.avatar, category: w.category,
        metric: `${w.attendees} peserta`, date: w.date, status: w.status, raw: w
      })),
      filterOptions: ['all', 'Workshop', 'Marketing', 'Design', 'Engineering']
    };
  }
  if (viewId === 'drafts') {
    return {
      entity: 'event',
      title: 'Daftar Events & Jadwal Rapat',
      addLabel: 'Tambah Event',
      rows: state.events.map((e) => ({
        id: e.id, name: e.title, sub: e.organizer, avatar: (e.avatars && e.avatars[0]) || ASSETS.david, category: e.location,
        metric: e.timeRange, date: e.date, status: e.status, raw: e
      })),
      filterOptions: ['all', 'Confirmed', 'Pending']
    };
  }
  if (viewId === 'tasks') {
    return {
      entity: 'task',
      title: 'Daftar Tasks & Prioritas Tim',
      addLabel: 'Tambah Task',
      rows: state.tasks.map((t) => ({
        id: t.id, name: t.title, sub: t.assignee, avatar: ASSETS.david, category: t.category,
        metric: t.time, date: t.date, status: t.done ? 'Completed' : t.priority, raw: t
      })),
      filterOptions: ['all', 'Urgent', 'To-do', 'In Progress', 'Completed']
    };
  }
  if (viewId === 'labels') {
    return {
      entity: 'label',
      title: 'Manajemen Labels & Kategori',
      addLabel: 'Tambah Label',
      rows: state.labels.map((l) => ({
        id: l.id, name: l.name, sub: l.description, colorDot: l.color, category: 'Workspace Tag',
        metric: `${state.emails.filter((e) => e.category === l.name).length} email`, date: '2026-11-21', status: l.status, raw: l
      })),
      filterOptions: ['all', 'Active', 'Archived']
    };
  }

  // Mail-based views: inbox, starred, sent
  let list = state.emails.filter((e) => !e.spam);
  if (viewId === 'starred') list = list.filter((e) => e.starred);
  if (viewId === 'sent') list = list.filter((e) => e.folder === 'sent');

  return {
    entity: 'email',
    title: viewId === 'starred' ? 'Tabel Email Berbintang' : viewId === 'sent' ? 'Tabel Email Terkirim' : 'Manajemen Semua Pesan Workspace',
    addLabel: 'Tambah Email',
    rows: list.map((m) => ({
      id: m.id, name: m.subject, sub: m.sender, avatar: m.avatar, brandBadge: m.brandBadge,
      category: m.category, metric: m.timeRange || m.dateDisplay, date: m.date, status: m.status, raw: m
    })),
    filterOptions: ['all', 'Work', 'Offer', 'Meeting', 'Release']
  };
}

function buildAnalyticsAndTableSection(viewId) {
  const totalMails = state.emails.filter((m) => !m.spam).length;
  const unreadMails = state.emails.filter((m) => m.status === 'Unread' && !m.spam).length;
  const doneTasks = state.tasks.filter((t) => t.done).length;
  const totalAttendees = state.webinars.reduce((acc, w) => acc + Number(w.attendees || 0), 0);

  const ds = getDatasetForView(viewId);
  const ts = state.tableState;

  // Filter + Cross-filter + Search + Sort
  let filtered = ds.rows.filter((r) => {
    if (state.chartCrossFilter) {
      const cf = state.chartCrossFilter.toLowerCase();
      if (r.category.toLowerCase() !== cf && r.status.toLowerCase() !== cf) return false;
    }
    if (ts.filter !== 'all' && r.category !== ts.filter && r.status !== ts.filter) return false;
    if (ts.search.trim()) {
      const q = ts.search.trim().toLowerCase();
      if (!`${r.name} ${r.sub} ${r.category} ${r.status}`.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    const av = String(a[ts.sortBy] || '').toLowerCase();
    const bv = String(b[ts.sortBy] || '').toLowerCase();
    return ts.sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
  });

  const totalRows = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / ts.perPage));
  if (ts.page > totalPages) ts.page = totalPages;
  const startIdx = (ts.page - 1) * ts.perPage;
  const pageRows = filtered.slice(startIdx, startIdx + ts.perPage);
  const allPageSelected = pageRows.length > 0 && pageRows.every((r) => ts.selectedIds.includes(r.id));

  const sortIcon = (col) => {
    if (ts.sortBy !== col) return '<i data-lucide="chevrons-up-down" class="w-3.5 h-3.5 opacity-40"></i>';
    return ts.sortDir === 'asc'
      ? '<i data-lucide="chevron-up" class="w-3.5 h-3.5 text-brand-600"></i>'
      : '<i data-lucide="chevron-down" class="w-3.5 h-3.5 text-brand-600"></i>';
  };

  return `
    <!-- KPI SUMMARY STRIP (Real-Time Synced + Count-up) -->
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-3.5 animate-enter stagger-1">
      <div class="heroes-card rounded-[22px] p-4 flex items-center justify-between">
        <div>
          <p class="text-[11px] font-medium text-slate-400">Total Pesan Aktif</p>
          <p class="text-2xl font-bold text-slate-900 mt-1" data-countup="${totalMails}">${totalMails}</p>
          <p class="text-[11px] text-emerald-600 font-medium mt-0.5">+12% minggu ini</p>
        </div>
        <div class="w-11 h-11 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center"><i data-lucide="mail" class="w-5 h-5"></i></div>
      </div>
      <div class="heroes-card rounded-[22px] p-4 flex items-center justify-between">
        <div>
          <p class="text-[11px] font-medium text-slate-400">Belum Dibaca</p>
          <p class="text-2xl font-bold text-slate-900 mt-1" data-countup="${unreadMails}">${unreadMails}</p>
          <p class="text-[11px] text-amber-600 font-medium mt-0.5">Prioritas respons cepat</p>
        </div>
        <div class="w-11 h-11 rounded-2xl bg-accent-50 text-accent-600 flex items-center justify-center"><i data-lucide="sparkles" class="w-5 h-5"></i></div>
      </div>
      <div class="heroes-card rounded-[22px] p-4 flex items-center justify-between">
        <div>
          <p class="text-[11px] font-medium text-slate-400">Tasks Selesai</p>
          <p class="text-2xl font-bold text-slate-900 mt-1"><span data-countup="${doneTasks}">${doneTasks}</span><span class="text-sm font-medium text-slate-400"> / ${state.tasks.length}</span></p>
          <p class="text-[11px] text-emerald-600 font-medium mt-0.5">${Math.round((doneTasks / Math.max(1, state.tasks.length)) * 100)}% tercapai</p>
        </div>
        <div class="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><i data-lucide="check-circle-2" class="w-5 h-5"></i></div>
      </div>
      <div class="heroes-card rounded-[22px] p-4 flex items-center justify-between">
        <div>
          <p class="text-[11px] font-medium text-slate-400">Peserta Webinars</p>
          <p class="text-2xl font-bold text-slate-900 mt-1" data-countup="${totalAttendees}">${totalAttendees}</p>
          <p class="text-[11px] text-brand-600 font-medium mt-0.5">${state.webinars.length} sesi terjadwal</p>
        </div>
        <div class="w-11 h-11 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center"><i data-lucide="users" class="w-5 h-5"></i></div>
      </div>
    </section>

    <!-- INTERACTIVE CHART.JS ANALYTICS ROW -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-4 animate-enter stagger-2">
      <!-- Main Area/Line Chart (8 cols) -->
      <div class="lg:col-span-8 heroes-card rounded-[24px] p-5">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 class="text-sm font-bold text-slate-900">Aktivitas Komunikasi &amp; Produktivitas Heroes</h2>
            <p class="text-[11px] text-slate-400 mt-0.5">Klik legend untuk toggle seri · Klik titik grafik untuk detail</p>
          </div>
          <div class="flex items-center gap-1 bg-slate-100/90 p-1 rounded-full">
            ${[['7d', '7 Hari'], ['30d', '30 Hari'], ['1y', '1 Tahun']].map(([val, lbl]) => `
              <button type="button" data-timeframe="${val}"
                class="px-3 py-1 rounded-full text-[11px] font-semibold transition ${
                  state.chartTimeframe === val ? 'bg-white text-brand-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }">${lbl}</button>
            `).join('')}
          </div>
        </div>
        <div class="relative h-64">
          <canvas id="primaryActivityChart"></canvas>
        </div>
      </div>

      <!-- Secondary Interactive Doughnut Chart (4 cols) -->
      <div class="lg:col-span-4 heroes-card rounded-[24px] p-5 flex flex-col justify-between">
        <div class="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 class="text-sm font-bold text-slate-900">Distribusi Kategori</h2>
            <p class="text-[11px] text-slate-400 mt-0.5">Klik irisan untuk filter tabel otomatis</p>
          </div>
          ${state.chartCrossFilter ? `
            <button type="button" id="clearCrossFilterBtn" class="px-2.5 py-1 rounded-full bg-brand-50 text-brand-700 text-[10px] font-semibold hover:bg-brand-100 transition">
              Filter: ${escapeHtml(state.chartCrossFilter)} ×
            </button>` : ''}
        </div>
        <div class="relative h-56">
          <canvas id="categoryDistributionChart"></canvas>
        </div>
      </div>
    </section>

    <!-- FULL INTERACTIVE CRUD TABLE -->
    <section class="heroes-card rounded-[24px] p-5 animate-enter stagger-3">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <div>
          <h2 class="text-sm sm:text-base font-bold text-slate-900">${escapeHtml(ds.title)}</h2>
          <p class="text-[11px] text-slate-400 mt-0.5">Pencarian real-time, sortir kolom, seleksi masal, dan CRUD tersimpan otomatis</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <div class="relative">
            <i data-lucide="search" class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"></i>
            <input id="tableSearchInput" type="text" value="${escapeHtml(ts.search)}" placeholder="Cari data tabel..."
              class="h-9 pl-8 pr-3 rounded-full bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/30 w-44 sm:w-52" />
          </div>
          <select id="tableFilterSelect" class="h-9 px-3 rounded-full bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500/30">
            ${ds.filterOptions.map((opt) => `<option value="${escapeHtml(opt)}" ${ts.filter === opt ? 'selected' : ''}>${opt === 'all' ? 'Semua Filter' : escapeHtml(opt)}</option>`).join('')}
          </select>
          <button type="button" data-table-create="${ds.entity}"
            class="h-9 px-4 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-pill flex items-center gap-1.5 transition">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i><span>${escapeHtml(ds.addLabel)}</span>
          </button>
        </div>
      </div>

      <!-- Dynamic Bulk Action Bar -->
      ${ts.selectedIds.length > 0 ? `
        <div class="mb-3 px-4 py-2.5 rounded-2xl bg-brand-50 border border-brand-200 flex flex-wrap items-center justify-between gap-2 animate-enter">
          <span class="text-xs font-semibold text-brand-900">${ts.selectedIds.length} item terpilih</span>
          <div class="flex items-center gap-2">
            <button type="button" id="bulkStatusBtn" class="px-3 py-1.5 rounded-full bg-white border border-brand-200 text-brand-700 text-xs font-semibold hover:bg-brand-100 transition">Ubah Status Masal</button>
            <button type="button" id="bulkDeleteBtn" class="px-3 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition">Hapus Terpilih</button>
          </div>
        </div>` : ''}

      <!-- Horizontal Scroll Container -->
      <div class="overflow-x-auto rounded-2xl border border-slate-100">
        <table class="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr class="bg-slate-50/90 border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th class="py-3 px-4 w-10">
                <input id="selectAllCheckbox" type="checkbox" ${allPageSelected ? 'checked' : ''} class="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer" />
              </th>
              <th class="py-3 px-3 cursor-pointer hover:text-brand-700 select-none" data-sort-col="name">
                <div class="flex items-center gap-1">Judul / Entitas ${sortIcon('name')}</div>
              </th>
              <th class="py-3 px-3 cursor-pointer hover:text-brand-700 select-none" data-sort-col="category">
                <div class="flex items-center gap-1">Kategori ${sortIcon('category')}</div>
              </th>
              <th class="py-3 px-3 cursor-pointer hover:text-brand-700 select-none" data-sort-col="date">
                <div class="flex items-center gap-1">Tanggal ${sortIcon('date')}</div>
              </th>
              <th class="py-3 px-3 cursor-pointer hover:text-brand-700 select-none" data-sort-col="status">
                <div class="flex items-center gap-1">Status ${sortIcon('status')}</div>
              </th>
              <th class="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-xs">
            ${pageRows.length === 0 ? `
              <tr>
                <td colspan="6" class="py-12 text-center">
                  <div class="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-2.5">
                    <i data-lucide="search-x" class="w-5 h-5"></i>
                  </div>
                  <p class="text-sm font-semibold text-slate-800">Data tidak ditemukan</p>
                  <p class="text-xs text-slate-400 mt-0.5">Tidak ada baris yang cocok dengan pencarian atau filter aktif.</p>
                  <button type="button" id="tableEmptyResetBtn" class="mt-3 px-4 py-1.5 rounded-full bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition">Reset Filter</button>
                </td>
              </tr>
            ` : pageRows.map((row) => {
              const checked = ts.selectedIds.includes(row.id);
              const leadingVisual = row.colorDot
                ? `<span class="w-8 h-8 rounded-full shrink-0 flex items-center justify-center" style="background:${escapeHtml(row.colorDot)}20;color:${escapeHtml(row.colorDot)}"><span class="w-3 h-3 rounded-full" style="background:${escapeHtml(row.colorDot)}"></span></span>`
                : row.avatar
                  ? `<img src="${row.avatar}" alt="${escapeHtml(row.sub)}" data-avatar-fallback class="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-slate-200" />`
                  : `<div class="w-8 h-8 rounded-full bg-brand-900 text-accent-500 font-bold text-xs flex items-center justify-center shrink-0">${escapeHtml(row.brandBadge || row.name.charAt(0))}</div>`;
              return `
                <tr class="hover:bg-brand-50/35 transition ${checked ? 'bg-brand-50/50' : ''}">
                  <td class="py-3 px-4">
                    <input type="checkbox" data-row-check="${escapeHtml(row.id)}" ${checked ? 'checked' : ''} class="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer" />
                  </td>
                  <td class="py-3 px-3">
                    <div class="flex items-center gap-2.5">
                      ${leadingVisual}
                      <div class="min-w-0">
                        <p class="font-semibold text-slate-900 truncate max-w-[220px]">${escapeHtml(row.name)}</p>
                        <p class="text-[11px] text-slate-400 truncate max-w-[220px]">${escapeHtml(row.sub)}</p>
                      </div>
                    </div>
                  </td>
                  <td class="py-3 px-3">
                    <span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium">${escapeHtml(row.category)}</span>
                  </td>
                  <td class="py-3 px-3 text-slate-500 whitespace-nowrap">
                    <p class="font-medium text-slate-700">${escapeHtml(row.date)}</p>
                    <p class="text-[10px] text-slate-400">${escapeHtml(row.metric)}</p>
                  </td>
                  <td class="py-3 px-3">
                    <button type="button" data-quick-status="${ds.entity}:${escapeHtml(row.id)}" data-tooltip="Klik untuk ubah status"
                      class="px-2.5 py-1 rounded-full text-[11px] font-semibold transition hover:opacity-85 ${getStatusBadgeClass(row.status)}">
                      ${escapeHtml(row.status)}
                    </button>
                  </td>
                  <td class="py-3 px-4 text-right whitespace-nowrap">
                    <div class="inline-flex items-center gap-1">
                      <button type="button" data-row-view="${ds.entity}:${escapeHtml(row.id)}" data-tooltip="Lihat Detail"
                        class="w-7 h-7 rounded-full hover:bg-brand-50 text-slate-500 hover:text-brand-600 inline-flex items-center justify-center transition">
                        <i data-lucide="eye" class="w-3.5 h-3.5"></i>
                      </button>
                      <button type="button" data-row-edit="${ds.entity}:${escapeHtml(row.id)}" data-tooltip="Edit"
                        class="w-7 h-7 rounded-full hover:bg-amber-50 text-slate-500 hover:text-amber-600 inline-flex items-center justify-center transition">
                        <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                      </button>
                      <button type="button" data-row-delete="${ds.entity}:${escapeHtml(row.id)}" data-tooltip="Hapus"
                        class="w-7 h-7 rounded-full hover:bg-rose-50 text-slate-500 hover:text-rose-600 inline-flex items-center justify-center transition">
                        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>

      <!-- Pagination & Rows Per Page -->
      <div class="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
        <div class="flex items-center gap-3">
          <span>Menampilkan <strong class="text-slate-800">${totalRows === 0 ? 0 : startIdx + 1}–${Math.min(startIdx + ts.perPage, totalRows)}</strong> dari <strong class="text-slate-800">${totalRows}</strong> data</span>
          <select id="rowsPerPageSelect" class="rounded-lg border border-slate-200 px-2 py-1 text-xs bg-white text-slate-700 focus:outline-none">
            ${[5, 10, 20].map((n) => `<option value="${n}" ${ts.perPage === n ? 'selected' : ''}>${n} / hal</option>`).join('')}
          </select>
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" id="prevPageBtn" ${ts.page <= 1 ? 'disabled' : ''} class="px-3 py-1.5 rounded-full border border-slate-200 hover:bg-slate-50 disabled:opacity-40 font-medium transition">Previous</button>
          <span class="px-3 py-1.5 rounded-full bg-brand-50 text-brand-700 font-semibold">${ts.page} / ${totalPages}</span>
          <button type="button" id="nextPageBtn" ${ts.page >= totalPages ? 'disabled' : ''} class="px-3 py-1.5 rounded-full border border-slate-200 hover:bg-slate-50 disabled:opacity-40 font-medium transition">Next</button>
        </div>
      </div>
    </section>
  `;
}

// =========================================================================
// INTERACTIVE CHART.JS 4.4.1 WITH CROSSHAIR, GRADIENT FILL & CROSS-FILTERING
// =========================================================================
const crosshairPlugin = {
  id: 'verticalCrosshair',
  afterDatasetsDraw(chart) {
    const { ctx, tooltip, chartArea } = chart;
    if (!tooltip || !tooltip.getActiveElements().length || !chartArea) return;
    const x = tooltip.getActiveElements()[0].element.x;
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(79, 70, 229, 0.35)';
    ctx.lineWidth = 1.25;
    ctx.moveTo(x, chartArea.top);
    ctx.lineTo(x, chartArea.bottom);
    ctx.stroke();
    ctx.restore();
  }
};

function initWorkspaceCharts(viewId) {
  const lineCanvas = document.getElementById('primaryActivityChart');
  const donutCanvas = document.getElementById('categoryDistributionChart');
  if (!lineCanvas || !donutCanvas) return;

  const tf = state.chartTimeframe;
  const mailCount = state.emails.filter((e) => !e.spam).length;
  const taskDone = state.tasks.filter((t) => t.done).length;

  const seriesByTf = {
    '7d': {
      labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
      emails: [12, 19, 15, 24, 21, 14, mailCount + 16],
      tasks: [8, 12, 11, 17, 15, 9, taskDone + 11]
    },
    '30d': {
      labels: ['Minggu 1', 'Minggu 2', 'Minggu 3', 'Minggu 4'],
      emails: [64, 82, 75, mailCount * 11],
      tasks: [41, 55, 49, (taskDone + 4) * 9]
    },
    '1y': {
      labels: ['Jan', 'Mar', 'Mei', 'Jul', 'Sep', 'Nov'],
      emails: [210, 265, 290, 340, 385, 410 + mailCount * 5],
      tasks: [145, 180, 205, 238, 274, 300 + taskDone * 8]
    }
  };
  const curSeries = seriesByTf[tf] || seriesByTf['7d'];

  const ctx1 = lineCanvas.getContext('2d');
  const gradIndigo = ctx1.createLinearGradient(0, 0, 0, 250);
  gradIndigo.addColorStop(0, 'rgba(79, 70, 229, 0.28)');
  gradIndigo.addColorStop(1, 'rgba(79, 70, 229, 0.0)');

  const gradAmber = ctx1.createLinearGradient(0, 0, 0, 250);
  gradAmber.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
  gradAmber.addColorStop(1, 'rgba(245, 158, 11, 0.0)');

  chartInstances.primary = new Chart(ctx1, {
    type: viewId === 'sent' ? 'bar' : 'line',
    data: {
      labels: curSeries.labels,
      datasets: [
        {
          label: 'Volume Pesan',
          data: curSeries.emails,
          borderColor: '#4F46E5',
          backgroundColor: viewId === 'sent' ? '#4F46E5' : gradIndigo,
          borderWidth: 2.5,
          borderRadius: viewId === 'sent' ? 8 : 0,
          fill: viewId !== 'sent',
          tension: 0.42,
          pointRadius: 3.5,
          pointHoverRadius: 6,
          pointBackgroundColor: '#FFFFFF',
          pointBorderColor: '#4F46E5',
          pointBorderWidth: 2
        },
        {
          label: 'Aksi & Tasks Selesai',
          data: curSeries.tasks,
          borderColor: '#F59E0B',
          backgroundColor: viewId === 'sent' ? '#F59E0B' : gradAmber,
          borderWidth: 2.2,
          borderRadius: viewId === 'sent' ? 8 : 0,
          fill: viewId !== 'sent',
          tension: 0.42,
          pointRadius: 3,
          pointHoverRadius: 6,
          pointBackgroundColor: '#FFFFFF',
          pointBorderColor: '#F59E0B',
          pointBorderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      onClick: (_, elements) => {
        if (elements && elements.length > 0) {
          const idx = elements[0].index;
          const lbl = curSeries.labels[idx];
          showToast(`Periode ${lbl}: ${curSeries.emails[idx]} pesan & ${curSeries.tasks[idx]} aksi selesai`, 'info');
        }
      },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: { usePointStyle: true, boxWidth: 8, font: { family: 'Inter', size: 11, weight: '600' }, color: '#475569' }
        },
        tooltip: {
          backgroundColor: '#1E1B4B',
          titleColor: '#FFFFFF',
          bodyColor: '#E0E7FF',
          padding: 12,
          cornerRadius: 12,
          displayColors: true
        }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#94A3B8', font: { size: 11 } } },
        y: { beginAtZero: true, grid: { color: 'rgba(148,163,184,0.14)', borderDash: [4, 4] }, ticks: { color: '#94A3B8', font: { size: 11 } } }
      }
    },
    plugins: [crosshairPlugin]
  });

  // Category Doughnut Chart (Live synced with current dataset!)
  const ds = getDatasetForView(viewId);
  const counts = {};
  ds.rows.forEach((r) => {
    counts[r.category] = (counts[r.category] || 0) + 1;
  });
  const dLabels = Object.keys(counts).length ? Object.keys(counts) : ['Work', 'Offer', 'Meeting', 'Release'];
  const dData = Object.keys(counts).length ? Object.values(counts) : [1, 1, 1, 1];
  const dColors = ['#4F46E5', '#F59E0B', '#10B981', '#7C3AED', '#EC4899'];

  chartInstances.donut = new Chart(donutCanvas.getContext('2d'), {
    type: 'doughnut',
    data: {
      labels: dLabels,
      datasets: [{
        data: dData,
        backgroundColor: dLabels.map((_, i) => dColors[i % dColors.length]),
        borderWidth: 3,
        borderColor: '#FFFFFF',
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '66%',
      onClick: (_, elements) => {
        if (elements && elements.length > 0) {
          const cat = dLabels[elements[0].index];
          state.chartCrossFilter = state.chartCrossFilter === cat ? null : cat;
          state.tableState.page = 1;
          saveState();
          renderCurrentView();
          showToast(state.chartCrossFilter ? `Tabel difilter ke kategori "${cat}"` : 'Cross-filter grafik dinonaktifkan', 'info');
        }
      },
      plugins: {
        legend: {
          position: 'bottom',
          labels: { usePointStyle: true, padding: 14, font: { family: 'Inter', size: 11, weight: '500' }, color: '#475569' }
        },
        tooltip: {
          backgroundColor: '#1E1B4B',
          padding: 10,
          cornerRadius: 10,
          callbacks: {
            label: (ctx) => {
              const total = ctx.dataset.data.reduce((a, b) => a + b, 0) || 1;
              const pct = Math.round((ctx.raw / total) * 100);
              return ` ${ctx.label}: ${ctx.raw} (${pct}%)`;
            }
          }
        }
      }
    }
  });
}

// =========================================================================
// EVENT BINDINGS FOR INBOX & SUB-PAGES
// =========================================================================
function bindInboxEvents() {
  // Select email card
  document.querySelectorAll('[data-select-email]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      const id = el.getAttribute('data-select-email');
      const mail = state.emails.find((m) => m.id === id);
      if (mail) {
        state.selectedEmailId = id;
        if (mail.status === 'Unread') mail.status = 'Read';
        saveState();
        renderCurrentView();
      }
    });
  });

  // Open detail drawer from card arrow
  document.querySelectorAll('[data-open-detail]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openDetailDrawer('email', btn.getAttribute('data-open-detail'));
    });
  });

  // Route modal button
  document.querySelectorAll('[data-route-modal]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openOfficeRouteModal();
    });
  });

  // Empty feed reset
  const emptyFeedReset = document.getElementById('emptyFeedResetBtn');
  if (emptyFeedReset) {
    emptyFeedReset.addEventListener('click', () => {
      state.searchQuery = '';
      state.globalCategory = 'all';
      state.globalStatus = 'all';
      const inp = document.getElementById('globalSearchInput');
      if (inp) inp.value = '';
      saveState();
      renderCurrentView();
    });
  }

  // Center pane actions
  const selected = state.emails.find((e) => e.id === state.selectedEmailId);
  const markSpamBtn = document.getElementById('markSpamBtn');
  if (markSpamBtn && selected) {
    markSpamBtn.addEventListener('click', () => {
      selected.spam = true;
      saveState();
      renderCurrentView();
      showToast(`"${selected.subject}" dipindahkan ke Spam`, 'warning');
    });
  }

  const focusReplyBtn = document.getElementById('focusReplyBtn');
  if (focusReplyBtn) {
    focusReplyBtn.addEventListener('click', () => {
      const ta = document.getElementById('quickReplyInput');
      if (ta) { ta.focus(); ta.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    });
  }

  const archiveBtn = document.getElementById('archiveMailBtn');
  if (archiveBtn && selected) {
    archiveBtn.addEventListener('click', () => {
      selected.folder = 'sent';
      saveState();
      renderCurrentView();
      showToast('Email diarsipkan ke folder Sent & Analitik', 'info');
    });
  }

  const starBtn = document.getElementById('starMailBtn');
  if (starBtn && selected) {
    starBtn.addEventListener('click', () => {
      selected.starred = !selected.starred;
      saveState();
      renderCurrentView();
      showToast(selected.starred ? 'Ditambahkan ke Starred' : 'Dihapus dari Starred', 'success');
    });
  }

  const editCurrentBtn = document.getElementById('editCurrentMailBtn');
  if (editCurrentBtn && selected) {
    editCurrentBtn.addEventListener('click', () => openCrudModal('email', selected.id));
  }

  const unreadBtn = document.getElementById('toggleUnreadMailBtn');
  if (unreadBtn && selected) {
    unreadBtn.addEventListener('click', () => {
      selected.status = selected.status === 'Unread' ? 'Read' : 'Unread';
      saveState();
      renderCurrentView();
      showToast(`Status diubah menjadi ${selected.status}`, 'info');
    });
  }

  const delCurrentBtn = document.getElementById('deleteCurrentMailBtn');
  if (delCurrentBtn && selected) {
    delCurrentBtn.addEventListener('click', () => openDeleteConfirmModal('email', [selected.id], selected.subject));
  }

  // Attachment preview modal
  document.querySelectorAll('[data-preview-att]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-preview-att'));
      if (selected && selected.attachments && selected.attachments[idx]) {
        const att = selected.attachments[idx];
        openModal('Pratinjau Lampiran', `
          <div class="rounded-2xl bg-brand-900 text-white p-6 text-center space-y-3">
            <div class="w-14 h-14 rounded-2xl bg-white/10 mx-auto flex items-center justify-center text-accent-500">
              <i data-lucide="${att.type === 'pdf' ? 'file-text' : 'clapperboard'}" class="w-7 h-7"></i>
            </div>
            <h3 class="text-base font-bold">${escapeHtml(att.name)}</h3>
            <p class="text-xs text-brand-200">Ukuran: ${escapeHtml(att.size)} · Format: ${escapeHtml(att.type.toUpperCase())}</p>
            <div class="pt-2 flex justify-center gap-2">
              <button type="button" id="simDownloadAttBtn" class="px-4 py-2 rounded-full bg-brand-600 hover:bg-brand-500 text-xs font-semibold transition">Unduh File</button>
              <button type="button" data-close-modal class="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold transition">Tutup</button>
            </div>
          </div>
        `);
        const dl = document.getElementById('simDownloadAttBtn');
        if (dl) dl.addEventListener('click', () => { closeModal(); showToast(`Mengunduh ${att.name} (${att.size})...`, 'success'); });
      }
    });
  });

  // Quick Reply Form
  const replyForm = document.getElementById('quickReplyForm');
  if (replyForm && selected) {
    replyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('quickReplyInput');
      const txt = inp ? inp.value.trim() : '';
      if (!txt) {
        showToast('Tulis pesan balasan terlebih dahulu', 'warning');
        return;
      }
      selected.replies = selected.replies || [];
      selected.replies.push({ author: 'David Kovington', time: 'Baru saja', text: txt });
      selected.status = 'Replied';
      saveState();
      renderCurrentView();
      showToast(`Balasan terkirim ke ${selected.sender}`, 'success');
    });
  }

  const quickAttach = document.getElementById('quickAttachBtn');
  if (quickAttach && selected) {
    quickAttach.addEventListener('click', () => {
      selected.attachments = selected.attachments || [];
      selected.attachments.push({ name: `Heroes_Brief_${selected.attachments.length + 1}.pdf`, size: '2.4 mb', type: 'pdf' });
      saveState();
      renderCurrentView();
      showToast('Lampiran baru ditambahkan ke thread', 'success');
    });
  }

  const quickTemplate = document.getElementById('quickTemplateBtn');
  if (quickTemplate) {
    quickTemplate.addEventListener('click', () => {
      const inp = document.getElementById('quickReplyInput');
      if (inp) {
        inp.value = 'Terima kasih atas pembaruannya! Semua materi terlihat solid dan siap dilanjutkan hari ini.';
        inp.focus();
      }
    });
  }

  const voiceBtn = document.getElementById('voiceDictateBtn');
  if (voiceBtn) {
    voiceBtn.addEventListener('click', () => {
      const inp = document.getElementById('quickReplyInput');
      if (inp) {
        inp.value = 'Hai tim, tolong jadwalkan sesi sinkronisasi singkat besok pukul 10 pagi.';
        inp.focus();
        showToast('Dikte suara berhasil disalin ke kotak balasan', 'info');
      }
    });
  }

  // Right Widgets interactions
  document.querySelectorAll('[data-pager]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [key, idx] = btn.getAttribute('data-pager').split(':');
      state.widgetPages[key] = Number(idx);
      saveState();
      renderCurrentView();
    });
  });

  document.querySelectorAll('[data-toggle-task]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-toggle-task');
      const t = state.tasks.find((item) => item.id === id);
      if (t) {
        t.done = !t.done;
        saveState();
        renderCurrentView();
        showToast(t.done ? `Task "${t.title}" selesai!` : `Task "${t.title}" dibuka kembali`, 'success');
      }
    });
  });

  const addTaskBtn = document.getElementById('quickAddTaskBtn');
  if (addTaskBtn) addTaskBtn.addEventListener('click', () => openCrudModal('task', null));

  document.querySelectorAll('[data-webinar-detail]').forEach((card) => {
    card.addEventListener('click', () => openDetailDrawer('webinar', card.getAttribute('data-webinar-detail')));
  });
  document.querySelectorAll('[data-event-detail]').forEach((card) => {
    card.addEventListener('click', () => openDetailDrawer('event', card.getAttribute('data-event-detail')));
  });

  bindSharedAnalyticsAndTableEvents('inbox');
}

function bindSubPageEvents(viewId) {
  document.querySelectorAll('[data-sub-cta]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const act = btn.getAttribute('data-sub-cta');
      const entity = act.replace('create-', '');
      openCrudModal(entity, null);
    });
  });
  bindSharedAnalyticsAndTableEvents(viewId);
}

function bindSharedAnalyticsAndTableEvents(viewId) {
  document.querySelectorAll('[data-go-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeNav = btn.getAttribute('data-go-view');
      state.tableState.page = 1;
      state.tableState.selectedIds = [];
      state.chartCrossFilter = null;
      saveState();
      renderCurrentView();
    });
  });

  // Chart timeframe switcher
  document.querySelectorAll('[data-timeframe]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.chartTimeframe = btn.getAttribute('data-timeframe');
      saveState();
      renderCurrentView();
    });
  });

  const clearCf = document.getElementById('clearCrossFilterBtn');
  if (clearCf) {
    clearCf.addEventListener('click', () => {
      state.chartCrossFilter = null;
      saveState();
      renderCurrentView();
    });
  }

  // Table search
  const tSearch = document.getElementById('tableSearchInput');
  if (tSearch) {
    tSearch.addEventListener('input', (e) => {
      state.tableState.search = e.target.value;
      state.tableState.page = 1;
      renderCurrentView();
      const newInp = document.getElementById('tableSearchInput');
      if (newInp) { newInp.focus(); newInp.setSelectionRange(newInp.value.length, newInp.value.length); }
    });
  }

  // Table filter
  const tFilter = document.getElementById('tableFilterSelect');
  if (tFilter) {
    tFilter.addEventListener('change', (e) => {
      state.tableState.filter = e.target.value;
      state.tableState.page = 1;
      saveState();
      renderCurrentView();
    });
  }

  // Table create CTA
  document.querySelectorAll('[data-table-create]').forEach((btn) => {
    btn.addEventListener('click', () => openCrudModal(btn.getAttribute('data-table-create'), null));
  });

  // Table empty reset
  const tEmptyReset = document.getElementById('tableEmptyResetBtn');
  if (tEmptyReset) {
    tEmptyReset.addEventListener('click', () => {
      state.tableState.search = '';
      state.tableState.filter = 'all';
      state.chartCrossFilter = null;
      state.tableState.page = 1;
      saveState();
      renderCurrentView();
    });
  }

  // Column sorting
  document.querySelectorAll('[data-sort-col]').forEach((th) => {
    th.addEventListener('click', () => {
      const col = th.getAttribute('data-sort-col');
      if (state.tableState.sortBy === col) {
        state.tableState.sortDir = state.tableState.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.tableState.sortBy = col;
        state.tableState.sortDir = 'asc';
      }
      saveState();
      renderCurrentView();
    });
  });

  // Row checkboxes & Select All
  const selectAll = document.getElementById('selectAllCheckbox');
  if (selectAll) {
    selectAll.addEventListener('change', (e) => {
      const checkboxes = Array.from(document.querySelectorAll('[data-row-check]'));
      const pageIds = checkboxes.map((c) => c.getAttribute('data-row-check'));
      if (e.target.checked) {
        state.tableState.selectedIds = Array.from(new Set([...state.tableState.selectedIds, ...pageIds]));
      } else {
        state.tableState.selectedIds = state.tableState.selectedIds.filter((id) => !pageIds.includes(id));
      }
      renderCurrentView();
    });
  }

  document.querySelectorAll('[data-row-check]').forEach((cb) => {
    cb.addEventListener('change', (e) => {
      const id = cb.getAttribute('data-row-check');
      if (e.target.checked) {
        if (!state.tableState.selectedIds.includes(id)) state.tableState.selectedIds.push(id);
      } else {
        state.tableState.selectedIds = state.tableState.selectedIds.filter((x) => x !== id);
      }
      renderCurrentView();
    });
  });

  // Bulk Actions
  const ds = getDatasetForView(viewId);
  const bulkDel = document.getElementById('bulkDeleteBtn');
  if (bulkDel) {
    bulkDel.addEventListener('click', () => {
      openDeleteConfirmModal(ds.entity, [...state.tableState.selectedIds], `${state.tableState.selectedIds.length} item terpilih`);
    });
  }
  const bulkStatus = document.getElementById('bulkStatusBtn');
  if (bulkStatus) {
    bulkStatus.addEventListener('click', () => {
      state.tableState.selectedIds.forEach((id) => cycleEntityStatus(ds.entity, id));
      state.tableState.selectedIds = [];
      saveState();
      renderCurrentView();
      showToast('Status masal berhasil diperbarui', 'success');
    });
  }

  // Quick status badge click
  document.querySelectorAll('[data-quick-status]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [entity, id] = btn.getAttribute('data-quick-status').split(':');
      cycleEntityStatus(entity, id);
      saveState();
      renderCurrentView();
      showToast('Status item diperbarui', 'info');
    });
  });

  // View / Edit / Delete row buttons
  document.querySelectorAll('[data-row-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [entity, id] = btn.getAttribute('data-row-view').split(':');
      openDetailDrawer(entity, id);
    });
  });
  document.querySelectorAll('[data-row-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [entity, id] = btn.getAttribute('data-row-edit').split(':');
      openCrudModal(entity, id);
    });
  });
  document.querySelectorAll('[data-row-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [entity, id] = btn.getAttribute('data-row-delete').split(':');
      openDeleteConfirmModal(entity, [id], 'item ini');
    });
  });

  // Pagination & rows per page
  const perPage = document.getElementById('rowsPerPageSelect');
  if (perPage) {
    perPage.addEventListener('change', (e) => {
      state.tableState.perPage = Number(e.target.value);
      state.tableState.page = 1;
      saveState();
      renderCurrentView();
    });
  }
  const prevBtn = document.getElementById('prevPageBtn');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (state.tableState.page > 1) { state.tableState.page--; renderCurrentView(); }
    });
  }
  const nextBtn = document.getElementById('nextPageBtn');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      state.tableState.page++;
      renderCurrentView();
    });
  }
}

function cycleEntityStatus(entity, id) {
  if (entity === 'email') {
    const m = state.emails.find((x) => x.id === id);
    if (!m) return;
    const seq = ['Unread', 'Read', 'Replied', 'Urgent'];
    m.status = seq[(seq.indexOf(m.status) + 1) % seq.length];
  } else if (entity === 'task') {
    const t = state.tasks.find((x) => x.id === id);
    if (!t) return;
    t.done = !t.done;
  } else if (entity === 'webinar') {
    const w = state.webinars.find((x) => x.id === id);
    if (!w) return;
    const seq = ['Live Soon', 'Scheduled', 'Completed'];
    w.status = seq[(seq.indexOf(w.status) + 1) % seq.length];
  } else if (entity === 'event') {
    const ev = state.events.find((x) => x.id === id);
    if (!ev) return;
    ev.status = ev.status === 'Confirmed' ? 'Pending' : 'Confirmed';
  } else if (entity === 'label') {
    const l = state.labels.find((x) => x.id === id);
    if (!l) return;
    l.status = l.status === 'Active' ? 'Archived' : 'Active';
  }
}

// =========================================================================
// MODALS, CRUD FORMS & SLIDE-OVER DETAIL DRAWER
// =========================================================================
function openModal(title, html) {
  const overlay = document.getElementById('modalOverlay');
  const titleEl = document.getElementById('modalTitle');
  const bodyEl = document.getElementById('modalBody');
  if (!overlay || !titleEl || !bodyEl) return;
  titleEl.textContent = title;
  bodyEl.innerHTML = html;
  overlay.classList.remove('hidden');
  createIcons({ icons });
}

function closeModal() {
  const overlay = document.getElementById('modalOverlay');
  if (overlay) overlay.classList.add('hidden');
}

function openDetailDrawer(entity, id) {
  const overlay = document.getElementById('detailDrawerOverlay');
  const titleEl = document.getElementById('detailDrawerTitle');
  const bodyEl = document.getElementById('detailDrawerBody');
  if (!overlay || !titleEl || !bodyEl) return;

  let content = '';
  if (entity === 'email') {
    const m = state.emails.find((x) => x.id === id);
    if (!m) return;
    titleEl.textContent = 'Detail Pesan';
    content = `
      <div class="flex items-center gap-3 pb-4 border-b border-slate-100">
        <img src="${m.avatar || ASSETS.alana}" alt="${escapeHtml(m.sender)}" data-avatar-fallback class="w-12 h-12 rounded-full object-cover" />
        <div>
          <h3 class="text-sm font-bold text-slate-900">${escapeHtml(m.sender)}</h3>
          <p class="text-xs text-slate-500">${escapeHtml(m.email)}</p>
        </div>
      </div>
      <div>
        <span class="px-2.5 py-1 rounded-full text-[11px] font-semibold ${getStatusBadgeClass(m.status)}">${escapeHtml(m.status)}</span>
        <span class="ml-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium">${escapeHtml(m.category)}</span>
        <h4 class="mt-3 text-base font-bold text-slate-900">${escapeHtml(m.subject)}</h4>
        <p class="text-xs text-slate-400 mt-0.5">${escapeHtml(m.dateDisplay)}</p>
      </div>
      <div class="space-y-2.5 text-xs leading-relaxed text-slate-700 bg-slate-50 rounded-2xl p-4">
        ${m.body.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
      </div>
      <div class="flex gap-2 pt-2">
        <button type="button" id="drawerEditBtn" class="flex-1 py-2.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition">Edit Pesan</button>
        <button type="button" id="drawerOpenReaderBtn" class="flex-1 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition">Buka di Inbox</button>
      </div>
    `;
  } else if (entity === 'webinar') {
    const w = state.webinars.find((x) => x.id === id);
    if (!w) return;
    titleEl.textContent = 'Detail Webinar';
    content = `
      <div class="flex items-center gap-3 pb-4 border-b border-slate-100">
        <img src="${w.avatar || ASSETS.david}" alt="${escapeHtml(w.host)}" data-avatar-fallback class="w-12 h-12 rounded-full object-cover" />
        <div>
          <h3 class="text-sm font-bold text-slate-900">${escapeHtml(w.title)}</h3>
          <p class="text-xs text-slate-500">Host: ${escapeHtml(w.host)}</p>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-3 text-xs">
        <div class="p-3 rounded-xl bg-slate-50"><p class="text-slate-400">Waktu</p><p class="font-bold text-slate-900 mt-0.5">${escapeHtml(w.time)} · ${escapeHtml(w.dateShort)}</p></div>
        <div class="p-3 rounded-xl bg-slate-50"><p class="text-slate-400">Peserta Terdaftar</p><p class="font-bold text-brand-700 mt-0.5">${w.attendees} orang</p></div>
      </div>
      <button type="button" id="drawerEditBtn" class="w-full py-2.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition">Edit Webinar</button>
    `;
  } else if (entity === 'event') {
    const ev = state.events.find((x) => x.id === id);
    if (!ev) return;
    titleEl.textContent = 'Detail Event';
    content = `
      <h3 class="text-base font-bold text-slate-900">${escapeHtml(ev.title)}</h3>
      <p class="text-xs text-slate-500">Penyelenggara: ${escapeHtml(ev.organizer)}</p>
      <div class="space-y-2 text-xs bg-slate-50 rounded-2xl p-4">
        <p><strong>Jadwal:</strong> ${escapeHtml(ev.date)} (${escapeHtml(ev.timeRange)})</p>
        <p><strong>Lokasi:</strong> ${escapeHtml(ev.location)}</p>
        <p><strong>Status:</strong> ${escapeHtml(ev.status)}</p>
      </div>
      <button type="button" id="drawerEditBtn" class="w-full py-2.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition">Edit Event</button>
    `;
  } else if (entity === 'task') {
    const t = state.tasks.find((x) => x.id === id);
    if (!t) return;
    titleEl.textContent = 'Detail Task';
    content = `
      <h3 class="text-base font-bold text-slate-900">${escapeHtml(t.title)}</h3>
      <div class="space-y-2 text-xs bg-slate-50 rounded-2xl p-4">
        <p><strong>Assignee:</strong> ${escapeHtml(t.assignee)}</p>
        <p><strong>Kategori:</strong> ${escapeHtml(t.category)}</p>
        <p><strong>Tenggat:</strong> ${escapeHtml(t.date)} · ${escapeHtml(t.time)}</p>
        <p><strong>Prioritas:</strong> ${escapeHtml(t.priority)}</p>
        <p><strong>Status:</strong> ${t.done ? 'Selesai' : 'Aktif'}</p>
      </div>
      <button type="button" id="drawerEditBtn" class="w-full py-2.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition">Edit Task</button>
    `;
  } else if (entity === 'label') {
    const l = state.labels.find((x) => x.id === id);
    if (!l) return;
    titleEl.textContent = 'Detail Label';
    content = `
      <div class="flex items-center gap-2.5">
        <span class="w-5 h-5 rounded-full" style="background:${escapeHtml(l.color)}"></span>
        <h3 class="text-base font-bold text-slate-900">${escapeHtml(l.name)}</h3>
      </div>
      <p class="text-xs text-slate-600 bg-slate-50 p-4 rounded-2xl">${escapeHtml(l.description)}</p>
      <button type="button" id="drawerEditBtn" class="w-full py-2.5 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition">Edit Label</button>
    `;
  }

  bodyEl.innerHTML = content;
  overlay.classList.remove('hidden');
  createIcons({ icons });

  const editBtn = document.getElementById('drawerEditBtn');
  if (editBtn) editBtn.addEventListener('click', () => { closeDetailDrawer(); openCrudModal(entity, id); });
  const openReader = document.getElementById('drawerOpenReaderBtn');
  if (openReader) openReader.addEventListener('click', () => {
    closeDetailDrawer();
    state.activeNav = 'inbox';
    state.selectedEmailId = id;
    saveState();
    renderCurrentView();
  });
}

function closeDetailDrawer() {
  const overlay = document.getElementById('detailDrawerOverlay');
  if (overlay) overlay.classList.add('hidden');
}

function openCrudModal(entity, editId) {
  const isEdit = Boolean(editId);

  if (entity === 'email') {
    const existing = isEdit ? state.emails.find((e) => e.id === editId) : null;
    openModal(isEdit ? 'Edit Pesan Email' : 'Buat Email Baru (+ New email)', `
      <form id="crudForm" class="space-y-3.5" novalidate>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Pengirim / Penerima *</label>
            <input name="sender" type="text" value="${escapeHtml(existing ? existing.sender : '')}" placeholder="Nama lengkap"
              class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/30" />
            <p data-err="sender" class="hidden text-[11px] text-rose-600 mt-1">Nama wajib diisi.</p>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Alamat Email *</label>
            <input name="email" type="email" value="${escapeHtml(existing ? existing.email : '')}" placeholder="nama@heroes.studio"
              class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/30" />
            <p data-err="email" class="hidden text-[11px] text-rose-600 mt-1">Format email valid wajib diisi.</p>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Subjek Email *</label>
          <input name="subject" type="text" value="${escapeHtml(existing ? existing.subject : '')}" placeholder="Contoh: Review Desain Q1 Heroes"
            class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/30" />
          <p data-err="subject" class="hidden text-[11px] text-rose-600 mt-1">Subjek wajib diisi.</p>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
            <select name="category" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              ${['Work', 'Offer', 'Meeting', 'Release'].map((c) => `<option value="${c}" ${existing && existing.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Status</label>
            <select name="status" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              ${['Unread', 'Read', 'Replied', 'Urgent'].map((s) => `<option value="${s}" ${existing && existing.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Isi Pesan *</label>
          <textarea name="body" rows="3" placeholder="Tulis pesan lengkap di sini..."
            class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/30">${escapeHtml(existing ? existing.body.join('\n\n') : '')}</textarea>
          <p data-err="body" class="hidden text-[11px] text-rose-600 mt-1">Isi pesan wajib diisi.</p>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" data-close-modal class="px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">Batal</button>
          <button type="submit" class="px-5 py-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-pill">${isEdit ? 'Simpan Perubahan' : 'Kirim & Simpan'}</button>
        </div>
      </form>
    `);

    document.getElementById('crudForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const sender = String(fd.get('sender') || '').trim();
      const email = String(fd.get('email') || '').trim();
      const subject = String(fd.get('subject') || '').trim();
      const bodyRaw = String(fd.get('body') || '').trim();

      let valid = true;
      const toggleErr = (field, show) => {
        const el = e.target.querySelector(`[data-err="${field}"]`);
        if (el) el.classList.toggle('hidden', !show);
        if (show) valid = false;
      };
      toggleErr('sender', !sender);
      toggleErr('email', !email || !email.includes('@'));
      toggleErr('subject', !subject);
      toggleErr('body', !bodyRaw);
      if (!valid) return;

      const paragraphs = bodyRaw.split(/\n+/).filter(Boolean);
      if (isEdit && existing) {
        existing.sender = sender;
        existing.email = email;
        existing.subject = subject;
        existing.category = String(fd.get('category'));
        existing.status = String(fd.get('status'));
        existing.body = paragraphs;
        existing.preview = paragraphs[0] || subject;
        showToast('Email berhasil diperbarui', 'success');
      } else {
        const newId = 'mail-' + Date.now();
        state.emails.unshift({
          id: newId,
          sender,
          role: 'Heroes Workspace Member',
          email,
          avatar: ASSETS.alana,
          subject,
          timeRange: 'Baru saja',
          date: '2026-11-21',
          dateDisplay: '21 November, 2026',
          preview: paragraphs[0] || subject,
          body: paragraphs,
          category: String(fd.get('category')),
          status: String(fd.get('status')),
          folder: state.activeNav === 'sent' ? 'sent' : 'inbox',
          starred: state.activeNav === 'starred',
          spam: false,
          attachments: [],
          replies: []
        });
        state.selectedEmailId = newId;
        showToast('Email baru berhasil dibuat & tersimpan', 'success');
      }
      saveState();
      closeModal();
      renderCurrentView();
    });
  } else if (entity === 'task') {
    const existing = isEdit ? state.tasks.find((t) => t.id === editId) : null;
    openModal(isEdit ? 'Edit Task' : 'Tambah Task Baru', `
      <form id="crudForm" class="space-y-3.5" novalidate>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Judul Task *</label>
          <input name="title" type="text" value="${escapeHtml(existing ? existing.title : '')}" placeholder="Contoh: Audit UI Komponen"
            class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/30" />
          <p data-err="title" class="hidden text-[11px] text-rose-600 mt-1">Judul task wajib diisi.</p>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Assignee *</label>
            <input name="assignee" type="text" value="${escapeHtml(existing ? existing.assignee : 'David Kovington')}"
              class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Waktu</label>
            <input name="time" type="text" value="${escapeHtml(existing ? existing.time : '15:00 PM')}"
              class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Prioritas</label>
            <select name="priority" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              ${['Urgent', 'To-do', 'In Progress'].map((p) => `<option value="${p}" ${existing && existing.priority === p ? 'selected' : ''}>${p}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
            <select name="category" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              ${['Design', 'Frontend', 'Engineering', 'Marketing', 'Operations'].map((c) => `<option value="${c}" ${existing && existing.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" data-close-modal class="px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">Batal</button>
          <button type="submit" class="px-5 py-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-pill">Simpan Task</button>
        </div>
      </form>
    `);
    document.getElementById('crudForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const title = String(fd.get('title') || '').trim();
      if (!title) { e.target.querySelector('[data-err="title"]').classList.remove('hidden'); return; }
      if (isEdit && existing) {
        existing.title = title;
        existing.assignee = String(fd.get('assignee') || 'David Kovington');
        existing.time = String(fd.get('time') || '15:00 PM');
        existing.priority = String(fd.get('priority'));
        existing.category = String(fd.get('category'));
        showToast('Task berhasil diperbarui', 'success');
      } else {
        state.tasks.unshift({
          id: 'tsk-' + Date.now(), title,
          assignee: String(fd.get('assignee') || 'David Kovington'),
          time: String(fd.get('time') || '15:00 PM'),
          date: '2026-11-21',
          priority: String(fd.get('priority')),
          category: String(fd.get('category')),
          done: false
        });
        showToast('Task baru ditambahkan', 'success');
      }
      saveState(); closeModal(); renderCurrentView();
    });
  } else if (entity === 'webinar') {
    const existing = isEdit ? state.webinars.find((w) => w.id === editId) : null;
    openModal(isEdit ? 'Edit Webinar' : 'Tambah Webinar Baru', `
      <form id="crudForm" class="space-y-3.5" novalidate>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Judul Webinar *</label>
          <input name="title" type="text" value="${escapeHtml(existing ? existing.title : '')}" placeholder="Contoh: Product Strategy 2027"
            class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs" />
          <p data-err="title" class="hidden text-[11px] text-rose-600 mt-1">Judul webinar wajib diisi.</p>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Pembicara</label>
            <input name="host" type="text" value="${escapeHtml(existing ? existing.host : 'David Kovington')}" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Jam (HH:MM)</label>
            <input name="time" type="text" value="${escapeHtml(existing ? existing.time : '14:00')}" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
            <select name="category" class="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs">
              ${['Workshop', 'Marketing', 'Design', 'Engineering'].map((c) => `<option value="${c}" ${existing && existing.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Estimasi Peserta</label>
            <input name="attendees" type="number" min="1" value="${existing ? existing.attendees : 120}" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" data-close-modal class="px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">Batal</button>
          <button type="submit" class="px-5 py-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-pill">Simpan Webinar</button>
        </div>
      </form>
    `);
    document.getElementById('crudForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const title = String(fd.get('title') || '').trim();
      if (!title) { e.target.querySelector('[data-err="title"]').classList.remove('hidden'); return; }
      if (isEdit && existing) {
        existing.title = title;
        existing.host = String(fd.get('host') || 'David Kovington');
        existing.time = String(fd.get('time') || '14:00');
        existing.category = String(fd.get('category'));
        existing.attendees = Number(fd.get('attendees')) || 100;
        showToast('Webinar diperbarui', 'success');
      } else {
        state.webinars.unshift({
          id: 'web-' + Date.now(), title,
          host: String(fd.get('host') || 'David Kovington'),
          time: String(fd.get('time') || '14:00'),
          dateShort: '24 NOV', date: '2026-11-24',
          avatar: ASSETS.david,
          category: String(fd.get('category')),
          attendees: Number(fd.get('attendees')) || 100,
          status: 'Scheduled'
        });
        showToast('Webinar baru ditambahkan', 'success');
      }
      saveState(); closeModal(); renderCurrentView();
    });
  } else if (entity === 'event') {
    const existing = isEdit ? state.events.find((ev) => ev.id === editId) : null;
    openModal(isEdit ? 'Edit Event' : 'Tambah Event Baru', `
      <form id="crudForm" class="space-y-3.5" novalidate>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Event *</label>
          <input name="title" type="text" value="${escapeHtml(existing ? existing.title : '')}" placeholder="Contoh: Quarterly Design Review"
            class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs" />
          <p data-err="title" class="hidden text-[11px] text-rose-600 mt-1">Nama event wajib diisi.</p>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Penyelenggara</label>
            <input name="organizer" type="text" value="${escapeHtml(existing ? existing.organizer : 'David Kovington')}" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Lokasi</label>
            <input name="location" type="text" value="${escapeHtml(existing ? existing.location : 'Heroes HQ Room B')}" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Rentang Waktu</label>
          <input name="timeRange" type="text" value="${escapeHtml(existing ? existing.timeRange : '10:00 AM - 11:00 AM')}" class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" data-close-modal class="px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">Batal</button>
          <button type="submit" class="px-5 py-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-pill">Simpan Event</button>
        </div>
      </form>
    `);
    document.getElementById('crudForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const title = String(fd.get('title') || '').trim();
      if (!title) { e.target.querySelector('[data-err="title"]').classList.remove('hidden'); return; }
      if (isEdit && existing) {
        existing.title = title;
        existing.organizer = String(fd.get('organizer'));
        existing.location = String(fd.get('location'));
        existing.timeRange = String(fd.get('timeRange'));
        showToast('Event berhasil diperbarui', 'success');
      } else {
        state.events.unshift({
          id: 'evt-' + Date.now(), title,
          organizer: String(fd.get('organizer') || 'David Kovington'),
          location: String(fd.get('location') || 'Heroes HQ'),
          timeRange: String(fd.get('timeRange') || '10:00 AM - 11:00 AM'),
          date: '2026-11-22', extraCount: 4, status: 'Confirmed',
          avatars: [ASSETS.brendan, ASSETS.alana]
        });
        showToast('Event baru ditambahkan', 'success');
      }
      saveState(); closeModal(); renderCurrentView();
    });
  } else if (entity === 'label') {
    const existing = isEdit ? state.labels.find((l) => l.id === editId) : null;
    openModal(isEdit ? 'Edit Label' : 'Tambah Label Baru', `
      <form id="crudForm" class="space-y-3.5" novalidate>
        <div class="grid grid-cols-3 gap-3">
          <div class="col-span-2">
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Label *</label>
            <input name="name" type="text" value="${escapeHtml(existing ? existing.name : '')}" placeholder="Contoh: Priority VIP"
              class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs" />
            <p data-err="name" class="hidden text-[11px] text-rose-600 mt-1">Nama label wajib diisi.</p>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Warna</label>
            <input name="color" type="color" value="${escapeHtml(existing ? existing.color : '#4F46E5')}" class="w-full h-9 rounded-xl border border-slate-200 p-1 cursor-pointer" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Deskripsi</label>
          <input name="description" type="text" value="${escapeHtml(existing ? existing.description : '')}" placeholder="Kegunaan label ini..."
            class="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" data-close-modal class="px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">Batal</button>
          <button type="submit" class="px-5 py-2 rounded-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-pill">Simpan Label</button>
        </div>
      </form>
    `);
    document.getElementById('crudForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const name = String(fd.get('name') || '').trim();
      if (!name) { e.target.querySelector('[data-err="name"]').classList.remove('hidden'); return; }
      if (isEdit && existing) {
        existing.name = name;
        existing.color = String(fd.get('color') || '#4F46E5');
        existing.description = String(fd.get('description') || '');
        showToast('Label diperbarui', 'success');
      } else {
        state.labels.unshift({
          id: 'lbl-' + Date.now(), name,
          color: String(fd.get('color') || '#4F46E5'),
          description: String(fd.get('description') || 'Label kustom workspace'),
          count: 0, status: 'Active'
        });
        showToast('Label baru ditambahkan', 'success');
      }
      saveState(); closeModal(); renderCurrentView();
    });
  }
}

function openDeleteConfirmModal(entity, ids, labelText) {
  openModal('Konfirmasi Hapus', `
    <div class="space-y-4">
      <div class="flex items-start gap-3 p-4 rounded-2xl bg-rose-50 border border-rose-100">
        <i data-lucide="alert-triangle" class="w-5 h-5 text-rose-600 shrink-0 mt-0.5"></i>
        <div class="text-xs text-rose-900">
          <p class="font-bold">Hapus ${escapeHtml(labelText)}?</p>
          <p class="mt-1 text-rose-700">Tindakan ini akan memperbarui daftar, statistik KPI, dan grafik secara real-time.</p>
        </div>
      </div>
      <div class="flex justify-end gap-2">
        <button type="button" data-close-modal class="px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold">Batal</button>
        <button type="button" id="confirmDeleteExecBtn" class="px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold">Ya, Hapus</button>
      </div>
    </div>
  `);
  document.getElementById('confirmDeleteExecBtn').addEventListener('click', () => {
    if (entity === 'email') state.emails = state.emails.filter((x) => !ids.includes(x.id));
    if (entity === 'task') state.tasks = state.tasks.filter((x) => !ids.includes(x.id));
    if (entity === 'webinar') state.webinars = state.webinars.filter((x) => !ids.includes(x.id));
    if (entity === 'event') state.events = state.events.filter((x) => !ids.includes(x.id));
    if (entity === 'label') state.labels = state.labels.filter((x) => !ids.includes(x.id));
    state.tableState.selectedIds = [];
    saveState();
    closeModal();
    renderCurrentView();
    showToast(`${ids.length} item berhasil dihapus`, 'success');
  });
}

function openOfficeRouteModal() {
  openModal('Rute & Lokasi Kantor Heroes HQ', `
    <div class="space-y-4">
      <img src="${ASSETS.office}" alt="Heroes HQ Residences" data-hide-broken-image class="w-full h-44 object-cover rounded-2xl shadow-sm" />
      <div class="grid grid-cols-3 gap-2.5 text-center">
        <div class="p-3 rounded-2xl bg-brand-50"><p class="text-[11px] text-slate-500">Jarak</p><p class="text-sm font-bold text-brand-700">2.3 km</p></div>
        <div class="p-3 rounded-2xl bg-accent-50"><p class="text-[11px] text-slate-500">Estimasi</p><p class="text-sm font-bold text-amber-700">45 min</p></div>
        <div class="p-3 rounded-2xl bg-emerald-50"><p class="text-[11px] text-slate-500">Status</p><p class="text-sm font-bold text-emerald-700">Lancar</p></div>
      </div>
      <p class="text-xs text-slate-600"><strong>Alamat:</strong> Heroes HQ Residences, Market St, San Francisco, CA. Akses parkir tamu tersedia di Basement Level 2.</p>
    </div>
  `);
}

function openSettingsModal() {
  openModal('Pengaturan Heroes Workspace', `
    <div class="space-y-4 text-xs">
      <div class="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
        <div>
          <p class="font-bold text-slate-900">Palet Tema Aktif</p>
          <p class="text-slate-500 mt-0.5">Royal Indigo (#4F46E5) · Amber Gold (#F59E0B) · Clean Light</p>
        </div>
        <div class="flex items-center gap-1.5">
          <span class="w-5 h-5 rounded-full bg-brand-600 ring-2 ring-white shadow"></span>
          <span class="w-5 h-5 rounded-full bg-accent-500 ring-2 ring-white shadow"></span>
        </div>
      </div>
      <div class="p-4 rounded-2xl bg-rose-50/70 border border-rose-100 flex items-center justify-between gap-3">
        <div>
          <p class="font-bold text-rose-900">Reset Data Default</p>
          <p class="text-rose-700 mt-0.5">Kembalikan semua email, task, webinar, dan event ke kondisi awal.</p>
        </div>
        <button type="button" id="modalResetDefaultBtn" class="px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-semibold shrink-0 transition">Reset Data</button>
      </div>
    </div>
  `);
  document.getElementById('modalResetDefaultBtn').addEventListener('click', resetAllData);
}

function resetAllData() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  state = getDefaultState();
  saveState();
  closeModal();
  closeAllPopovers();
  renderCurrentView();
  showToast('Seluruh data berhasil dikembalikan ke default', 'info');
}

function closeAllPopovers() {
  ['searchFilterPopover', 'notifDropdown', 'profileDropdown'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });
}

// =========================================================================
// GLOBAL SHELL LISTENERS (Run once on init)
// =========================================================================
function initGlobalListeners() {
  // Brand logo -> Inbox
  document.getElementById('brandHomeBtn').addEventListener('click', () => {
    state.activeNav = 'inbox';
    state.chartCrossFilter = null;
    saveState();
    renderCurrentView();
  });

  // Desktop sidebar nav
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeNav = btn.getAttribute('data-nav');
      state.tableState.page = 1;
      state.tableState.selectedIds = [];
      state.chartCrossFilter = null;
      saveState();
      renderCurrentView();
    });
  });

  // Mobile drawer open/close
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileBackdrop = document.getElementById('mobileDrawerBackdrop');
  const openMobileDrawer = () => {
    mobileDrawer.classList.remove('hidden');
    mobileDrawer.classList.add('flex');
    mobileBackdrop.classList.remove('hidden');
  };
  const closeMobileDrawer = () => {
    mobileDrawer.classList.add('hidden');
    mobileDrawer.classList.remove('flex');
    mobileBackdrop.classList.add('hidden');
  };
  document.getElementById('mobileMenuBtn').addEventListener('click', openMobileDrawer);
  document.getElementById('closeMobileDrawerBtn').addEventListener('click', closeMobileDrawer);
  mobileBackdrop.addEventListener('click', closeMobileDrawer);
  document.getElementById('mobileNavList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mobile-nav]');
    if (!btn) return;
    state.activeNav = btn.getAttribute('data-mobile-nav');
    state.tableState.page = 1;
    state.tableState.selectedIds = [];
    saveState();
    closeMobileDrawer();
    renderCurrentView();
  });
  document.getElementById('mobileResetBtn').addEventListener('click', () => { closeMobileDrawer(); resetAllData(); });

  // Global Search & Filter Popover
  const globalSearch = document.getElementById('globalSearchInput');
  globalSearch.value = state.searchQuery;
  globalSearch.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    state.tableState.search = e.target.value;
    state.tableState.page = 1;
    renderCurrentView();
  });

  document.getElementById('globalFilterBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    const pop = document.getElementById('searchFilterPopover');
    const wasHidden = pop.classList.contains('hidden');
    closeAllPopovers();
    if (wasHidden) pop.classList.remove('hidden');
  });

  document.getElementById('globalCategoryFilter').addEventListener('change', (e) => {
    state.globalCategory = e.target.value;
    saveState();
    renderCurrentView();
  });
  document.getElementById('globalStatusFilter').addEventListener('change', (e) => {
    state.globalStatus = e.target.value;
    saveState();
    renderCurrentView();
  });
  document.getElementById('resetGlobalFilterBtn').addEventListener('click', () => {
    state.globalCategory = 'all';
    state.globalStatus = 'all';
    state.searchQuery = '';
    globalSearch.value = '';
    document.getElementById('globalCategoryFilter').value = 'all';
    document.getElementById('globalStatusFilter').value = 'all';
    saveState();
    renderCurrentView();
  });

  // Topbar action icons
  document.getElementById('officeLocationBtn').addEventListener('click', openOfficeRouteModal);
  document.getElementById('settingsBtn').addEventListener('click', openSettingsModal);
  document.getElementById('newEmailBtn').addEventListener('click', () => openCrudModal('email', null));
  document.getElementById('sharedLinksBtn').addEventListener('click', () => {
    const allAtts = state.emails.flatMap((m) => (m.attachments || []).map((a) => ({ ...a, sender: m.sender })));
    openModal('Lampiran & Tautan Bersama', `
      <div class="space-y-2.5">
        ${allAtts.map((a) => `
          <div class="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                <i data-lucide="${a.type === 'pdf' ? 'file-text' : 'clapperboard'}" class="w-4 h-4"></i>
              </div>
              <div class="min-w-0">
                <p class="text-xs font-bold text-slate-900 truncate">${escapeHtml(a.name)}</p>
                <p class="text-[11px] text-slate-400">${escapeHtml(a.sender)} · ${escapeHtml(a.size)}</p>
              </div>
            </div>
            <span class="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">${escapeHtml(a.type)}</span>
          </div>
        `).join('')}
      </div>
    `);
  });

  // Notification Bell Dropdown
  document.getElementById('notifBellBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    const dd = document.getElementById('notifDropdown');
    const wasHidden = dd.classList.contains('hidden');
    closeAllPopovers();
    if (wasHidden) dd.classList.remove('hidden');
  });
  document.getElementById('markAllReadBtn').addEventListener('click', () => {
    state.notifications.forEach((n) => { n.read = true; });
    saveState();
    renderNotifications();
    showToast('Semua notifikasi ditandai sudah dibaca', 'info');
  });
  document.getElementById('notifList').addEventListener('click', (e) => {
    const row = e.target.closest('[data-notif-id]');
    if (!row) return;
    const n = state.notifications.find((x) => x.id === row.getAttribute('data-notif-id'));
    if (n) { n.read = true; saveState(); renderNotifications(); }
  });

  // Profile Dropdown
  document.getElementById('profileMenuBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    const dd = document.getElementById('profileDropdown');
    const wasHidden = dd.classList.contains('hidden');
    closeAllPopovers();
    if (wasHidden) dd.classList.remove('hidden');
  });
  document.querySelectorAll('[data-status-opt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.userStatus = btn.getAttribute('data-status-opt');
      saveState();
      closeAllPopovers();
      renderNavigation();
      showToast(`Status diubah ke ${state.userStatus === 'focus' ? 'Focus Mode' : 'Online'}`, 'info');
    });
  });
  document.getElementById('profileGoTasksBtn').addEventListener('click', () => {
    closeAllPopovers();
    state.activeNav = 'tasks';
    saveState();
    renderCurrentView();
  });
  document.getElementById('profileResetDataBtn').addEventListener('click', resetAllData);

  // Modal & Drawer close triggers (X button, backdrop click, Escape key)
  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
  document.getElementById('modalOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'modalOverlay' || e.target.closest('[data-close-modal]')) closeModal();
  });
  document.getElementById('detailDrawerCloseBtn').addEventListener('click', closeDetailDrawer);
  document.getElementById('detailDrawerOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'detailDrawerOverlay') closeDetailDrawer();
  });

  // Outside click closes popovers
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#searchFilterPopover') && !e.target.closest('#globalFilterBtn') &&
        !e.target.closest('#notifDropdown') && !e.target.closest('#notifBellBtn') &&
        !e.target.closest('#profileDropdown') && !e.target.closest('#profileMenuBtn')) {
      closeAllPopovers();
    }
  });

  // Escape key closes all modals, drawers, popovers
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeDetailDrawer();
      closeAllPopovers();
      closeMobileDrawer();
    }
  });
}

document.addEventListener('error', ({ target }) => {
  if (target instanceof HTMLImageElement) handleBrokenImage(target);
}, true);

// An image in the static shell may have failed before the module loaded.
document.querySelectorAll('img[data-avatar-fallback]').forEach((image) => {
  if (image.complete && !image.naturalWidth) handleBrokenImage(image);
});
initGlobalListeners();
renderCurrentView();
