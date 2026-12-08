import { getCellContent, type CellId } from '../content';
import { UI_STRINGS } from './strings';

function createCellArtwork(id: CellId): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '140');
  svg.setAttribute('height', '96');
  svg.setAttribute('viewBox', '0 0 140 96');
  svg.setAttribute('aria-hidden', 'true');

  if (id === 'thuc-vat') {
    const outer = document.createElementNS(ns, 'rect');
    outer.setAttribute('x', '18');
    outer.setAttribute('y', '12');
    outer.setAttribute('width', '104');
    outer.setAttribute('height', '72');
    outer.setAttribute('rx', '16');
    outer.setAttribute('fill', '#d6f0d0');
    outer.setAttribute('stroke', '#3d7e2b');
    outer.setAttribute('stroke-width', '5');

    const vac = document.createElementNS(ns, 'ellipse');
    vac.setAttribute('cx', '82');
    vac.setAttribute('cy', '50');
    vac.setAttribute('rx', '26');
    vac.setAttribute('ry', '20');
    vac.setAttribute('fill', '#7dd3fc');
    vac.setAttribute('opacity', '0.85');

    const nuc = document.createElementNS(ns, 'circle');
    nuc.setAttribute('cx', '44');
    nuc.setAttribute('cy', '38');
    nuc.setAttribute('r', '13');
    nuc.setAttribute('fill', '#8b5cf6');

    const c1 = document.createElementNS(ns, 'ellipse');
    c1.setAttribute('cx', '42');
    c1.setAttribute('cy', '66');
    c1.setAttribute('rx', '10');
    c1.setAttribute('ry', '5.5');
    c1.setAttribute('fill', '#16a34a');

    const c2 = document.createElementNS(ns, 'ellipse');
    c2.setAttribute('cx', '98');
    c2.setAttribute('cy', '26');
    c2.setAttribute('rx', '9');
    c2.setAttribute('ry', '5');
    c2.setAttribute('fill', '#16a34a');

    svg.append(outer, vac, nuc, c1, c2);
  } else if (id === 'dong-vat') {
    const outer = document.createElementNS(ns, 'ellipse');
    outer.setAttribute('cx', '70');
    outer.setAttribute('cy', '48');
    outer.setAttribute('rx', '46');
    outer.setAttribute('ry', '36');
    outer.setAttribute('fill', '#fef3c7');
    outer.setAttribute('stroke', '#d99b38');
    outer.setAttribute('stroke-width', '4');

    const nuc = document.createElementNS(ns, 'circle');
    nuc.setAttribute('cx', '68');
    nuc.setAttribute('cy', '46');
    nuc.setAttribute('r', '15');
    nuc.setAttribute('fill', '#8b5cf6');

    const nucl = document.createElementNS(ns, 'circle');
    nucl.setAttribute('cx', '70');
    nucl.setAttribute('cy', '46');
    nucl.setAttribute('r', '5.5');
    nucl.setAttribute('fill', '#4c1d95');

    const mito = document.createElementNS(ns, 'ellipse');
    mito.setAttribute('cx', '96');
    mito.setAttribute('cy', '60');
    mito.setAttribute('rx', '10');
    mito.setAttribute('ry', '5');
    mito.setAttribute('transform', 'rotate(-24 96 60)');
    mito.setAttribute('fill', '#ea580c');

    const golgi = document.createElementNS(ns, 'path');
    golgi.setAttribute('d', 'M38 56 Q44 48 50 56');
    golgi.setAttribute('stroke', '#db2777');
    golgi.setAttribute('stroke-width', '4');
    golgi.setAttribute('stroke-linecap', 'round');
    golgi.setAttribute('fill', 'none');

    svg.append(outer, nuc, nucl, mito, golgi);
  } else {
    const tail = document.createElementNS(ns, 'path');
    tail.setAttribute('d', 'M106 54 Q124 68 106 80 T66 84');
    tail.setAttribute('stroke', '#0f766e');
    tail.setAttribute('stroke-width', '3.5');
    tail.setAttribute('fill', 'none');
    tail.setAttribute('stroke-linecap', 'round');

    const body = document.createElementNS(ns, 'rect');
    body.setAttribute('x', '22');
    body.setAttribute('y', '24');
    body.setAttribute('width', '88');
    body.setAttribute('height', '40');
    body.setAttribute('rx', '20');
    body.setAttribute('fill', '#dcfce7');
    body.setAttribute('stroke', '#15803d');
    body.setAttribute('stroke-width', '4');

    const dna = document.createElementNS(ns, 'path');
    dna.setAttribute('d', 'M54 44 C60 32, 74 56, 82 40 C86 34, 92 48, 96 42');
    dna.setAttribute('stroke', '#ea580c');
    dna.setAttribute('stroke-width', '3.5');
    dna.setAttribute('fill', 'none');
    dna.setAttribute('stroke-linecap', 'round');

    const plas = document.createElementNS(ns, 'circle');
    plas.setAttribute('cx', '39');
    plas.setAttribute('cy', '44');
    plas.setAttribute('r', '7');
    plas.setAttribute('stroke', '#0d9488');
    plas.setAttribute('stroke-width', '2.8');
    plas.setAttribute('fill', 'none');

    svg.append(tail, body, dna, plas);
  }

  return svg;
}

