import './style.css';
import * as THREE from 'three';
import { UI_STRINGS } from './ui/strings';

export type CellRoute = 'vi-khuan' | 'dong-vat' | 'thuc-vat';

const VALID_ROUTES: readonly CellRoute[] = ['vi-khuan', 'dong-vat', 'thuc-vat'];

export function getRouteFromHash(hash: string): CellRoute {
  const cleaned = hash.replace(/^#/, '') as CellRoute;
  return VALID_ROUTES.includes(cleaned) ? cleaned : 'vi-khuan';
}

function renderApp(): void {
  const app = document.querySelector<HTMLDivElement>('#app');
  if (!app) return;

  const route = getRouteFromHash(window.location.hash);

  app.innerHTML = '';

  const header = document.createElement('header');
  const h1 = document.createElement('h1');
  const span = document.createElement('span');
  span.textContent = UI_STRINGS.cellTypes[route];
  h1.append(span, ' 3D từ bản vẽ');

  const subtitle = document.createElement('p');
  subtitle.textContent = UI_STRINGS.appSubtitle;
  header.append(h1, subtitle);

  const nav = document.createElement('nav');
  nav.className = 'nav';
  nav.setAttribute('aria-label', 'Chọn loại tế bào');
  for (const id of VALID_ROUTES) {
    const a = document.createElement('a');
    a.href = `#${id}`;
    a.textContent = UI_STRINGS.cellTypes[id];
    if (id === route) {
      a.setAttribute('aria-current', 'page');
    }
    nav.append(a);
  }

  const main = document.createElement('main');
  const card = document.createElement('section');
  card.className = 'card';
  const status = document.createElement('p');
  status.textContent = `${UI_STRINGS.readyM0} (Three.js r${THREE.REVISION})`;
  card.append(status);
  main.append(card);

  const footer = document.createElement('footer');
  footer.textContent = UI_STRINGS.footer;

  app.append(header, nav, main, footer);
}

window.addEventListener('hashchange', renderApp);
renderApp();
