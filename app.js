// The app itself: shows the jobs and reacts when you tap things.

import { createStore } from './store.js';
import { shareLink } from './family.js';
import { pictureFor, colourFor } from './pictures.js';

// ---------- Find the bits of the page we need ----------
const $ = (id) => document.getElementById(id);
const form = $('add-form');
const nameBox = $('job-name');
const urgentToggle = $('urgent-toggle');
const addNote = $('add-note');
const grabList = $('grab-list');
const takenList = $('taken-list');
const doneList = $('done-list');
const status = $('status');

let jobs = [];
let filter = 'all'; // all | mine | urgent
let store;
let seen = null; // the jobs already on screen (null until the first draw)

// ---------- Who is using this phone? ----------
// Saved on this device only, so each person sets it once.
const NAME_KEY = 'todo-list-name';
function myName() { return localStorage.getItem(NAME_KEY) || ''; }

function askName() {
  $('name-input').value = myName();
  $('name-dialog').showModal();
}
$('name-form').addEventListener('submit', () => {
  const name = $('name-input').value.trim();
  if (name) localStorage.setItem(NAME_KEY, name);
  showName();
  render();
});
$('who').addEventListener('click', askName);

function showName() {
  $('who').textContent = myName() ? `✏️ ${myName()}` : '✏️ Your name';
  $('hello').textContent = myName() ? `${greeting()}, ${myName()}` : greeting();
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

// The coloured lights behind the glass follow the time of day:
// warm in the morning, bright at midday, violet in the evening.
function setTimeOfDay() {
  const hour = new Date().getHours();
  document.body.dataset.time = hour < 6 ? 'night' : hour < 11 ? 'morning' : hour < 17 ? 'day' : hour < 21 ? 'evening' : 'night';
}

// ---------- Draw the list on the screen ----------
const isMine = (j) => myName() && j.who === myName();

function render() {
  const open = jobs.filter((j) => !j.done);
  // Urgent first, then the oldest, so nothing sits at the bottom forever.
  open.sort((a, b) => (b.urgent ? 1 : 0) - (a.urgent ? 1 : 0) || a.addedAt - b.addedAt);
  const done = jobs.filter((j) => j.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));

  const shown = open.filter((j) => filter === 'all' || (filter === 'mine' ? isMine(j) : j.urgent));
  // Two groups: jobs nobody has taken yet, and jobs someone is doing.
  const grabs = shown.filter((j) => !j.who);
  const taken = shown.filter((j) => j.who);
  grabList.replaceChildren(...grabs.map(row));
  takenList.replaceChildren(...taken.map(row));
  doneList.replaceChildren(...done.map(row));
  seen = new Set(jobs.map((j) => j.id));

  const counts = { all: open.length, mine: open.filter(isMine).length, urgent: open.filter((j) => j.urgent).length };
  document.querySelectorAll('[data-count]').forEach((el) => {
    const n = counts[el.dataset.count];
    el.textContent = n || '';
  });

  $('grab-count').textContent = grabs.length;
  $('taken-count').textContent = taken.length;
  $('grab-head').hidden = grabs.length === 0;
  $('taken-head').hidden = taken.length === 0;
  $('taken-head').classList.toggle('second', grabs.length > 0);
  $('todo-empty').hidden = shown.length > 0;
  $('edit-tip').hidden = open.length === 0;
  $('done-count').textContent = done.length;
  $('done-section').hidden = done.length === 0;
  $('empty-text').innerHTML = {
    all: '<strong>All sorted!</strong><br>Spot something that needs doing? Add it above.',
    mine: '<strong>Nothing on your plate.</strong><br>Tap <b>I’ll do it</b> on a job to take it on.',
    urgent: '<strong>Nothing urgent.</strong><br>Nice and calm.',
  }[filter];

  // The line under the title.
  const free = open.filter((j) => !j.who).length;
  let summary;
  if (open.length === 0 && done.length > 0) summary = 'Everything’s completed. Nice work, team ✨';
  else if (open.length === 0) summary = 'Nothing to do right now ✨';
  else {
    summary = open.length === 1 ? '1 job on the list' : `${open.length} jobs on the list`;
    if (counts.urgent) summary += ` · ${counts.urgent} urgent`;
    if (free && free < open.length) summary += ` · ${free} up for grabs`;
  }
  $('summary').textContent = summary;
}

