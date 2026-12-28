import * as THREE from './assets/three.module.js';

const menuButton = document.querySelector('.menu-button');
const mainNav = document.querySelector('.main-nav');

menuButton.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});

mainNav.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
});

const filterButtons = document.querySelectorAll('.series-button');
const watchCards = document.querySelectorAll('.watch-card');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filterButtons.forEach((item) => item.classList.remove('active'));
    button.classList.add('active');

    const filter = button.dataset.filter;
    watchCards.forEach((card) => {
      card.classList.toggle('hidden', filter !== 'all' && card.dataset.category !== filter);
    });
  });
});

const detailPanel = document.querySelector('.detail-panel');
const panelOverlay = document.querySelector('.panel-overlay');
const closePanel = document.querySelector('.panel-close');
const previewStage = document.querySelector('.preview-stage');
const canvas = document.querySelector('.watch-canvas');
const angleOutput = document.querySelector('.angle-output');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
camera.position.set(0, 0, 7);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

scene.add(new THREE.HemisphereLight(0xffffff, 0x40372c, 2.4));
const keyLight = new THREE.DirectionalLight(0xfff6df, 4.2);
keyLight.position.set(4, 5, 7);
scene.add(keyLight);
const rimLight = new THREE.DirectionalLight(0xcce2ff, 2.2);
rimLight.position.set(-5, -2, 4);
scene.add(rimLight);

const watch = new THREE.Group();
scene.add(watch);

const steel = new THREE.MeshStandardMaterial({ color: 0xc8c5bd, metalness: 0.92, roughness: 0.18 });
const darkSteel = new THREE.MeshStandardMaterial({ color: 0x343532, metalness: 0.72, roughness: 0.24 });
const dialMaterial = new THREE.MeshStandardMaterial({ color: 0xe8e4d8, metalness: 0.15, roughness: 0.34 });
const strapMaterial = new THREE.MeshStandardMaterial({ color: 0x5a3c2d, roughness: 0.72 });

const caseBack = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.34, 64), darkSteel);
caseBack.rotation.x = Math.PI / 2;
caseBack.position.z = -0.02;
watch.add(caseBack);

const caseBody = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.28, 64), steel);
caseBody.rotation.x = Math.PI / 2;
caseBody.position.z = 0.12;
watch.add(caseBody);

const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.09, 16, 64), steel);
bezel.position.z = 0.32;
watch.add(bezel);

const dial = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.025, 64), dialMaterial);
dial.rotation.x = Math.PI / 2;
dial.position.z = 0.29;
watch.add(dial);

for (let index = 0; index < 12; index += 1) {
  const angle = index * Math.PI / 6;
  const marker = new THREE.Mesh(
    new THREE.BoxGeometry(index % 3 === 0 ? 0.12 : 0.07, index % 3 === 0 ? 0.26 : 0.18, 0.025),
    index % 3 === 0 ? darkSteel : steel
  );
  marker.position.set(Math.sin(angle) * 0.78, Math.cos(angle) * 0.78, 0.34);
  marker.rotation.z = -angle;
  watch.add(marker);
}

const minuteHand = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.82, 0.035), darkSteel);
minuteHand.position.set(0.18, 0.38, 0.38);
minuteHand.rotation.z = -0.38;
watch.add(minuteHand);

const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.58, 0.038), darkSteel);
hourHand.position.set(-0.15, 0.25, 0.39);
hourHand.rotation.z = 0.72;
watch.add(hourHand);

const handPin = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 32), steel);
handPin.rotation.x = Math.PI / 2;
handPin.position.z = 0.43;
watch.add(handPin);

const upperStrap = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.75, 0.16, 8, 8, 2), strapMaterial);
upperStrap.position.y = 1.95;
watch.add(upperStrap);

const lowerStrap = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.75, 0.16, 8, 8, 2), strapMaterial);
lowerStrap.position.y = -1.95;
watch.add(lowerStrap);

const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 24), steel);
crown.rotation.z = Math.PI / 2;
crown.position.set(1.42, 0, 0.1);
watch.add(crown);

let previewScale = 1;
let previewYaw = 0;
let previewPitch = -0.08;

