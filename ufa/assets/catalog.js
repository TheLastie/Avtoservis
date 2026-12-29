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
  const norm = s => s.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim();
  function filter() {
    const query = norm(search.value).replace(/\s*&\s*/g, ' & ');
    const terms = query.includes('&') ? [query] : query.split(/\s+/).filter(Boolean);
    const showArchive = scope.value === 'archive';
    archive.hidden = !showArchive;
    mainEntries.hidden = showArchive;
    const inScope = entries.filter(entry => (entry.dataset.status === 'archive') === showArchive);
    let visible = 0;
    for (const entry of entries) {
      const matches = (entry.dataset.status === 'archive') === showArchive &&
        terms.every(t => norm(entry.dataset.search).replace(/\s*&\s*/g, ' & ').includes(t)) &&
        (!category.value || entry.dataset.category === category.value);
      entry.hidden = !matches;
      if (matches) visible++;
    }
    count.textContent = `Показано ${visible} из ${inScope.length}`;
    empty.hidden = visible > 0;
  }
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
