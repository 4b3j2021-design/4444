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

document.querySelectorAll('.product-color').forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.watch-card');
    card.querySelectorAll('.product-color').forEach((option) => {
      const isSelected = option === button;
      option.classList.toggle('active', isSelected);
      option.setAttribute('aria-pressed', String(isSelected));
    });
    const productImage = card.querySelector('.watch-image img');
    productImage.src = button.dataset.productImage;
    productImage.alt = button.dataset.imageAlt;
  });
});

const detailPanel = document.querySelector('.detail-panel');
const panelOverlay = document.querySelector('.panel-overlay');
const closePanel = document.querySelector('.panel-close');
const previewStage = document.querySelector('.preview-stage');
const previewImage = document.querySelector('.preview-image');
const angleOutput = document.querySelector('.angle-output');
const photoInput = document.querySelector('.photo-upload input');

let previewScale = 1;
let previewAngle = 0;
let previewX = 0;
let previewY = 0;
let uploadedFrames = [];
let playTimer = null;

const defaultFrames = [
  '1-1.jpeg',
  '1-3.jpeg',
  '1-4.jpeg',
  '1-5.jpeg',
  '1-6.jpeg',
  '1-7.jpeg',
  '1-8.jpeg',
  '1-9.jpeg'
];

const seriesFrames = {
  '1': defaultFrames,
  '2': ['2-1.jpeg', '2-2.jpeg', '2-3.jpeg', '2-4.jpeg', '2-5.jpeg', '2-6.jpeg', '2-7.jpeg', '2-8.jpeg'],
  '3': ['3-1.jpeg', '3-2.jpeg', '3-3.jpeg', '3-4.jpeg', '3-5.jpeg', '3-6.jpeg', '3-7.jpeg', '3-8.jpeg']
};

let activeFrames = defaultFrames;

const frameLabels = [
  '正面',
  '右前斜角',
  '右側面',
  '右後斜角',
  '背面',
  '左後斜角',
  '左側面',
  '左前斜角'
];
const spriteCount = defaultFrames.length;

function normalizeAngle(angle) {
  return ((Math.round(angle) % 360) + 360) % 360;
}

function showAngle(angle) {
  previewAngle = normalizeAngle(angle);

  if (uploadedFrames.length > 0) {
    const frameIndex = Math.round(previewAngle / 360 * uploadedFrames.length) % uploadedFrames.length;
    previewImage.style.backgroundImage = `url("${uploadedFrames[frameIndex]}")`;
    previewImage.style.backgroundSize = 'contain';
  } else {
    const frameIndex = Math.round(previewAngle / 360 * activeFrames.length) % activeFrames.length;
    previewImage.style.backgroundImage = `url("${activeFrames[frameIndex]}")`;
    previewImage.style.backgroundSize = 'contain';
    previewImage.style.backgroundPosition = 'center';
  }

  previewImage.style.transform = `translate(${previewX}px, ${previewY}px) scale(${previewScale})`;
  angleOutput.textContent = `${previewAngle}°`;
  const frameCount = uploadedFrames.length > 0 ? uploadedFrames.length : spriteCount;
  const frameIndex = Math.round(previewAngle / 360 * frameCount) % frameCount;
  previewImage.setAttribute('aria-label', `ÉTERNEL 實體手錶 ${frameLabels[frameIndex] || `${previewAngle} 度`}視角`);
  updateTimeline();
}

function stopPlayback() {
  if (!playTimer) return;
  clearInterval(playTimer);
  playTimer = null;
  const playButton = document.querySelector('[data-preview-action="play"]');
  if (playButton) {
    playButton.textContent = '▶';
    playButton.setAttribute('aria-label', '依序播放照片');
  }
}

function startPlayback() {
  stopPlayback();
  const playButton = document.querySelector('[data-preview-action="play"]');
  if (playButton) {
    playButton.textContent = 'Ⅱ';
    playButton.setAttribute('aria-label', '停止播放照片');
  }

  playTimer = setInterval(() => {
    const frameCount = uploadedFrames.length > 0 ? uploadedFrames.length : spriteCount;
    showAngle(previewAngle + 360 / frameCount);
  }, 120);
}