function normalizeAngle(angle) {
  return ((Math.round(angle * 180 / Math.PI) % 360) + 360) % 360;
}

function applyPreviewTransform() {
  watch.rotation.y = previewYaw;
  watch.rotation.x = previewPitch;
  watch.scale.setScalar(previewScale);
  angleOutput.textContent = `${normalizeAngle(previewYaw)}°`;
}

function resetPreview() {
  previewScale = 1;
  previewYaw = 0;
  previewPitch = -0.08;
  applyPreviewTransform();
}

function openPanel(card) {
  if (card) {
    const cardTitle = card.querySelector('.watch-meta h3')?.textContent || '經典，重新定義。';
    const category = card.dataset.category;
    strapMaterial.color.set(category === 'sport' ? 0x202824 : 0x5a3c2d);
    dialMaterial.color.set(category === 'sport' ? 0x1d2928 : 0xe8e4d8);
    detailPanel.querySelector('.preview-eyebrow').textContent = cardTitle.toUpperCase();
    detailPanel.querySelector('h2').textContent = '經典，重新定義。';
  }
  resetPreview();
  detailPanel.classList.add('open');
  panelOverlay.classList.add('open');
  detailPanel.setAttribute('aria-hidden', 'false');
}

function closeDetailPanel() {
  detailPanel.classList.remove('open');
  panelOverlay.classList.remove('open');
  detailPanel.setAttribute('aria-hidden', 'true');
}

document.querySelectorAll('.watch-card').forEach((card) => {
  card.querySelector('.watch-image').addEventListener('click', (event) => {
    event.preventDefault();
    openPanel(card);
  });
});

document.querySelectorAll('[data-preview-action]').forEach((button) => {
  button.addEventListener('click', () => {
    const action = button.dataset.previewAction;
    if (action === 'zoom-in') previewScale = Math.min(2.2, previewScale + 0.15);
    if (action === 'zoom-out') previewScale = Math.max(0.75, previewScale - 0.15);
    if (action === 'view-left') previewYaw -= Math.PI / 12;
    if (action === 'view-right') previewYaw += Math.PI / 12;
    if (action === 'reset') resetPreview();
    if (action !== 'reset') applyPreviewTransform();
  });
});

previewStage.addEventListener('wheel', (event) => {
  event.preventDefault();
  previewScale = Math.max(0.75, Math.min(2.2, previewScale + (event.deltaY < 0 ? 0.12 : -0.12)));
  applyPreviewTransform();
}, { passive: false });

let dragStartX = 0;
let dragStartY = 0;
let dragYaw = 0;
let dragPitch = 0;
let isDragging = false;

previewStage.addEventListener('pointerdown', (event) => {
  isDragging = true;
  dragStartX = event.clientX;
  dragStartY = event.clientY;
  dragYaw = previewYaw;
  dragPitch = previewPitch;
  previewStage.classList.add('dragging');
  previewStage.setPointerCapture(event.pointerId);
});

previewStage.addEventListener('pointermove', (event) => {
  if (!isDragging) return;
  previewYaw = dragYaw + (event.clientX - dragStartX) * 0.012;
  previewPitch = Math.max(-1.1, Math.min(1.1, dragPitch + (event.clientY - dragStartY) * 0.008));
  applyPreviewTransform();
});

previewStage.addEventListener('pointerup', (event) => {
  isDragging = false;
  previewStage.classList.remove('dragging');
  previewStage.releasePointerCapture(event.pointerId);
});

previewStage.addEventListener('pointercancel', () => {
  isDragging = false;
  previewStage.classList.remove('dragging');
});

closePanel.addEventListener('click', closeDetailPanel);
panelOverlay.addEventListener('click', closeDetailPanel);

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeDetailPanel();
});

document.querySelector('.reserve-button').addEventListener('click', (event) => {
  event.currentTarget.textContent = '已加入預約名單';
  event.currentTarget.disabled = true;
});

function resizePreview() {
  const width = previewStage.clientWidth;
  const height = previewStage.clientHeight;
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

new ResizeObserver(resizePreview).observe(previewStage);
resizePreview();
applyPreviewTransform();

function renderWatch() {
  renderer.render(scene, camera);
  requestAnimationFrame(renderWatch);
}
renderWatch();