export function renderHomePage(container: HTMLElement): void {
  const wrap = document.createElement('div');
  wrap.className = 'page-wrap';

  // Hero
  const hero = document.createElement('section');
  hero.className = 'hero';

  const heroLeft = document.createElement('div');
  const eyebrow = document.createElement('span');
  eyebrow.className = 'eyebrow';
  eyebrow.textContent = UI_STRINGS.home.eyebrow;

  const h1 = document.createElement('h1');
  h1.textContent = UI_STRINGS.home.heroTitle;

  const desc = document.createElement('p');
  desc.className = 'hero-desc';
  desc.textContent = UI_STRINGS.home.heroDesc;

  const actions = document.createElement('div');
  actions.className = 'hero-actions';

  const ctaPrimary = document.createElement('a');
  ctaPrimary.className = 'cta-primary';
  ctaPrimary.href = '#thuc-vat';
  ctaPrimary.textContent = UI_STRINGS.home.ctaPrimary;

  const ctaSecondary = document.createElement('a');
  ctaSecondary.className = 'cta-secondary';
  ctaSecondary.href = '#so-sanh';
  ctaSecondary.textContent = UI_STRINGS.home.ctaSecondary;

  actions.append(ctaPrimary, ctaSecondary);
  heroLeft.append(eyebrow, h1, desc, actions);

  const statsGrid = document.createElement('div');
  statsGrid.className = 'hero-stats';
  for (const stat of UI_STRINGS.home.stats) {
    const card = document.createElement('div');
    card.className = 'stat-card';
    const val = document.createElement('span');
    val.className = 'stat-value';
    val.textContent = stat.value;
    const lbl = document.createElement('span');
    lbl.className = 'stat-label';
    lbl.textContent = stat.label;
    card.append(val, lbl);
    statsGrid.append(card);
  }

  hero.append(heroLeft, statsGrid);

  // Catalog Section
  const catHead = document.createElement('div');
  catHead.className = 'section-head';
  const catTitle = document.createElement('h2');
  catTitle.textContent = UI_STRINGS.home.catalogTitle;
  const catDesc = document.createElement('p');
  catDesc.textContent = UI_STRINGS.home.catalogDesc;
  catHead.append(catTitle, catDesc);

  const grid = document.createElement('div');
  grid.className = 'cell-grid';

  const orderedCells: readonly CellId[] = ['thuc-vat', 'dong-vat', 'vi-khuan'];
  for (const id of orderedCells) {
    const content = getCellContent(id);
    const card = document.createElement('article');
    card.className = 'cell-card';

    const art = document.createElement('div');
    art.className = 'cell-card-art';
    art.append(createCellArtwork(id));

    const badge = document.createElement('span');
    badge.className = 'cell-card-badge';
    badge.textContent = UI_STRINGS.cellBadges[id];

    const title = document.createElement('h3');
    title.textContent = UI_STRINGS.cellTypes[id];

    const intro = document.createElement('p');
    intro.textContent = content.gioi_thieu;

    const foot = document.createElement('div');
    foot.className = 'cell-card-footer';

    const count = document.createElement('span');
    count.className = 'part-count';
    count.textContent = `${content.bo_phan.length} bộ phận 3D`;

    const link = document.createElement('a');
    link.className = 'card-link';
    link.href = `#${id}`;
    link.textContent = `${UI_STRINGS.home.openModel} →`;

    foot.append(count, link);
    card.append(art, badge, title, intro, foot);
    grid.append(card);
  }

  // Feature Highlights
  const featHead = document.createElement('div');
  featHead.className = 'section-head';
  const featTitle = document.createElement('h2');
  featTitle.textContent = UI_STRINGS.home.featuresTitle;
  featHead.append(featTitle);

  const featGrid = document.createElement('div');
  featGrid.className = 'feature-grid';
  for (const feat of UI_STRINGS.home.features) {
    const card = document.createElement('div');
    card.className = 'feature-card';
    const h3 = document.createElement('h3');
    h3.textContent = feat.title;
    const p = document.createElement('p');
    p.textContent = feat.desc;
    card.append(h3, p);
    featGrid.append(card);
  }

  wrap.append(hero, catHead, grid, featHead, featGrid);
  container.append(wrap);
}
