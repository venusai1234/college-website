// public/app.js
// Loads notifications and student results from PHP APIs.
// Full, self-contained file — replace your current public/app.js with this exactly.

/* ===========================
   Configuration & utilities
   =========================== */

const API_BASE = '/my-project/api';
const NOTIF_ENDPOINT = API_BASE + '/notifications.php';
const RESULTS_ENDPOINT = API_BASE + '/results.php';

// Escape to avoid XSS when inserting untrusted text into DOM
function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/* ===========================
   Notification: Renderer + Ticker
   =========================== */

/*
  renderNotifications(data)
  - data: array of { id, title, message, created_at, ... }
  - populates .scroller-inner (#scroller-inner) and #notification-list (expanded)
  - starts the ticker animation (startTicker)
*/
function renderNotifications(data) {
  const scroller = document.getElementById('scroller-inner');
  const scrollerViewport = document.getElementById('alert-scroller');
  const list = document.getElementById('notification-list');

  if (!scroller || !scrollerViewport) {
    // If markup isn't present, fallback to injecting simple list into #notification-list (if any)
    if (list) {
      if (!Array.isArray(data) || data.length === 0) {
        list.innerHTML = '<li class="empty" style="color:var(--muted)">No notifications</li>';
      } else {
        list.innerHTML = data.map(n => `<li style="padding:12px; background:linear-gradient(180deg,#fff,#fbfbfb); border-radius:8px; border:1px solid rgba(11,47,58,0.04);">
            <strong>${escapeHtml(n.title)}</strong>
            <div style="color:var(--muted); margin-top:6px;">${escapeHtml(n.message)}</div>
            <small style="display:block; margin-top:8px; color:#9aa8aa;">${escapeHtml(n.created_at || '')}</small>
          </li>`).join('');
      }
    }
    return;
  }

  // Normalize data
  if (!Array.isArray(data)) data = [];

  // Build inline ticker items (brief)
  const inlineHtml = data.map(n => {
    const title = escapeHtml(n.title || '');
    const msg = escapeHtml(n.message || '');
    const created = escapeHtml(n.created_at || '');
    return `<span class="alert-item" role="article" aria-label="${title}">
              <strong>${title}</strong>
              <span class="sub">${msg}</span>
            </span>`;
  }).join('');

  scroller.innerHTML = inlineHtml || `<span class="alert-item" style="color:var(--muted)">No notifications</span>`;

  // Build expanded list for mobile / when banner closed
  if (list) {
    if (data.length === 0) {
      list.hidden = true;
      list.innerHTML = '';
    } else {
      list.hidden = true; // hidden by default; revealed on mobile or when user closes banner
      list.innerHTML = data.map(n => `<div class="notify-card">
         <h4>${escapeHtml(n.title)}</h4>
         <p>${escapeHtml(n.message)}</p>
         <time>${escapeHtml(n.created_at || '')}</time>
      </div>`).join('');
    }
  }

  // Start ticker animation
  startTicker(scrollerViewport, scroller);

  // Wire prev/next/close
  wireTickerControls(scrollerViewport, scroller);
}

/* ===========================
   Ticker helpers (horizontal scroll)
   =========================== */

let _tickerAnimId = null;
let _tickerPaused = false;
let _tickerSpeed = 0.45; // pixels per frame (adjust for faster/slower)

function startTicker(viewport, inner) {
  stopTicker();

  // Remove any transform to measure true scrollWidth
  inner.style.transform = 'translateX(0)';

  // If no content, do nothing
  if (!inner.children.length) return;

  // Duplicate items if content width is less than viewport so loop feels continuous
  // We'll duplicate until inner.scrollWidth >= viewport.clientWidth * 1.5 to be safe
  let tries = 0;
  while (inner.scrollWidth < viewport.clientWidth * 1.5 && tries < 5) {
    inner.innerHTML = inner.innerHTML + inner.innerHTML;
    tries++;
  }

  let offset = 0;

  function step() {
    if (_tickerPaused) {
      _tickerAnimId = requestAnimationFrame(step);
      return;
    }
    offset += _tickerSpeed;
    // When offset exceeds scrollWidth / 2 (because we duplicated), wrap to 0
    // Use a safe wrap value: the full inner.scrollWidth (works even without duplication)
    if (offset >= inner.scrollWidth) {
      offset = 0;
    }
    inner.style.transform = `translateX(${-offset}px)`;
    _tickerAnimId = requestAnimationFrame(step);
  }

  _tickerAnimId = requestAnimationFrame(step);

  // ensure we don't attach duplicate listeners multiple times
  if (!viewport._tickerBound) {
    viewport.addEventListener('mouseenter', pauseTicker);
    viewport.addEventListener('mouseleave', resumeTicker);
    viewport.addEventListener('focusin', pauseTicker);
    viewport.addEventListener('focusout', resumeTicker);
    viewport._tickerBound = true;
  }
}

function stopTicker() {
  if (_tickerAnimId) {
    cancelAnimationFrame(_tickerAnimId);
    _tickerAnimId = null;
  }
}

function pauseTicker() { _tickerPaused = true; }
function resumeTicker() { _tickerPaused = false; }

/* ===========================
   Controls: prev / next / close
   =========================== */

