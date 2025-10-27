// script.js - protótipo que consome decisions.json e exibe lista com filtros e autocomplete
const DATA_URL = '/decisions.json';
let decisions = [];

// DOM refs
const resultsEl = document.getElementById('results');
const form = document.getElementById('search-form');
const inputQ = document.getElementById('search-input');
const inputYear = document.getElementById('filter-year');
const inputRap = document.getElementById('filter-rapporteur');
const selectType = document.getElementById('filter-type');
const selectTheme = document.getElementById('filter-theme');
const rapporteurList = document.getElementById('rapporteur-list');

const relatoresInit = ['Relator Fulano de Tal','Relator Beltrano','Relator Cicrano'];

// load JSON
fetch(DATA_URL)
  .then(r => { if(!r.ok) throw new Error('Falha ao carregar acervo'); return r.json(); })
  .then(data => {
    decisions = data.map(d => ({ ...d, year: d.date ? (new Date(d.date)).getFullYear() : null }));
    populateThemeOptions();
    populateRelatoresList();
    renderList(decisions);
  })
  .catch(err => { resultsEl.innerHTML = `<div style="color:#a00">Erro: ${err.message}</div>`; });

// form submit -> filtrar localmente
form.addEventListener('submit', e => {
  e.preventDefault();
  const q = (inputQ.value || '').trim().toLowerCase();
  const year = (inputYear.value || '').trim();
  const rapporteur = (inputRap.value || '').trim().toLowerCase();
  const type = (selectType.value || '').trim();
  const theme = (selectTheme.value || '').trim();

  const filtered = decisions.filter(d => {
    if (q) {
      const hay = ((d.title||'') + ' ' + (d.summary||'') + ' ' + (d.themes||[]).join(' ')).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (year && String(d.year) !== String(year)) return false;
    if (rapporteur && !((d.rapporteur||'').toLowerCase().includes(rapporteur))) return false;
    if (type && type !== '' && d.decision_type !== type) return false;
    if (theme && theme !== '' && !(d.themes || []).includes(theme)) return false;
    return true;
  });

  renderList(filtered);
});

// render list
function renderList(list) {
  if (!list || list.length === 0) { resultsEl.innerHTML = `<p>Nenhuma decisão encontrada.</p>`; return; }
  const frag = document.createDocumentFragment();
  const info = document.createElement('div');
  info.style.marginBottom = '10px';
  info.innerHTML = `Exibindo <strong>${list.length}</strong> resultado(s).`;
  frag.appendChild(info);

  list.forEach(d => {
    const card = document.createElement('article');
    card.className = 'card';
    const title = document.createElement('div');
    title.className = 'card-title';
    title.innerHTML = `<strong>${escapeHtml(d.title)}</strong> ${d.date ? `<span style="color:#666;font-size:13px">(${d.date})</span>` : ''}`;
    const meta = document.createElement('div');
    meta.className = 'card-meta';
    meta.textContent = `Relator: ${d.rapporteur || '—'} · Tipo: ${d.decision_type || '—'}`;
    const summary = document.createElement('div');
    summary.style.margin = '8px 0';
    summary.textContent = d.summary || '';
    const actions = document.createElement('div');
    (d.themes || []).slice(0,5).forEach(t => {
      const sp = document.createElement('span');
      sp.className = 'tag';
      sp.textContent = t;
      actions.appendChild(sp);
    });
    if (d.url) {
      const a = document.createElement('a');
      a.href = d.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.style.marginLeft = '8px';
      a.textContent = 'Abrir original';
      actions.appendChild(a);
    }
    if (d.pdf_url) {
      const p = document.createElement('a');
      p.href = d.pdf_url;
      p.target = '_blank';
      p.rel = 'noopener';
      p.style.marginLeft = '8px';
      p.textContent = 'PDF';
      actions.appendChild(p);
    }

    card.appendChild(title);
    card.appendChild(meta);
    card.appendChild(summary);
    card.appendChild(actions);
    frag.appendChild(card);
  });

  resultsEl.innerHTML = '';
  resultsEl.appendChild(frag);
}

// helpers
function escapeHtml(str){ if(!str) return ''; return String(str).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }

// themes
function populateThemeOptions(){
  const s = new Set();
  decisions.forEach(d => (d.themes || []).forEach(t => s.add(t)));
  const arr = Array.from(s).sort();
  selectTheme.innerHTML = '<option value="">Tema (qualquer)</option>';
  arr.forEach(t => {
    const opt = document.createElement('option');
    opt.value = t;
    opt.textContent = t;
    selectTheme.appendChild(opt);
  });
}

// simple autocomplete for relator
function populateRelatoresList(){
  const set = new Set(relatoresInit);
  decisions.forEach(d => d.rapporteur && set.add(d.rapporteur));
  const arr = Array.from(set).sort();
  inputRap.addEventListener('input', () => {
    const v = inputRap.value.trim().toLowerCase();
    rapporteurList.innerHTML = '';
    if (!v) return;
    arr.filter(r => r.toLowerCase().includes(v)).slice(0,8).forEach(r => {
      const li = document.createElement('li');
      li.textContent = r;
      li.addEventListener('click', () => { inputRap.value = r; rapporteurList.innerHTML = ''; });
      rapporteurList.appendChild(li);
    });
  });
  document.addEventListener('click', e => { if (!inputRap.contains(e.target)) rapporteurList.innerHTML = ''; });
}