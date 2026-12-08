import './style.css';
import { getCellContent, type CellId } from './content';
import { createCellViewer, type CellViewer } from './three/viewer';
import { renderPartChips } from './ui/chips';
import { renderInfoPanel } from './ui/info-panel';
import { UI_STRINGS } from './ui/strings';

const VALID_ROUTES: readonly CellId[] = ['vi-khuan', 'dong-vat', 'thuc-vat'];

export function getRouteFromHash(hash: string): CellId {
  const cleaned = hash.replace(/^#/, '') as CellId;
  return VALID_ROUTES.includes(cleaned) ? cleaned : 'vi-khuan';
}

let activeViewer: CellViewer | null = null;

function createToggleButton(
  id: string,
  label: string,
  initialPressed: boolean,
  onToggle: (pressed: boolean) => void,
): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = id;
  btn.textContent = label;
  btn.setAttribute('aria-pressed', String(initialPressed));
  btn.addEventListener('click', () => {
    const next = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(next));
    onToggle(next);
  });
  return btn;
}

function renderApp(): void {
  if (activeViewer) {
    activeViewer.dispose();
    activeViewer = null;
  }

  const app = document.querySelector<HTMLDivElement>('#app');
  if (!app) return;
  app.textContent = '';

  const route = getRouteFromHash(window.location.hash);

  // Header
  const header = document.createElement('header');
  const h1 = document.createElement('h1');
  const highlight = document.createElement('span');
  highlight.textContent = UI_STRINGS.cellTypes[route];
  h1.append(highlight, ` ${UI_STRINGS.appTitleSuffix}`);

  const subtitle = document.createElement('p');
  subtitle.textContent = UI_STRINGS.appSubtitle;
  header.append(h1, subtitle);

  // Cell type navigation
  const nav = document.createElement('nav');
  nav.className = 'nav';
  nav.setAttribute('aria-label', UI_STRINGS.cellNavLabel);
  for (const id of VALID_ROUTES) {
    const link = document.createElement('a');
    link.href = `#${id}`;
    link.textContent = UI_STRINGS.cellTypes[id];
    if (id === route) {
      link.setAttribute('aria-current', 'page');
    }
    nav.append(link);
  }

  const main = document.createElement('main');
  const content = getCellContent(route);

  if (!content) {
    const card = document.createElement('section');
    card.className = 'coming-soon';
    const title = document.createElement('h2');
    title.textContent = UI_STRINGS.comingSoonTitle;
    const desc = document.createElement('p');
    desc.textContent = UI_STRINGS.comingSoonDesc;
    card.append(title, desc);
    main.append(card);
  } else {
    // Stage (3D viewer)
    const stage = document.createElement('section');
    stage.className = 'stage';
    stage.id = 'stage';
    stage.setAttribute('aria-label', `${UI_STRINGS.stageAriaPrefix} ${content.ten}`);

    const stageMsg = document.createElement('p');
    stageMsg.className = 'stage-msg';
    stageMsg.id = 'msg';
    stageMsg.textContent = UI_STRINGS.loading3D;

    const labelsLayer = document.createElement('div');
    labelsLayer.className = 'labels-layer';
    labelsLayer.id = 'labels';

    const tools = document.createElement('div');
    tools.className = 'tools';

    // Panel (Info + Chips)
    const panel = document.createElement('aside');
    panel.className = 'panel';

    const tabs = document.createElement('div');
    tabs.className = 'tabs';
    tabs.setAttribute('role', 'tablist');

    const infoTab = document.createElement('button');
    infoTab.type = 'button';
    infoTab.setAttribute('role', 'tab');
    infoTab.setAttribute('aria-selected', 'true');
    infoTab.textContent = UI_STRINGS.tabs.info;
    tabs.append(infoTab);

    const infoBox = document.createElement('div');
    infoBox.id = 'info';

    const chipsBox = document.createElement('div');
    chipsBox.className = 'chips';
    chipsBox.id = 'chips';

    panel.append(tabs, infoBox, chipsBox);

    const presentKeys = new Set(content.bo_phan.map((p) => p.key));
    const studentNotes = new Map<string, string>();
    for (const part of content.bo_phan) {
      if (part.hs_mau) {
        studentNotes.set(part.key, part.hs_mau);
      }
    }

    let selectedKey: string | null = null;

    const selectPart = (key: string) => {
      selectedKey = key;
      activeViewer?.setSelection(key);
      renderInfoPanel({
        container: infoBox,
        content,
        selectedKey,
        presentKeys,
        studentNotes,
      });
      renderPartChips({
        container: chipsBox,
        parts: content.bo_phan,
        presentKeys,
        selectedKey,
        onSelect: selectPart,
      });
    };

    const btnCut = createToggleButton('bCut', UI_STRINGS.tools.cutaway, true, (on) => {
      activeViewer?.setCutaway(on);
    });
    const btnLab = createToggleButton('bLab', UI_STRINGS.tools.labels, true, (on) => {
      activeViewer?.setShowLabels(on);
    });
    const btnRot = createToggleButton('bRot', UI_STRINGS.tools.autoRotate, false, (on) => {
      activeViewer?.setAutoRotate(on);
    });
    const btnReset = document.createElement('button');
    btnReset.type = 'button';
    btnReset.id = 'bReset';
    btnReset.textContent = UI_STRINGS.tools.reset;
    btnReset.addEventListener('click', () => activeViewer?.resetView());

    tools.append(btnCut, btnLab, btnRot, btnReset);
    stage.append(stageMsg, labelsLayer, tools);
    main.append(stage, panel);

    renderInfoPanel({
      container: infoBox,
      content,
      selectedKey,
      presentKeys,
      studentNotes,
    });
    renderPartChips({
      container: chipsBox,
      parts: content.bo_phan,
      presentKeys,
      selectedKey,
      onSelect: selectPart,
    });

    // Mount into DOM before measuring stage dimensions for WebGL
    const footer = document.createElement('footer');
    footer.textContent = UI_STRINGS.footer;
    app.append(header, nav, main, footer);

    try {
      activeViewer = createCellViewer({
        stageElement: stage,
        labelsElement: labelsLayer,
        content,
        onPick: selectPart,
      });
      stageMsg.textContent = '';
    } catch {
      stageMsg.textContent = UI_STRINGS.webglError;
    }
    return;
  }

  const footer = document.createElement('footer');
  footer.textContent = UI_STRINGS.footer;
  app.append(header, nav, main, footer);
}

window.addEventListener('hashchange', renderApp);
renderApp();