function wireTickerControls(viewport, inner) {
  const prev = document.getElementById('notif-prev');
  const next = document.getElementById('notif-next');
  const closeBtn = document.getElementById('alert-close');
  const list = document.getElementById('notification-list');

  // Prev: jump left by viewport width
  if (prev && !prev._bound) {
    prev.addEventListener('click', () => {
      stopTicker();
      // compute current offset from transform
      const currentOffset = getCurrentTransformOffset(inner);
      const shift = Math.max(0, currentOffset - viewport.clientWidth);
      inner.style.transform = `translateX(${-shift}px)`;
      // resume after short delay
      setTimeout(() => resumeTicker(), 250);
    });
    prev._bound = true;
  }

  // Next: jump right by viewport width
  if (next && !next._bound) {
    next.addEventListener('click', () => {
      stopTicker();
      const currentOffset = getCurrentTransformOffset(inner);
      const maxOffset = Math.max(0, inner.scrollWidth - viewport.clientWidth);
      const shift = Math.min(maxOffset, currentOffset + viewport.clientWidth);
      inner.style.transform = `translateX(${-shift}px)`;
      setTimeout(() => resumeTicker(), 250);
    });
    next._bound = true;
  }

  // Close: hide banner and show expanded list (useful for keyboard users & mobile)
  if (closeBtn && !closeBtn._bound) {
    closeBtn.addEventListener('click', () => {
      const banner = closeBtn.closest('.alert-banner');
      if (banner) banner.style.display = 'none';
      if (list) list.hidden = false;
      stopTicker();
    });
    closeBtn._bound = true;
  }
}

// Helper to parse transform translateX value (returns positive offset number)
function getCurrentTransformOffset(elem) {
  const style = window.getComputedStyle(elem);
  const transform = style.transform || style.webkitTransform || style.msTransform || 'none';
  try {
    if (transform && transform !== 'none') {
      // matrix(a, b, c, d, tx, ty) => tx is 5th item
      const m = transform.match(/matrix.*\((.+)\)/);
      if (m) {
        const parts = m[1].split(',').map(p => parseFloat(p.trim()));
        // for matrix(...) tx is parts[4], for matrix3d tx is parts[12]
        if (parts.length === 6) return Math.abs(parts[4]) || 0;
        if (parts.length === 16) return Math.abs(parts[12]) || 0;
      }
    }
  } catch (e) {
    // ignore parse errors
  }
  return 0;
}

/* ===========================
   Fetch notifications (from server)
   =========================== */

async function fetchNotifications(showErrors = false) {
  try {
    const res = await fetch(NOTIF_ENDPOINT, { cache: 'no-store' });
    if (!res.ok) throw new Error('Network response was not ok (status ' + res.status + ')');
    const data = await res.json();
    renderNotifications(data);
  } catch (err) {
    console.error('Failed to load notifications:', err);
    // degrade to simple message in notification-list
    const list = document.getElementById('notification-list');
    const scroller = document.getElementById('scroller-inner') || document.getElementById('notification-list');
    if (scroller) {
      if (scroller.id === 'scroller-inner') {
        // attempt to show a single fallback item
        scroller.innerHTML = `<span class="alert-item" style="color:#c33">Failed to load notifications.</span>`;
      } else {
        scroller.innerHTML = '<li class="empty" style="color:#c33">Failed to load notifications.</li>';
      }
    }
    if (showErrors && list) {
      list.hidden = false;
      list.innerHTML = '<div class="notify-card" style="background:#fff0f0;border-color:#f5c2c2;color:#c33">Unable to reach notifications API.</div>';
    }
  }
}

/* ===========================
   Results fetching (student)
   =========================== */

/*
  loadResults()
  - reads #studentIdInput value and fetches results from server
  - populates #resultsTable tbody
*/
async function loadResults() {
  try {
    const id = (document.getElementById('studentIdInput') || {}).value || '';
    const tbody = document.querySelector('#resultsTable tbody');
    if (!tbody) return;

    if (!id) {
      tbody.innerHTML = '<tr><td colspan="3" class="empty" style="padding:12px;color:var(--muted)">Enter Student ID</td></tr>';
      return;
    }

    const res = await fetch(RESULTS_ENDPOINT + '?studentId=' + encodeURIComponent(id), { cache: 'no-store' });
    if (!res.ok) throw new Error('Network response was not ok (status ' + res.status + ')');
    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3" class="empty" style="padding:12px;color:var(--muted)">No results found</td></tr>';
      return;
    }

    tbody.innerHTML = data.map(r => `<tr>
      <td style="padding:8px;border-bottom:1px solid rgba(11,47,58,0.04)">${escapeHtml(r.subject)}</td>
      <td style="padding:8px;border-bottom:1px solid rgba(11,47,58,0.04)">${escapeHtml(String(r.marks))}</td>
      <td style="padding:8px;border-bottom:1px solid rgba(11,47,58,0.04)">${escapeHtml(r.grade || '')}</td>
    </tr>`).join('');

  } catch (err) {
    console.error('Failed to load results:', err);
    const tbody = document.querySelector('#resultsTable tbody');
    if (tbody) tbody.innerHTML = '<tr><td colspan="3" class="empty" style="padding:12px;color:#c33">Failed to load results.</td></tr>';
  }
}

/* ===========================
   DOM Ready wiring
   =========================== */

document.addEventListener('DOMContentLoaded', function () {
  // initial load of notifications and results wiring
  fetchNotifications();

  // Poll notifications every 30 seconds (adjustable)
  const POLL_MS = 30000;
  let pollHandle = setInterval(fetchNotifications, POLL_MS);

  // Manual refresh button (if present)
  const refreshBtn = document.getElementById('refreshNotifications');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', function () {
      fetchNotifications(true);
      if (pollHandle) clearInterval(pollHandle);
      pollHandle = setInterval(fetchNotifications, POLL_MS);
    });
  }

  // Wire results button and Enter key
  const btn = document.getElementById('loadResults');
  if (btn) btn.addEventListener('click', loadResults);

  const input = document.getElementById('studentIdInput');
  if (input) {
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        loadResults();
      }
    });
  }

  // If user navigates away or page hidden, pause ticker to save CPU
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      pauseTicker();
    } else {
      resumeTicker();
    }
  });
});
