import { UI_STRINGS } from './strings';

export function renderComparePage(container: HTMLElement): void {
  const wrap = document.createElement('div');
  wrap.className = 'page-wrap';

  const head = document.createElement('div');
  head.className = 'viewer-header';

  const titleBox = document.createElement('div');
  const h1 = document.createElement('h1');
  h1.textContent = UI_STRINGS.compare.title;
  const sub = document.createElement('p');
  sub.textContent = UI_STRINGS.compare.subtitle;
  titleBox.append(h1, sub);
  head.append(titleBox);

  const tableWrap = document.createElement('div');
  tableWrap.className = 'compare-wrap';

  const table = document.createElement('table');
  table.className = 'compare-table';

  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  const headers = [
    UI_STRINGS.compare.featureCol,
    UI_STRINGS.cellTypes['thuc-vat'],
    UI_STRINGS.cellTypes['dong-vat'],
    UI_STRINGS.cellTypes['vi-khuan'],
  ];
  for (const text of headers) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = text;
    headRow.append(th);
  }
  thead.append(headRow);

  const tbody = document.createElement('tbody');
  for (const row of UI_STRINGS.compare.rows) {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = row.label;

    const tdPlant = document.createElement('td');
    tdPlant.textContent = row.plant;

    const tdAnimal = document.createElement('td');
    tdAnimal.textContent = row.animal;

    const tdBacteria = document.createElement('td');
    tdBacteria.textContent = row.bacteria;

    tr.append(th, tdPlant, tdAnimal, tdBacteria);
    tbody.append(tr);
  }

  table.append(thead, tbody);
  tableWrap.append(table);

  // Quick links row
  const linksRow = document.createElement('div');
  linksRow.className = 'hero-actions';
  linksRow.style.marginTop = '20px';

  for (const id of ['thuc-vat', 'dong-vat', 'vi-khuan'] as const) {
    const a = document.createElement('a');
    a.className = 'cta-secondary';
    a.href = `#${id}`;
    a.textContent = `Xem 3D: ${UI_STRINGS.cellTypes[id]} →`;
    linksRow.append(a);
  }

  wrap.append(head, tableWrap, linksRow);
  container.append(wrap);
}
