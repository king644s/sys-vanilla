// "Light that responds to you" orb on the About page: cycles scenes + control nodes.

import { icon, registerComponent } from '../ui.js';

const SCENES = [
  { id: 'movie', label: 'Movie night', tone: '2700K', core: '#FFBA5C', glow: 'rgba(255, 186, 92, 0.5)' },
  { id: 'morning', label: 'Morning', tone: '5000K', core: '#C5D8FF', glow: 'rgba(186, 214, 255, 0.48)' },
  { id: 'home', label: 'Lived-in', tone: '3500K', core: '#8F8DF0', glow: 'rgba(143, 141, 240, 0.5)' },
];

const NODES = [
  { id: 'app', label: 'App', icon: 'Smartphone', angle: -90 },
  { id: 'voice', label: 'Voice', icon: 'Mic2', angle: 30 },
  { id: 'switch', label: 'Switch', icon: 'ToggleLeft', angle: 150 },
];

const SCENE_MS = 3600;
const NODE_MS = 2400;

const round = (n) => Math.round(n * 1000) / 1000;

function orbitPoint(angleDeg, radius = 39) {
  const rad = (angleDeg * Math.PI) / 180;
  return { left: `${round(50 + radius * Math.cos(rad))}%`, top: `${round(50 + radius * Math.sin(rad))}%` };
}

function tickMarks() {
  const lines = Array.from({ length: 72 }, (_, i) => {
    const angle = (i * 5 * Math.PI) / 180;
    const major = i % 6 === 0;
    const inner = major ? 91.5 : 94.2;
    const outer = 98;
    return `<line x1="${round(100 + inner * Math.cos(angle))}" y1="${round(100 + inner * Math.sin(angle))}" x2="${round(100 + outer * Math.cos(angle))}" y2="${round(100 + outer * Math.sin(angle))}" stroke="currentColor" stroke-width="${major ? 1.1 : 0.6}" stroke-linecap="round" opacity="${major ? 0.9 : 0.45}"/>`;
  });
  return `<g class="text-border-high/70">${lines.join('')}</g>`;
}

function sceneMarkup(scene) {
  return `
    <span class="font-display text-lg md:text-xl text-cream font-semibold tracking-tight leading-none">${scene.label}</span>
    <span class="eyebrow mt-1.5">${scene.tone}</span>`;
}

export function responsiveLightOrb() {
  const scene = SCENES[0];
  return `
    <figure data-component="light-orb" class="respond-orb relative mx-auto aspect-square w-72 md:w-80"
      style="--respond-core:${scene.core};--respond-glow:${scene.glow}"
      aria-label="Adaptive light commanded by app, voice, and smart switches — shifting from movie night to morning to a lived-in home.">
      <div class="respond-orb__bloom" aria-hidden="true"></div>
      <div class="respond-orb__echo" aria-hidden="true"></div>
      <div class="respond-orb__echo respond-orb__echo--late" aria-hidden="true"></div>
      <div class="respond-orb__scanner" aria-hidden="true"></div>

      <svg class="absolute inset-0 h-full w-full pointer-events-none" viewBox="0 0 200 200" fill="none" aria-hidden="true">
        ${tickMarks()}
        <circle cx="100" cy="100" r="78" class="respond-orb__track" stroke="currentColor" stroke-width="0.6" stroke-dasharray="2.2 5.4"/>
        <circle cx="100" cy="100" r="58" class="text-gold/35" stroke="currentColor" stroke-width="0.7"/>
        <circle class="respond-orb__arc" cx="100" cy="100" r="68" stroke-width="1.45" stroke-linecap="round" stroke-dasharray="48 380"/>
      </svg>

      <div class="respond-orb__core">
        <div class="respond-orb__fixture" aria-hidden="true"><span class="respond-orb__fixture-lens"></span></div>
        <span data-orb-scene class="respond-orb__scene flex flex-col items-center">${sceneMarkup(scene)}</span>
      </div>

      ${NODES.map((node, index) => {
        const pos = orbitPoint(node.angle);
        const north = node.angle === -90;
        return `
        <div data-orb-node="${index}" class="respond-orb__node${index === 0 ? ' is-active' : ''}${north ? ' respond-orb__node--north' : ''}" style="left:${pos.left};top:${pos.top}">
          <div class="respond-orb__node-icon">${icon(node.icon, 'respond-orb__node-glyph w-3.5 h-3.5', { strokeWidth: 1.6 })}</div>
          <span class="respond-orb__node-label">${node.label}</span>
        </div>`;
      }).join('')}
    </figure>`;
}

registerComponent('light-orb', (root) => {
  const sceneEl = root.querySelector('[data-orb-scene]');
  const nodeEls = [...root.querySelectorAll('[data-orb-node]')];
  let sceneIndex = 0;
  let nodeIndex = 0;
  let sceneTimer;
  let nodeTimer;

  let currentScene = sceneEl;
  const swapScene = () => {
    const scene = SCENES[sceneIndex];
    root.style.setProperty('--respond-core', scene.core);
    root.style.setProperty('--respond-glow', scene.glow);
    const fresh = currentScene.cloneNode(false);
    fresh.innerHTML = sceneMarkup(scene);
    currentScene.replaceWith(fresh);
    currentScene = fresh;
  };

  const showNode = () => nodeEls.forEach((el, i) => el.classList.toggle('is-active', i === nodeIndex));

  const start = () => {
    if (sceneTimer != null) return;
    sceneTimer = window.setInterval(() => {
      sceneIndex = (sceneIndex + 1) % SCENES.length;
      swapScene();
    }, SCENE_MS);
    nodeTimer = window.setInterval(() => {
      nodeIndex = (nodeIndex + 1) % NODES.length;
      showNode();
    }, NODE_MS);
  };
  const stop = () => {
    window.clearInterval(sceneTimer);
    window.clearInterval(nodeTimer);
    sceneTimer = nodeTimer = undefined;
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(
    ([entry]) => (entry.isIntersecting ? start() : stop()),
    { threshold: 0.35 },
  );
  observer.observe(root);
  return () => {
    observer.disconnect();
    stop();
  };
});