function updateTimeline() {
  const timeline = document.querySelector('.frame-timeline');
  if (!timeline) return;

  const frameCount = uploadedFrames.length > 0 ? uploadedFrames.length : spriteCount;
  const activeIndex = Math.round(previewAngle / 360 * frameCount) % frameCount;

  const activeSequenceKey = uploadedFrames.length > 0
    ? 'uploaded'
    : activeFrames.map((src) => src).join('|');

  if (timeline.dataset.sequenceKey !== activeSequenceKey || timeline.dataset.frameCount !== String(frameCount)) {
    timeline.dataset.sequenceKey = activeSequenceKey;
    timeline.dataset.frameCount = String(frameCount);
    timeline.style.gridTemplateColumns = `repeat(${Math.min(frameCount, 12)}, 1fr)`;
    timeline.replaceChildren();

    for (let index = 0; index < frameCount; index += 1) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'frame-thumb';
      const label = uploadedFrames.length > 0 ? `${Math.round(index * 360 / frameCount)} 度` : frameLabels[index] || `${Math.round(index * 360 / frameCount)} 度`;
      button.setAttribute('aria-label', `第 ${index + 1} 張照片，${label}`);

      if (uploadedFrames.length > 0) {
        button.style.backgroundImage = `url("${uploadedFrames[index]}")`;
        button.style.backgroundSize = 'contain';
        button.style.backgroundPosition = 'center';
      } else {
        button.style.backgroundImage = `url("${activeFrames[index]}")`;
        button.style.backgroundSize = 'contain';
        button.style.backgroundPosition = 'center';
      }
      button.addEventListener('click', () => {
        stopPlayback();
        showAngle(index * 360 / frameCount);
      });
      timeline.appendChild(button);
    }
  }

  timeline.querySelectorAll('.frame-thumb').forEach((button, index) => {
    button.classList.toggle('active', index === activeIndex);
  });
}

function resetPreview() {
  previewScale = 1;
  previewAngle = 0;
  previewX = 0;
  previewY = 0;
  showAngle(0);
}

function openPanel(card) {
  if (card) {
    const cardTitle = card.querySelector('.watch-meta h3')?.textContent || '經典，重新定義。';
    const selectedColor = card.querySelector('.product-color.active');
    activeFrames = seriesFrames[card.dataset.series] || seriesFrames['1'];
    detailPanel.querySelector('.preview-eyebrow').textContent = cardTitle.toUpperCase();
    detailPanel.querySelector('.detail-color').textContent = selectedColor?.dataset.colorName || '';
    detailPanel.querySelector('h2').textContent = card.dataset.detailTitle || '經典，重新定義。';
    detailPanel.querySelector('.detail-description').textContent = card.dataset.detailDescription || '以細緻工藝打造，陪伴每一段日常時光。';
    detailPanel.querySelector('.detail-price').textContent = card.querySelector('.watch-meta .price')?.textContent || '';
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
    if (action === 'zoom-in') previewScale = Math.min(3, previewScale + 0.2);
    if (action === 'zoom-out') previewScale = Math.max(1, previewScale - 0.2);
    if (action === 'view-left') {
      stopPlayback();
      const frameCount = uploadedFrames.length > 0 ? uploadedFrames.length : spriteCount;
      showAngle(previewAngle - 360 / frameCount);
    }
    if (action === 'view-right') {
      stopPlayback();
      const frameCount = uploadedFrames.length > 0 ? uploadedFrames.length : spriteCount;
      showAngle(previewAngle + 360 / frameCount);
    }
    if (action === 'play') {
      if (playTimer) stopPlayback();
      else startPlayback();
    }
    if (action === 'reset') {
      stopPlayback();
      resetPreview();
    }
  });
});

previewStage.addEventListener('wheel', (event) => {
  event.preventDefault();
  previewScale = Math.max(1, Math.min(3, previewScale + (event.deltaY < 0 ? 0.12 : -0.12)));
  showAngle(previewAngle);
}, { passive: false });

let dragStartX = 0;
let dragStartY = 0;
let dragOriginAngle = 0;
let dragOriginX = 0;
let dragOriginY = 0;
let isDragging = false;

previewStage.addEventListener('pointerdown', (event) => {
  isDragging = true;
  dragStartX = event.clientX;
  dragStartY = event.clientY;
  dragOriginAngle = previewAngle;
  dragOriginX = previewX;
  dragOriginY = previewY;
  previewStage.classList.add('dragging');
  previewStage.setPointerCapture(event.pointerId);
});

previewStage.addEventListener('pointermove', (event) => {
  if (!isDragging) return;
  if (previewScale > 1) {
    previewX = dragOriginX + event.clientX - dragStartX;
    previewY = dragOriginY + event.clientY - dragStartY;
  } else {
    showAngle(dragOriginAngle + (event.clientX - dragStartX) * 0.8);
  }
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

photoInput.addEventListener('change', () => {
  uploadedFrames.forEach((url) => URL.revokeObjectURL(url));
  uploadedFrames = Array.from(photoInput.files)
    .filter((file) => file.type.startsWith('image/'))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
    .map((file) => URL.createObjectURL(file));

  if (uploadedFrames.length > 0) {
    stopPlayback();
    resetPreview();
  }
});

closePanel.addEventListener('click', closeDetailPanel);
panelOverlay.addEventListener('click', closeDetailPanel);

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeDetailPanel();
});

[...defaultFrames, ...seriesFrames['2'], ...seriesFrames['3']].forEach((src) => {
  const image = new Image();
  image.src = src;
});

showAngle(0);
