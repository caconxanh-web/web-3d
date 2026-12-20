import './style.css';
import { getCellContent, type CellId } from './content';
import { triggerBlobDownload } from './three/export';
import { createCellViewer, type CellViewer } from './three/viewer';
import { renderAiDetectivePage } from './ui/ai-detective';
import { createAskPanel } from './ui/ask-panel';
import { renderPartChips } from './ui/chips';
import { renderComparePage } from './ui/compare';
import { createDrawPanel } from './ui/draw-panel';
import { renderGamesHub } from './ui/games-hub';
import { renderKnowledgeHub } from './ui/hub-knowledge';
import { renderInfoPanel } from './ui/info-panel';
import { renderLabHub } from './ui/lab-hub';
import { createSiteNavbar, initSavedTheme, type AppRoute } from './ui/navbar';
import { createPlantTropismLab, type TropismLabController } from './ui/plant-tropism-lab';
import { createQuizPanel } from './ui/quiz';
import { renderStemExhibition } from './ui/stem-exhibition';
import { UI_STRINGS } from './ui/strings';

const VALID_ROUTES: readonly AppRoute[] = [
  'trang-chu',
  'lab-3d',
  'cam-ung-thuc-vat',
  'thuc-vat',
  'dong-vat',
  'vi-khuan',
  'nam-dam',
  'so-sanh',
  'ai-detective',
  'tro-choi',
  'trien-lam',
];

const IS_OFFLINE = import.meta.env.VITE_OFFLINE === 'true';

function isModelRoute(route: AppRoute): route is CellId {
  return (
    route === 'vi-khuan' ||
    route === 'dong-vat' ||
    route === 'thuc-vat' ||
    route === 'nam-dam'
  );
}

