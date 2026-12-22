import { CATEGORIES, EXAMPLE, buildPack, packStatus } from './pack.js';

const el = id => document.getElementById(id);
let sample = false;    // the filled example is on screen
let edited = false;    // the visitor changed the pack by hand

function readForm() {
  const ratings = {};
  const evidence = {};
  CATEGORIES.forEach(c => {
    ratings[c.id] = Number(el(c.id + 'Score').value) || null;
    evidence[c.id] = el(c.id + 'Evidence').value.trim();
  });
  return {
    name: el('candidateName').value.trim(),
    role: el('role').value.trim(),
    notes: el('notes').value.trim(),
    ratings,
    evidence,
    sample
  };
}

function fillForm(data) {
  el('candidateName').value = data.name || '';
  el('role').value = data.role || '';
  el('notes').value = data.notes || '';
  CATEGORIES.forEach(c => {
    el(c.id + 'Score').value = data.ratings?.[c.id] || '';
    el(c.id + 'Evidence').value = data.evidence?.[c.id] || '';
  });
}

function render() {
  const form = readForm();
  const pack = buildPack(form);
  el('sampleBanner').hidden = !sample;
  el('copyBtn').disabled = !pack;
  el('downloadBtn').disabled = !pack;
  // A pack edited by hand is the visitor's text: a later change to the form says so instead of replacing it.
  if (edited && pack) {
    el('outputStatus').textContent = 'You edited this pack, so the form no longer changes it. Clear the pack text to build it again.';
    return;
  }
  edited = false;
  el('output').value = pack;
  el('outputStatus').textContent = packStatus(form);
}

function showExample() {
  sample = true;
  edited = false;
  fillForm(EXAMPLE);
  render();
}

function clearAll() {
  sample = false;
  edited = false;
  fillForm({});
  render();
  el('candidateName').focus();
}

async function copyPack() {
  const btn = el('copyBtn');
  try {
    await navigator.clipboard.writeText(el('output').value);
    btn.textContent = 'Copied';
    setTimeout(() => { btn.textContent = 'Copy'; }, 1500);
  } catch {
    el('outputStatus').textContent = 'The browser blocked the copy. Select the text and copy it by hand.';
  }
}

function downloadPack() {
  const url = URL.createObjectURL(new Blob([el('output').value], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = sample ? 'hiring-pack-example.txt' : 'hiring-pack.txt';
  a.click();
  URL.revokeObjectURL(url);
}

/** Links from other tools can carry a name, a role, ratings and notes. */
function seedFromUrl() {
  const params = new URLSearchParams(location.search);
  if (params.has('name')) el('candidateName').value = params.get('name');
  if (params.has('role')) el('role').value = params.get('role');
  if (params.has('notes')) el('notes').value = params.get('notes');
  CATEGORIES.forEach(c => {
    const v = Number(params.get(c.id));
    if (Number.isInteger(v) && v >= 1 && v <= 5) el(c.id + 'Score').value = v;
  });
}

function init() {
  ['candidateName', 'role', 'notes', ...CATEGORIES.flatMap(c => [c.id + 'Score', c.id + 'Evidence'])]
    .forEach(id => el(id).addEventListener('input', render));
  el('output').addEventListener('input', () => {
    edited = el('output').value.trim() !== '';
    render();
  });
  el('copyBtn').addEventListener('click', copyPack);
  el('downloadBtn').addEventListener('click', downloadPack);
  el('exampleBtn').addEventListener('click', showExample);
  el('clearBtn').addEventListener('click', clearAll);
  seedFromUrl();
  render();
}

init();