// One job on the list. Uses textContent (never innerHTML) so whatever
// someone types is always shown as plain words.
function row(job) {
  const li = document.createElement('li');
  li.className = 'job';
  // Only jobs that have just appeared slide in; the rest stay still when the list redraws.
  if (seen && !seen.has(job.id)) li.classList.add('new');
  if (job.done) li.classList.add('done');
  if (job.urgent && !job.done) li.classList.add('urgent');

  const pic = document.createElement('div');
  pic.className = 'pic';
  pic.textContent = pictureFor(job.name);
  pic.setAttribute('aria-hidden', 'true');

  const what = document.createElement('div');
  what.className = 'what';
  const name = document.createElement('span');
  name.className = 'name';
  name.textContent = job.name;
  what.append(name);

  const meta = document.createElement('div');
  meta.className = 'by';
  // Dates in full ("Tue 29 Dec"), so it's clear when a job went on the list and when it was finished.
  if (job.done) {
    const completed = document.createElement('span');
    completed.className = 'completed-tag';
    completed.textContent = `✓ Completed ${dateText(job.doneAt)}`;
    meta.append(completed);
    if (job.doneBy) meta.append(' by ', person(job.doneBy));
    meta.append(` · added ${dateText(job.addedAt)}`);
  } else {
    if (job.urgent) {
      const u = document.createElement('span');
      u.className = 'urgent-tag';
      u.textContent = '⚡ Urgent';
      meta.append(u, ' · ');
    }
    if (job.who) {
      meta.append(person(isMine(job) ? 'You' : job.who, job.who), isMine(job) ? ' have it · ' : ' has it · ');
      meta.append(`added ${dateText(job.addedAt)}`);
    } else {
      meta.append(`Added ${dateText(job.addedAt)}`);
      if (job.addedBy) meta.append(' by ', person(job.addedBy));
    }
  }
  what.append(meta);

  // On the right: "I'll do it" (or the face of whoever's doing it), then the tick.
  const actions = document.createElement('div');
  actions.className = 'actions';
  if (!job.done) actions.append(claimButton(job));

  const tick = document.createElement('button');
  tick.type = 'button';
  tick.className = 'tick';
  tick.setAttribute('aria-label', job.done ? `Put “${job.name}” back on the list` : `“${job.name}” is done`);
  tick.addEventListener('click', () => {
    if (job.done) store.update(job.id, { done: false, doneAt: null, doneBy: '' });
    else {
      navigator.vibrate?.(12);
      li.classList.add('ticking');
      setTimeout(() => store.update(job.id, { done: true, doneAt: Date.now(), doneBy: myName() }), 260);
    }
  });
  actions.append(tick);

  if (job.done) {
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Remove “${job.name}”`);
    remove.addEventListener('click', () => store.remove(job.id));
    actions.append(remove);
  }

  li.append(pic, what, actions);
  if (!job.done) onHold(what, li, () => openEdit(job));
  return li;
}

// A name in that person's colour.
function person(name, colourOf = name) {
  const b = document.createElement('b');
  b.textContent = name;
  b.style.color = colourFor(colourOf);
  return b;
}

// "I'll do it" → "You're on it" → (tap again to drop it).
// If someone else has it, it shows their name; tapping offers to take it over.
function claimButton(job) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'claim';
  if (!job.who) {
    btn.textContent = 'I’ll do it';
  } else {
    btn.classList.add('taken');
    if (isMine(job)) btn.classList.add('mine');
    btn.style.setProperty('--person', colourFor(job.who));
    btn.textContent = job.who.slice(0, 1).toUpperCase();
    btn.title = isMine(job) ? 'You’re doing this. Tap to let it go.' : `${job.who} is doing this`;
  }
  btn.setAttribute('aria-label',
    !job.who ? `I’ll do “${job.name}”` : isMine(job) ? `Let go of “${job.name}”` : `${job.who} is doing “${job.name}”`);
  // Tapping this shouldn't start the "press and hold to edit" timer.
  btn.addEventListener('pointerdown', (e) => e.stopPropagation());
  btn.addEventListener('dblclick', (e) => e.stopPropagation());
  btn.addEventListener('click', () => {
    if (!myName()) { askName(); return; }
    if (!job.who) store.update(job.id, { who: myName() });
    else if (isMine(job)) store.update(job.id, { who: '' });
    else if (confirm(`${job.who} is doing this one. Take it over?`)) store.update(job.id, { who: myName() });
  });
  return btn;
}

// ---------- Press and hold a job to change it ----------
// Holding for half a second opens the edit box. Moving your finger (to
// scroll) cancels it. On a computer, double-click does the same.
function onHold(el, li, action) {
  let timer = null, startX = 0, startY = 0;
  const stop = () => { clearTimeout(timer); timer = null; li.classList.remove('holding'); };
  el.addEventListener('pointerdown', (e) => {
    startX = e.clientX; startY = e.clientY;
    li.classList.add('holding');
    timer = setTimeout(() => { stop(); navigator.vibrate?.(15); action(); }, 500);
  });
  el.addEventListener('pointermove', (e) => {
    if (timer && Math.hypot(e.clientX - startX, e.clientY - startY) > 10) stop();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => el.addEventListener(t, stop));
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('dblclick', action);
}

let editing = null;
function openEdit(job) {
  editing = job.id;
  $('edit-pic').textContent = pictureFor(job.name);
  $('edit-name').value = job.name;
  $('edit-urgent').checked = !!job.urgent;

  // Everyone who has used the list, so a job can be handed to anyone.
  const people = new Set([myName(), job.who, ...jobs.flatMap((j) => [j.addedBy, j.who, j.doneBy])].filter(Boolean));
  const choices = [['', 'Nobody yet'], ...[...people].sort().map((p) => [p, p === myName() ? `${p} (me)` : p])];
  $('edit-who').replaceChildren(...choices.map(([value, text]) => {
    const o = document.createElement('option');
    o.value = value; o.textContent = text;
    return o;
  }));
  $('edit-who').value = job.who || '';

  $('edit-dialog').returnValue = '';
  $('edit-dialog').showModal();
}
$('edit-name').addEventListener('input', () => {
  $('edit-pic').textContent = pictureFor($('edit-name').value);
});
$('edit-dialog').addEventListener('close', () => {
  const job = jobs.find((j) => j.id === editing);
  editing = null;
  if (!job) return;
  const choice = $('edit-dialog').returnValue;
  if (choice === 'delete') {
    if (confirm(`Delete “${job.name}”?`)) store.remove(job.id);
    return;
  }
  if (choice !== 'save') return;
  const changes = {};
  const name = $('edit-name').value.trim();
  if (name && name !== job.name) changes.name = name;
  if ($('edit-who').value !== (job.who || '')) changes.who = $('edit-who').value;
  if ($('edit-urgent').checked !== !!job.urgent) changes.urgent = $('edit-urgent').checked;
  if (Object.keys(changes).length) store.update(job.id, changes);
});

// "Tue 29 Dec", with the year added once it's from a different year.
function dateText(time) {
  if (!time) return '';
  const date = new Date(time);
  const options = { weekday: 'short', day: 'numeric', month: 'short' };
  if (date.getFullYear() !== new Date().getFullYear()) options.year = 'numeric';
  return date.toLocaleDateString('en-NZ', options).replace(',', '');
}

// ---------- Filters ----------
document.querySelectorAll('[data-filter]').forEach((tab) => tab.addEventListener('click', () => {
  filter = tab.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach((t) => t.setAttribute('aria-selected', t === tab));
  render();
}));

// ---------- Adding a job ----------
urgentToggle.addEventListener('click', () => {
  urgentToggle.setAttribute('aria-pressed', urgentToggle.getAttribute('aria-pressed') !== 'true');
  nameBox.focus();
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = nameBox.value.trim();
  if (!name) return;
  const urgent = urgentToggle.getAttribute('aria-pressed') === 'true';

  // Don't add "fix the gate" twice if it's already on the list.
  const already = jobs.find((j) => !j.done && j.name.toLowerCase() === name.toLowerCase());
  if (already) {
    note(`“${already.name}” is already on the list.`);
  } else {
    store.add({
      id: crypto.randomUUID(),
      name,
      urgent,
      who: '',
      addedBy: myName(),
      addedAt: Date.now(),
      done: false,
      doneAt: null,
      doneBy: '',
    });
    note('');
    // A new job could be hidden by the "Mine" filter: show everything.
    if (filter === 'mine' || (filter === 'urgent' && !urgent)) document.querySelector('[data-filter="all"]').click();
  }
  form.reset();
  urgentToggle.setAttribute('aria-pressed', 'false');
  nameBox.focus();
});

function note(text) { addNote.textContent = text; addNote.hidden = !text; }

// ---------- Clear the done list ----------
$('clear-done').addEventListener('click', () => {
  jobs.filter((j) => j.done).forEach((j) => store.remove(j.id));
});

// ---------- Start up ----------
setTimeOfDay();
showName();
store = await createStore();

if (store.mode === 'no-family') {
  // No household link yet: hide the list and explain what to do.
  form.hidden = true;
  document.querySelector('.filters').hidden = true;
  document.querySelector('main').hidden = true;
  $('summary').hidden = true;
  $('no-family').hidden = false;
} else {
  status.textContent = store.mode === 'local'
    ? 'Trial mode: this list is only saved on this device.'
    : 'Shared with the household ✓';
  store.subscribe(
    (latest) => { jobs = latest; render(); },
    () => { status.textContent = '⚠️ Can’t reach the shared list right now. Check your internet.'; },
  );
  if (store.mode === 'shared') { $('share').hidden = false; $('show-qr').hidden = false; }
  if (!myName()) askName();
  offerInstall();
}

// ---------- "Put it on your home screen" steps ----------
// Shown once until someone taps "Got it", and never once the app has
// been opened from the home screen. The link at the bottom brings it back.
function offerInstall() {
  const onHomeScreen = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (onHomeScreen) return;
  $('install-help').hidden = false;
  if (!localStorage.getItem('todo-list-install-seen')) $('install').hidden = false;
}

function showSteps(os) {
  document.querySelectorAll('#install [data-os]').forEach((el) => {
    if (el.tagName === 'OL') el.hidden = el.dataset.os !== os;
    else el.setAttribute('aria-selected', el.dataset.os === os);
  });
}
// Start on the right tab for this phone.
showSteps(/Android/i.test(navigator.userAgent) ? 'android' : 'iphone');
document.querySelectorAll('#install [role=tab]').forEach((tab) =>
  tab.addEventListener('click', () => showSteps(tab.dataset.os)));

function hideSteps() {
  $('install').hidden = true;
  localStorage.setItem('todo-list-install-seen', '1');
}
$('install-close').addEventListener('click', hideSteps);
$('install-done').addEventListener('click', hideSteps);
// When Chrome says the app can be installed, offer a one-tap button.
// (index.html catches Chrome's offer in window.installPrompt.)
function showInstallButton() { $('install-now-step').hidden = !window.installPrompt; }
showInstallButton();
window.addEventListener('install-ready', showInstallButton);
$('install-now').addEventListener('click', async () => {
  if (!window.installPrompt) return;
  const offer = window.installPrompt;
  window.installPrompt = null; // Chrome lets each offer be used once
  showInstallButton();
  offer.prompt();
  const { outcome } = await offer.userChoice;
  if (outcome === 'accepted') hideSteps();
});
window.addEventListener('appinstalled', () => {
  window.installPrompt = null;
  $('install-now-step').hidden = true;
  hideSteps();
});
$('install-help').addEventListener('click', () => {
  $('install').hidden = false;
  $('install').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// ---------- Share the household link ----------
// On phones this opens the normal share sheet (Messages, WhatsApp…);
// on computers it copies the link instead.
$('share').addEventListener('click', async () => {
  const link = shareLink();
  try {
    if (navigator.share) {
      await navigator.share({ title: 'LIST', text: 'Our household LIST — add anything that needs doing or fixing:', url: link });
    } else {
      await navigator.clipboard.writeText(link);
      status.textContent = 'Link copied ✓ Paste it to your household.';
    }
  } catch { /* they closed the share sheet; nothing to do */ }
});

// ---------- QR code of the household link ----------
// The code is drawn on this phone; the link is never sent anywhere to make it.
$('show-qr').addEventListener('click', async () => {
  try {
    const { default: qrcode } = await import('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/+esm');
    const qr = qrcode(0, 'M'); // 0 = pick the size automatically
    qr.addData(shareLink());
    qr.make();
    drawQr(qr, $('qr-canvas'));
    $('qr-dialog').showModal();
  } catch {
    status.textContent = '⚠️ Couldn’t make the QR code. Check your internet, or use Invite instead.';
  }
});

function drawQr(qr, canvas) {
  const modules = qr.getModuleCount();
  const quiet = 4; // the white border scanners need
  const size = 240 * (window.devicePixelRatio || 1);
  const cell = size / (modules + quiet * 2);
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#14112b';
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      if (qr.isDark(r, c)) {
        // Round to whole pixels so there are no faint lines between squares.
        const x = Math.round((c + quiet) * cell), y = Math.round((r + quiet) * cell);
        ctx.fillRect(x, y, Math.round((c + quiet + 1) * cell) - x, Math.round((r + quiet + 1) * cell) - y);
      }
    }
  }
}

// If saving ever fails (no internet, or the database refuses), say so.
window.addEventListener('unhandledrejection', () => {
  status.textContent = '⚠️ That change didn’t save. Check your internet and try again.';
});

// ---------- Keep the app up to date ----------
// sw.js fetches the newest version whenever the app is opened.
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

// Phones often keep an app open in the background for days. When it comes
// back to the front, check whether a newer version has gone live since it
// was loaded, and if so reload, unless someone is in the middle of typing.
async function liveVersion() {
  try {
    const res = await fetch('./', { method: 'HEAD', cache: 'no-store' });
    return res.headers.get('last-modified') || res.headers.get('etag');
  } catch { return null; } // no signal: try again next time
}
let loadedVersion = null;
liveVersion().then((v) => { loadedVersion ??= v; });
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible') return;
  setTimeOfDay();
  showName();
  const now = await liveVersion();
  if (!now) return;
  if (!loadedVersion) { loadedVersion = now; return; }
  const busy = nameBox.value || document.querySelector('dialog[open]');
  if (now !== loadedVersion && !busy) location.reload();
});

// Refresh the "3 min ago" labels every minute.
setInterval(render, 60000);