export function getRouteFromHash(hash: string): AppRoute {
  const cleaned = hash.replace(/^#/, '') as AppRoute;
  return VALID_ROUTES.includes(cleaned) ? cleaned : 'trang-chu';
}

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

function createLabSubNav(activeRoute: AppRoute): HTMLElement {
  const bar = document.createElement('nav');
  bar.className = 'lab-subnav';
  bar.setAttribute('aria-label', 'Chuyển nhanh mô hình 3D');

  const items: { route: AppRoute; label: string }[] = [
    { route: 'lab-3d', label: '← Phòng Lab & Mô phỏng' },
    { route: 'thuc-vat', label: '🌿 Thực vật' },
    { route: 'dong-vat', label: '🧬 Động vật' },
    { route: 'vi-khuan', label: '🦠 Vi khuẩn' },
    { route: 'nam-dam', label: '🍄 Nấm đảm' },
    { route: 'so-sanh', label: '📊 So sánh' },
  ];

  for (const item of items) {
    const a = document.createElement('a');
    a.href = `#${item.route}`;
    a.textContent = item.label;
    if (item.route === activeRoute) {
      a.setAttribute('aria-current', 'page');
    }
    bar.append(a);
  }
  return bar;
}

initSavedTheme();

const app = document.querySelector<HTMLDivElement>('#app');
let activeViewer: CellViewer | null = null;
let activeTropismLab: TropismLabController | null = null;

if (app) {
  const navbar = createSiteNavbar(getRouteFromHash(window.location.hash));
  const main = document.createElement('main');
  main.id = 'main-content';

  const footer = document.createElement('footer');
  footer.className = 'site-footer';

  const footInner = document.createElement('div');
  footInner.className = 'footer-inner';

  const footLeft = document.createElement('div');
  footLeft.className = 'footer-col footer-left';

  const copyPortal = document.createElement('span');
  copyPortal.className = 'footer-badge';
  copyPortal.textContent = UI_STRINGS.copyright.portal;

  const copyOwner = document.createElement('p');
  copyOwner.className = 'copyright-owner';
  copyOwner.textContent = UI_STRINGS.copyright.owner;

  const copySchool = document.createElement('p');
  copySchool.className = 'copyright-school';
  copySchool.textContent = UI_STRINGS.copyright.school;

  footLeft.append(copyPortal, copyOwner, copySchool);

  const footRight = document.createElement('div');
  footRight.className = 'footer-col footer-right';

  const copyRights = document.createElement('p');
  copyRights.className = 'copyright-rights';
  copyRights.textContent = UI_STRINGS.copyright.rights;

  footRight.append(copyRights);

  const footBottom = document.createElement('div');
  footBottom.className = 'footer-bottom';

  const footNote = document.createElement('p');
  footNote.className = 'copyright-note';
  footNote.textContent = UI_STRINGS.footer;

  const tagRow = document.createElement('div');
  tagRow.className = 'footer-tags';
  for (const label of UI_STRINGS.copyright.tags) {
    const chip = document.createElement('span');
    chip.className = 'footer-tag';
    chip.textContent = label;
    tagRow.append(chip);
  }

  footBottom.append(footNote, tagRow);
  footInner.append(footLeft, footRight);
  footer.append(footInner, footBottom);

  app.append(navbar.headerElement, main, footer, navbar.bottomNavElement);

  const renderModelPage = (route: CellId) => {
    const content = getCellContent(route);
    const wrap = document.createElement('div');
    wrap.className = 'page-wrap';

    wrap.append(createLabSubNav(route));

    const header = document.createElement('div');
    header.className = 'viewer-header';

    const titleBox = document.createElement('div');
    const badge = document.createElement('span');
    badge.className = 'cell-card-badge';
    badge.textContent = UI_STRINGS.cellBadges[route];

    const h1 = document.createElement('h1');
    h1.style.marginTop = '8px';
    h1.textContent = UI_STRINGS.cellTypes[route];

    const subtitle = document.createElement('p');
    subtitle.textContent = UI_STRINGS.appSubtitle;
    titleBox.append(badge, h1, subtitle);
    header.append(titleBox);

    const grid = document.createElement('div');
    grid.className = 'viewer-grid';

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

    // Panel with 4 tabs: Bộ phận, Bản vẽ -> 3D, Đố vui, Hỏi AI
    const panel = document.createElement('aside');
    panel.className = 'panel';

    const tabs = document.createElement('div');
    tabs.className = 'tabs';
    tabs.setAttribute('role', 'tablist');

    const tabDefs = [
      { id: 'info', label: UI_STRINGS.tabs.info },
      { id: 'draw', label: UI_STRINGS.tabs.draw },
      { id: 'quiz', label: UI_STRINGS.tabs.quiz },
      { id: 'ask', label: UI_STRINGS.tabs.ask },
    ] as const;

    let presentKeys = new Set(content.bo_phan.map((p) => p.key));
    let studentNotes = new Map<string, string>();
    for (const part of content.bo_phan) {
      if (part.hs_mau) {
        studentNotes.set(part.key, part.hs_mau);
      }
    }
    let selectedKey: string | null = null;

    const infoView = document.createElement('div');
    infoView.className = 'view';
    infoView.id = 'v-info';
    const infoBox = document.createElement('div');
    infoBox.id = 'info';
    infoView.append(infoBox);

    const quizCtrl = createQuizPanel(content);
    const quizView = document.createElement('div');
    quizView.className = 'view';
    quizView.id = 'v-quiz';
    quizView.hidden = true;
    quizView.append(quizCtrl.element);

    const askCtrl = createAskPanel(content, IS_OFFLINE);
    const askView = document.createElement('div');
    askView.className = 'view';
    askView.id = 'v-ask';
    askView.hidden = true;
    askView.append(askCtrl.element);

    const chipsBox = document.createElement('div');
    chipsBox.className = 'chips';
    chipsBox.id = 'chips';

    const refreshInfoAndChips = () => {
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

    const drawView = document.createElement('div');
    drawView.className = 'view';
    drawView.id = 'v-draw';
    drawView.hidden = true;
    drawView.append(
      createDrawPanel({
        content,
        isOffline: IS_OFFLINE,
        onApplyDrawing: (result, confirmed) => {
          if (!activeViewer) return;
          const mapped = activeViewer.applyDrawingLayout(result, confirmed);
          presentKeys = mapped.presentKeys;
          studentNotes = mapped.studentNotes;
          refreshInfoAndChips();
        },
        onResetAll: () => {
          activeViewer?.resetModelLayout();
          presentKeys = new Set(content.bo_phan.map((p) => p.key));
          studentNotes = new Map<string, string>();
          for (const part of content.bo_phan) {
            if (part.hs_mau) studentNotes.set(part.key, part.hs_mau);
          }
          refreshInfoAndChips();
        },
      }),
    );

    const viewMap: Record<string, HTMLElement> = {
      info: infoView,
      draw: drawView,
      quiz: quizView,
      ask: askView,
    };

    const tabButtons: HTMLButtonElement[] = [];
    for (const def of tabDefs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = `tab-${def.id}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(def.id === 'info'));
      btn.textContent = def.label;
      btn.addEventListener('click', () => {
        for (const other of tabButtons) {
          other.setAttribute('aria-selected', String(other === btn));
        }
        for (const [id, el] of Object.entries(viewMap)) {
          el.hidden = id !== def.id;
        }
        quizCtrl.setActive(def.id === 'quiz');
      });
      tabButtons.push(btn);
      tabs.append(btn);
    }

    const exportBox = document.createElement('div');
    exportBox.className = 'export-box';

    const expTitle = document.createElement('h3');
    expTitle.textContent = UI_STRINGS.export.title;

    const expDrop = document.createElement('div');
    expDrop.className = 'drop';

    const expMsg = document.createElement('p');
    expMsg.className = 'small';
    expMsg.id = 'dlMsg';
    expMsg.setAttribute('aria-live', 'polite');

    const btnPng = document.createElement('button');
    btnPng.type = 'button';
    btnPng.id = 'dlPng';
    btnPng.textContent = UI_STRINGS.export.pngBtn;
    btnPng.addEventListener('click', async () => {
      if (!activeViewer) return;
      try {
        const blob = await activeViewer.exportPng();
        triggerBlobDownload(blob, `${content.id}-3d.png`);
        expMsg.textContent = UI_STRINGS.export.donePng;
      } catch {
        expMsg.textContent = UI_STRINGS.export.errorExport;
      }
    });

    const btnGlb = document.createElement('button');
    btnGlb.type = 'button';
    btnGlb.id = 'dlGlb';
    btnGlb.textContent = UI_STRINGS.export.glbBtn;
    btnGlb.addEventListener('click', async () => {
      if (!activeViewer) return;
      try {
        const blob = await activeViewer.exportGlb();
        triggerBlobDownload(blob, `${content.id}-3d.glb`);
        expMsg.textContent = UI_STRINGS.export.doneGlb;
      } catch {
        expMsg.textContent = UI_STRINGS.export.errorExport;
      }
    });

    expDrop.append(btnPng, btnGlb);

    if (!IS_OFFLINE) {
      const linkOffline = document.createElement('a');
      linkOffline.className = 'export-link';
      linkOffline.id = 'dlHtml';
      linkOffline.href = '/te-bao-3d-offline.html';
      linkOffline.download = 'te-bao-3d-offline.html';
      linkOffline.textContent = UI_STRINGS.export.offlineBtn;
      expDrop.append(linkOffline);
    }

    const expHint = document.createElement('p');
    expHint.className = 'small';
    expHint.textContent = UI_STRINGS.export.offlineHint;

    exportBox.append(expTitle, expDrop, expMsg, expHint);

    panel.append(tabs, infoView, drawView, quizView, askView, chipsBox, exportBox);

    const selectPart = (key: string) => {
      selectedKey = key;
      activeViewer?.setSelection(key);
      askCtrl.setSelectedKey(key);
      quizCtrl.handlePartPick(key);
      refreshInfoAndChips();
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
    grid.append(stage, panel);
    wrap.append(header, grid);
    main.append(wrap);

    refreshInfoAndChips();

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
  };

  const renderRoute = () => {
    if (activeViewer) {
      activeViewer.dispose();
      activeViewer = null;
    }
    if (activeTropismLab) {
      activeTropismLab.dispose();
      activeTropismLab = null;
    }

    const route = getRouteFromHash(window.location.hash);
    navbar.setActiveRoute(route);
    main.textContent = '';

    if (route === 'trang-chu') {
      renderKnowledgeHub(main);
    } else if (route === 'lab-3d') {
      renderLabHub(main);
    } else if (route === 'cam-ung-thuc-vat') {
      activeTropismLab = createPlantTropismLab();
      main.append(activeTropismLab.element);
    } else if (route === 'ai-detective') {
      renderAiDetectivePage(main);
    } else if (route === 'tro-choi') {
      renderGamesHub(main);
    } else if (route === 'trien-lam') {
      renderStemExhibition(main);
    } else if (route === 'so-sanh') {
      const subWrap = document.createElement('div');
      subWrap.className = 'page-wrap';
      subWrap.style.paddingBottom = '0';
      subWrap.append(createLabSubNav('so-sanh'));
      main.append(subWrap);
      renderComparePage(main);
    } else if (isModelRoute(route)) {
      renderModelPage(route);
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  window.addEventListener('hashchange', renderRoute);
  renderRoute();
}
