(() => {
  const search = document.querySelector('#search');
  const category = document.querySelector('#category');
  const scope = document.querySelector('#scope');
  const archive = document.querySelector('#archive');
  const mainEntries = document.querySelector('#main-entries');
  const entries = [...document.querySelectorAll('.entry')];
  const count = document.querySelector('#count');
  const empty = document.querySelector('#empty');
  const notice = document.querySelector('#notice');
  const quick = document.querySelector('.quick-categories');
  const nav = [...document.querySelectorAll('[data-scope]')];
  const norm = s => s.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim();
  const copyIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2"/></svg>';
  document.querySelectorAll('.copy').forEach(button => {
    const label = button.textContent.trim();
    button.innerHTML = copyIcon + '<span class="copy-label"></span>';
    button.querySelector('span').textContent = label;
    const name = button.closest('.entry').querySelector('h2').textContent.trim();
    button.title = 'Копировать ссылку: ' + name;
    button.setAttribute('aria-label', button.title);
  });
  nav.forEach(a => {
    const total = entries.filter(e => (e.dataset.status === 'archive') === (a.dataset.scope === 'archive')).length;
    a.querySelector('.nav-count').textContent = total;
  });
  const frequency = new Map();
  entries.filter(e => e.dataset.status !== 'archive').forEach(e => {
    const key = e.dataset.category;
    frequency.set(key, (frequency.get(key) || 0) + 1);
  });
  const frequent = [...frequency].sort((a,b) => b[1] - a[1]).slice(0,4).map(([key]) => key);
  for (const name of ['', ...frequent]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.category = name;
    button.textContent = name || 'Все категории';
    button.addEventListener('click', () => { category.value = name; filter(); });
    quick.append(button);
  }
  function filter() {
    const query = norm(search.value).replace(/\s*&\s*/g, ' & ');
    const terms = query.includes('&') ? [query] : query.split(/\s+/).filter(Boolean);
    const showArchive = scope.value === 'archive';
    archive.hidden = !showArchive;
    mainEntries.hidden = showArchive;
    const inScope = entries.filter(entry => (entry.dataset.status === 'archive') === showArchive);
    let visible = 0;
    for (const entry of entries) {
      const matches = (entry.dataset.status === 'archive') === showArchive
        && terms.every(t => norm(entry.dataset.search + ' ' + entry.dataset.category).replace(/\s*&\s*/g, ' & ').includes(t))
        && (!category.value || entry.dataset.category === category.value);
      entry.hidden = !matches;
      if (matches) visible++;
    }
    count.textContent = `Показано ${visible} из ${inScope.length}`;
    empty.hidden = visible > 0;
    document.querySelector('.results-heading h2').textContent = showArchive ? 'Закрытые предприятия' : 'Список предприятий';
    quick.hidden = showArchive;
    quick.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.category === category.value)));
    nav.forEach(a => {
      if (a.dataset.scope === scope.value) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }
  nav.forEach(a => a.addEventListener('click', event => {
    event.preventDefault();
    scope.value = a.dataset.scope;
    category.value = '';
    search.value = '';
    filter();
  }));
  search.addEventListener('input', filter);
  category.addEventListener('change', filter);
  scope.addEventListener('change', filter);
  let timer;
  async function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch (_) {}
    }
    const input = document.createElement('textarea');
    input.value = text;
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.append(input);
    input.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } finally { input.remove(); }
    return ok;
  }
  document.addEventListener('click', async event => {
    const button = event.target.closest('.copy');
    if (!button) return;
    const url = new URL(button.dataset.path, location.href).href;
    let ok = false;
    try { ok = await copy(url); } catch (_) {}
    notice.textContent = ok ? 'Ссылка скопирована' : url;
    clearTimeout(timer);
    timer = setTimeout(() => { notice.textContent = ''; }, 3500);
  });
  filter();
})();
