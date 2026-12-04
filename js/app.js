// =========================================================================
// 3. STATE, PREFERENCES & IMAGE PRELOADER
// =========================================================================
let activeCollection = 'ALL';
let filteredLookIndices = LOOKS.map((_, i) => i);

let targetPos = 0;         // Continuous float 0 .. filteredLookIndices.length - 1
let currentPos = 0;        // Smoothly smoothed position
let activeFilteredIdx = 0; // Math.round(currentPos) within filteredLookIndices

let isStudioOpen = false;
let activeStudioLookIdx = 0;     // Index in LOOKS (0..13)
let activeStudioGarmentIdx = 0;  // Index in LOOKS[idx].garments (0..2)
let selectedStudioSize = 'M';

let isBagOpen = false;
let isWishlistOpen = false;
let isSearchOpen = false;
let lastFocusTrigger = null;

let bag = [];
let wishlist = new Set();

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const preloadedUrls = new Set();
function preloadImage(url) {
  if (!url || preloadedUrls.has(url)) return;
  preloadedUrls.add(url);
  const img = new Image();
  img.src = url;
}

function preloadLookMedia(lookIdx) {
  const look = LOOKS[lookIdx];
  if (!look) return;
  preloadImage(look.frontImg);
  look.garments.forEach(g => preloadImage(g.img));
}

// Mouse Parallax & Floating Pill Cursor State
const mouse = { x: -100, y: -100, normX: 0, normY: 0, curNormX: 0, curNormY: 0, insideStage: false };
const pillCursor = document.getElementById('runway-pill-cursor');
const runwayStage = document.getElementById('runway-stage');
const runwayView = document.getElementById('runway-view');
const studioView = document.getElementById('studio-view');

// Unified Pointer Drag Scrubbing State
let isPointerDown = false;
let activePointerId = null;
let hasDragged = false;
let suppressNextClick = false;
let dragStartX = 0;
let dragStartY = 0;
let dragStartPos = 0;
let wheelSnapTimer = null;

// =========================================================================
// 4. RUNWAY DOM & DELTA-TIME-NORMALIZED ANIMATION ENGINE
// =========================================================================
const runwayNodes = [];
const nodeStyleCache = [];
let tickButtons = [];

function initRunwayStage() {
  const container = document.getElementById('runway-line-container');
  container.innerHTML = '';
  runwayNodes.length = 0;
  nodeStyleCache.length = 0;

  LOOKS.forEach((look, lookIdx) => {
    const node = document.createElement('div');
    node.className = 'runway-character-node flex flex-col items-center justify-end cursor-pointer';
    node.setAttribute('role', 'button');
    node.setAttribute('tabindex', '0');
    node.setAttribute('aria-label', `${look.number} (${look.category}): ${look.title}. Activate to open studio or focus look.`);
    node.style.width = 'clamp(195px, 24vw, 330px)';
    node.style.height = 'clamp(280px, 64vh, 600px)';

    node.innerHTML = `
      <div class="w-full h-full flex items-end justify-center overflow-visible">
        <img
          src="${look.frontImg}"
          alt="${look.title} (${look.category})"
          onerror="handleImgError(this, 'model')"
          class="studio-photo-blend w-full h-full"
          loading="eager"
        />
      </div>
      <div class="floor-shadow w-[56%] h-4 -mt-3"></div>
    `;

    const activateNode = (triggerEl) => {
      const filteredPos = filteredLookIndices.indexOf(lookIdx);
      if (filteredPos === -1) return;
      if (filteredPos === activeFilteredIdx && Math.abs(filteredPos - currentPos) < 0.25) {
        openStudioForLook(lookIdx, 0, triggerEl);
      } else {
        targetPos = filteredPos;
      }
    };

    node.addEventListener('click', () => {
      if (suppressNextClick) {
        suppressNextClick = false;
        return;
      }
      activateNode(node);
    });

    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        activateNode(node);
      } else if (e.key === ' ') {
        e.preventDefault();
      }
    });
    node.addEventListener('keyup', (e) => {
      if (e.key === ' ') {
        e.preventDefault();
        activateNode(node);
      }
    });

    container.appendChild(node);
    runwayNodes.push(node);
    nodeStyleCache.push({});
  });

  renderCategoryPills();
  renderTicks();
  syncSidePanel(filteredLookIndices[0]);
  preloadLookMedia(0);
  preloadLookMedia(1);
}

function renderCategoryPills() {
  const box = document.getElementById('category-pills-row');
  const activeLookIdx = filteredLookIndices[activeFilteredIdx] ?? 0;

  box.innerHTML = filteredLookIndices.map((lookIdx) => {
    const l = LOOKS[lookIdx];
    const isActive = lookIdx === activeLookIdx;
    return `
      <button
        type="button"
        data-look-idx="${lookIdx}"
        onclick="jumpToCategoryLook(${lookIdx})"
        aria-pressed="${isActive ? 'true' : 'false'}"
        class="cat-pill transition-colors uppercase ${
          isActive
            ? 'text-[#111111] font-bold border-b border-[#111111] pb-0.5'
            : 'text-[#7A8089] hover:text-[#111111]'
        }"
      >${l.category}</button>
    `;
  }).join('');
}

function updateCategoryPillHighlight() {
  const activeLookIdx = filteredLookIndices[activeFilteredIdx] ?? 0;
  const box = document.getElementById('category-pills-row');
  box.querySelectorAll('.cat-pill').forEach(btn => {
    const isActive = Number(btn.dataset.lookIdx) === activeLookIdx;
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    btn.className = `cat-pill transition-colors uppercase ${
      isActive
        ? 'text-[#111111] font-bold border-b border-[#111111] pb-0.5'
        : 'text-[#7A8089] hover:text-[#111111]'
    }`;
    if (isActive) {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    }
  });
}

function jumpToCategoryLook(lookIdx) {
  const fIdx = filteredLookIndices.indexOf(lookIdx);
  if (fIdx !== -1) {
    targetPos = fIdx;
  }
}

function renderTicks() {
  const box = document.getElementById('runway-ticks');
  box.innerHTML = '';
  tickButtons = filteredLookIndices.map((lookIdx, fIdx) => {
    const l = LOOKS[lookIdx];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', `Go to ${l.number} (${l.category})`);
    btn.onclick = () => { targetPos = fIdx; };
    box.appendChild(btn);
    return btn;
  });
  updateTickStyles();
}

function updateTickStyles() {
  tickButtons.forEach((btn, fIdx) => {
    const isActive = fIdx === activeFilteredIdx;
    btn.className = `tick-btn h-1 min-h-[12px] py-1 bg-clip-content transition-all duration-300 ${
      isActive ? 'w-5 sm:w-6 bg-[#111111]' : 'w-2 sm:w-2.5 bg-[#C5CBD3] hover:bg-[#7A8089]'
    }`;
    btn.setAttribute('aria-current', isActive ? 'true' : 'false');
  });
}

function hasModalOverlayOpen() {
  return isSearchOpen || isBagOpen || isWishlistOpen;
}

function isPointInsideStage(x, y) {
  const rect = runwayStage.getBoundingClientRect();
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

function updatePillCursorState() {
  if (
    !isStudioOpen &&
    !hasModalOverlayOpen() &&
    mouse.insideStage &&
    window.innerWidth >= 1024
  ) {
    pillCursor.classList.add('visible');
  } else {
    pillCursor.classList.remove('visible');
  }
}

let lastFrameTime = performance.now();
let studioWorldCleared = true;

function animateLoop(time) {
  const dt = Math.min(0.05, Math.max(0.001, (time - lastFrameTime) / 1000));
  lastFrameTime = time;

  const reduced = prefersReducedMotion.matches;
  const posAlpha = reduced ? 1 : (1 - Math.exp(-8.5 * dt));
  const mouseAlpha = reduced ? 1 : (1 - Math.exp(-7.0 * dt));

  mouse.curNormX += (mouse.normX - mouse.curNormX) * mouseAlpha;
  mouse.curNormY += (mouse.normY - mouse.curNormY) * mouseAlpha;

  if (!isStudioOpen && !hasModalOverlayOpen()) {
    const diff = targetPos - currentPos;
    if (Math.abs(diff) < 0.0008) {
      currentPos = targetPos;
    } else {
      currentPos += diff * posAlpha;
    }
    const velocity = Math.abs(targetPos - currentPos);

    const maxFiltered = Math.max(0, filteredLookIndices.length - 1);
    const rounded = Math.max(0, Math.min(maxFiltered, Math.round(currentPos)));
    if (rounded !== activeFilteredIdx) {
      activeFilteredIdx = rounded;
      const activeLookIdx = filteredLookIndices[activeFilteredIdx];
      syncSidePanel(activeLookIdx);
      updateTickStyles();
      updateCategoryPillHighlight();
      preloadLookMedia(activeLookIdx);
      if (filteredLookIndices[activeFilteredIdx + 1] !== undefined) {
        preloadLookMedia(filteredLookIndices[activeFilteredIdx + 1]);
      }
    }

    const stageW = runwayStage.clientWidth || 900;
    const isMobile = stageW < 640;
    const responsiveStep = isMobile
      ? Math.max(85, stageW * 0.25)
      : Math.min(200, Math.max(115, stageW * 0.2));
    const heroOffsetX = isMobile ? 0 : stageW * 0.06;

    LOOKS.forEach((_, lookIdx) => {
      const node = runwayNodes[lookIdx];
      const cache = nodeStyleCache[lookIdx];
      const fIdx = filteredLookIndices.indexOf(lookIdx);

      if (fIdx === -1) {
        if (cache.hidden !== true) {
          node.style.display = 'none';
          node.setAttribute('aria-hidden', 'true');
          node.tabIndex = -1;
          cache.hidden = true;
        }
        return;
      }

      if (cache.hidden !== false) {
        node.style.display = 'flex';
        node.removeAttribute('aria-hidden');
        cache.hidden = false;
      }

      const d = fIdx - currentPos;
      let tx = 0;
      let ty = 0;
      let scale = 1;
      let blur = 0;
      let opacity = 1;
      let zIdx = 20;

      if (d >= 0) {
        scale = Math.pow(0.76, d);
        tx = heroOffsetX - Math.pow(d, 0.88) * responsiveStep;
        ty = -d * (isMobile ? 12 : 16);
        blur = d < 0.08 ? 0 : Math.min(12, Math.pow(d, 1.3) * 2.4);
        opacity = Math.max(0, 1 - Math.max(0, d - 2.2) * 0.45);
        zIdx = Math.max(1, Math.round(20 - d * 3));
      } else {
        const absD = Math.abs(d);
        scale = 1 + absD * 0.38;
        tx = heroOffsetX + absD * 270;
        ty = absD * 20;
        blur = Math.min(14, absD * 10);
        opacity = Math.max(0, 1 - absD * 1.45);
        zIdx = 25;
      }

      const breathY = (!reduced && d >= -0.1 && d < 0.5) ? Math.sin(time * 0.0022 + lookIdx) * 2.2 : 0;
      const strideBob = !reduced ? Math.sin(currentPos * Math.PI * 2 + lookIdx) * Math.min(8, velocity * 13) : 0;
      const parallaxX = !reduced ? -mouse.curNormX * (14 / (1 + Math.max(0, d) * 0.9)) : 0;

      const opacityStr = opacity.toFixed(3);
      const filterStr = blur > 0.15 ? `blur(${blur.toFixed(1)}px)` : 'none';
      const interactive = opacity > 0.12 && d > -0.35;
      const pointerStr = interactive ? 'auto' : 'none';
      const transformStr = `translate3d(calc(-50% + ${(tx + parallaxX).toFixed(1)}px), ${(ty + breathY + strideBob).toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;

      if (cache.zIndex !== zIdx) {
        node.style.zIndex = zIdx;
        cache.zIndex = zIdx;
      }
      if (cache.opacity !== opacityStr) {
        node.style.opacity = opacityStr;
        node.style.visibility = opacity <= 0.01 ? 'hidden' : 'visible';
        cache.opacity = opacityStr;
      }
      if (cache.filter !== filterStr) {
        node.style.filter = filterStr;
        cache.filter = filterStr;
      }
      if (cache.pointerEvents !== pointerStr) {
        node.style.pointerEvents = pointerStr;
        node.tabIndex = interactive ? 0 : -1;
        cache.pointerEvents = pointerStr;
      }
      if (cache.transform !== transformStr) {
        node.style.transform = transformStr;
        cache.transform = transformStr;
      }
    });
  } else if (isStudioOpen && !hasModalOverlayOpen()) {
    const studioWorld = document.getElementById('studio-3d-world');
    if (studioWorld) {
      if (window.innerWidth >= 1024 && !reduced) {
        const rotY = mouse.curNormX * 4.2;
        const rotX = -mouse.curNormY * 2.2;
        const panX = -mouse.curNormX * 14;
        const panY = -mouse.curNormY * 7;
        studioWorld.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0)`;
        studioWorldCleared = false;
      } else if (!studioWorldCleared) {
        studioWorld.style.transform = '';
        studioWorldCleared = true;
      }
    }
  }

  requestAnimationFrame(animateLoop);
}

// =========================================================================
// 5. SYNCHRONIZED RIGHT SIDE PANEL (EXACT LOOK IMAGE & PIECES)
// =========================================================================
function syncSidePanel(lookIdx) {
  const look = LOOKS[lookIdx];
  if (!look) return;
  document.getElementById('runway-look-label').textContent = look.number;
  document.getElementById('runway-editorial-desc').textContent = look.editorial;

  document.getElementById('rail-look-tag').textContent = `${look.number} · ${look.category.toUpperCase()}`;
  document.getElementById('rail-silhouette-tag').textContent = look.collection;
  document.getElementById('rail-costume-title').textContent = look.title;
  document.getElementById('rail-fabric-tag').textContent = look.fabric;

  const rail = document.getElementById('garment-rail');
  rail.innerHTML = look.garments.map((g, garmentIdx) => {
    const wished = wishlist.has(g.id);
    return `
      <article class="rail-fade relative bg-white px-5 xl:px-6 py-4 xl:py-5 hover:bg-[#FAFBFD] transition-colors group">
        <!-- Top-Left Heart Wishlist Toggle -->
        <button
          type="button"
          data-wish-id="${g.id}"
          onclick="toggleWishlist('${g.id}')"
          aria-label="Wishlist ${g.name}"
          aria-pressed="${wished ? 'true' : 'false'}"
          class="absolute top-3.5 left-4 z-10 w-8 h-8 flex items-center justify-center text-neutral-400 hover:text-[#111111] transition-colors"
        >
          <svg aria-hidden="true" class="w-3.5 h-3.5 ${wished ? 'fill-[#111111] text-[#111111]' : 'fill-none'}" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
            <path d="M12 20.5s-7.5-4.8-9.5-9.2C1.1 8.1 3 5 6.2 5c2 0 3.5 1.1 4.3 2.4h3c.8-1.3 2.3-2.4 4.3-2.4 3.2 0 5.1 3.1 3.7 6.3-2 4.4-9.5 9.2-9.5 9.2z" stroke-linejoin="round" />
          </svg>
        </button>

        <!-- Matching Outfit Photograph (Zero Mismatched Images) -->
        <button type="button" onclick="openStudioForLook(${lookIdx}, ${garmentIdx}, this)" aria-label="Inspect ${g.name} in Studio" class="w-full cursor-pointer flex items-center justify-center py-1 text-center">
          <div class="w-24 h-28 xl:w-28 xl:h-32 flex items-center justify-center overflow-hidden rounded-sm group-hover:scale-105 transition-transform duration-500">
            <img
              src="${g.img}"
              alt="${g.name}"
              style="object-position: ${g.crop || 'center top'};"
              onerror="handleImgError(this, 'product')"
              class="rail-photo-blend w-full h-full"
              loading="eager"
            />
          </div>
        </button>

        <!-- Bottom Row: Uppercase Name & Price + Quick-Add "+" -->
        <div class="mt-2.5 flex items-end justify-between gap-2">
          <button type="button" onclick="openStudioForLook(${lookIdx}, ${garmentIdx}, this)" class="text-left flex-1 cursor-pointer">
            <h4 class="text-[9.5px] font-semibold tracking-[0.16em] text-[#111111] uppercase leading-snug group-hover:underline">
              ${g.name}
            </h4>
            <p class="text-[10.5px] font-normal text-[#7A8089] mt-1">$${g.price.toLocaleString()}</p>
          </button>
          <button
            type="button"
            onclick="quickAddGarment('${g.id}')"
            aria-label="Quick add ${g.name} size M to cart"
            class="w-8 h-8 flex items-center justify-center text-[#111111] hover:scale-125 transition-transform text-lg font-light leading-none shrink-0"
          >
            +
          </button>
        </div>
      </article>
    `;
  }).join('');
}

function refreshRailWishlistIcons() {
  document.querySelectorAll('#garment-rail button[data-wish-id]').forEach(btn => {
    const wished = wishlist.has(btn.dataset.wishId);
    btn.setAttribute('aria-pressed', wished ? 'true' : 'false');
    const svg = btn.querySelector('svg');
    if (!svg) return;
    svg.classList.toggle('fill-[#111111]', wished);
    svg.classList.toggle('text-[#111111]', wished);
    svg.classList.toggle('fill-none', !wished);
  });
}

// =========================================================================
// 6. WHEEL, UNIFIED POINTER (MOUSE + TOUCH) DRAG & PILL CURSOR HANDLERS
// =========================================================================
runwayStage.addEventListener('wheel', (e) => {
  if (isStudioOpen || hasModalOverlayOpen()) return;
  e.preventDefault();
  let rawDelta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  if (e.deltaMode === 1) rawDelta *= 32;
  else if (e.deltaMode === 2) rawDelta *= 400;

  const maxPos = Math.max(0, filteredLookIndices.length - 1);
  targetPos = Math.max(0, Math.min(maxPos, targetPos + rawDelta * 0.0022));

  clearTimeout(wheelSnapTimer);
  wheelSnapTimer = setTimeout(() => {
    if (!isPointerDown && !isStudioOpen) {
      targetPos = Math.max(0, Math.min(maxPos, Math.round(targetPos)));
    }
  }, 180);
}, { passive: false });

runwayStage.addEventListener('pointerdown', (e) => {
  if (isStudioOpen || hasModalOverlayOpen()) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (e.target.closest('button')) return;

  isPointerDown = true;
  activePointerId = e.pointerId;
  hasDragged = false;
  suppressNextClick = false;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  dragStartPos = targetPos;
});

window.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.normX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.normY = (e.clientY / window.innerHeight - 0.5) * 2;
    mouse.insideStage = isPointInsideStage(e.clientX, e.clientY);

    const scale = pillCursor.classList.contains('dragging') ? 1 : 0.92;
    pillCursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%) scale(${scale})`;
    updatePillCursorState();
  }

  if (isPointerDown && e.pointerId === activePointerId && !isStudioOpen && !hasModalOverlayOpen()) {
    const dxPx = e.clientX - dragStartX;
    const dyPx = e.clientY - dragStartY;
    if (!hasDragged && Math.hypot(dxPx, dyPx) > 8) {
      hasDragged = true;
      if (e.pointerType === 'mouse') pillCursor.classList.add('dragging');
    }
    if (hasDragged) {
      const maxPos = Math.max(0, filteredLookIndices.length - 1);
      const deltaPos = -dxPx * (e.pointerType === 'touch' ? 0.006 : 0.0045);
      targetPos = Math.max(0, Math.min(maxPos, dragStartPos + deltaPos));
    }
  }
});

function finishPointerDrag(e) {
  if (!isPointerDown || (e && e.pointerId !== activePointerId)) return;
  isPointerDown = false;
  activePointerId = null;
  pillCursor.classList.remove('dragging');

  if (hasDragged) {
    const maxPos = Math.max(0, filteredLookIndices.length - 1);
    targetPos = Math.max(0, Math.min(maxPos, Math.round(targetPos)));
    suppressNextClick = true;
    setTimeout(() => { suppressNextClick = false; }, 60);
  }
  hasDragged = false;
}

window.addEventListener('pointerup', finishPointerDrag);
window.addEventListener('pointercancel', finishPointerDrag);

runwayStage.addEventListener('pointerleave', (e) => {
  if (e.pointerType === 'mouse' && !isPointerDown) {
    mouse.insideStage = false;
    updatePillCursorState();
  }
});

// =========================================================================
// 7. UNIFIED STUDIO DETAIL VIEW & ORDERED TRANSITION CONTROLLER
// =========================================================================
let studioTransitionTimer = null;
let studioCloseTimer = null;
let studioTransitionToken = 0;

function syncRunwayToLook(lookIdx) {
  const fIdx = filteredLookIndices.indexOf(lookIdx);
  if (fIdx !== -1) {
    targetPos = fIdx;
    currentPos = fIdx;
    activeFilteredIdx = fIdx;
    syncSidePanel(lookIdx);
    updateTickStyles();
    updateCategoryPillHighlight();
  }
}

function openStudioForCurrentLook(triggerEl) {
  const lookIdx = filteredLookIndices[activeFilteredIdx] ?? 0;
  openStudioForLook(lookIdx, 0, triggerEl);
}

function openStudioForLook(lookIdx, garmentIdx = 0, triggerEl = null) {
  if (!LOOKS[lookIdx]) return;
  clearTimeout(studioTransitionTimer);
  clearTimeout(studioCloseTimer);
  studioTransitionToken += 1;

  if (triggerEl) lastFocusTrigger = triggerEl;
  else if (document.activeElement instanceof HTMLElement) lastFocusTrigger = document.activeElement;

  syncRunwayToLook(lookIdx);

  activeStudioLookIdx = lookIdx;
  activeStudioGarmentIdx = Math.max(0, Math.min(LOOKS[lookIdx].garments.length - 1, garmentIdx));
  selectedStudioSize = 'M';
  isStudioOpen = true;

  updatePillCursorState();
  syncInertState();

  studioView.classList.remove('hidden');
  renderStudioLook(false);

  requestAnimationFrame(() => {
    studioView.classList.add('studio-open');
    const closeBtn = document.getElementById('studio-close-btn');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  });

  preloadLookMedia(lookIdx);
  preloadLookMedia((lookIdx + 1) % LOOKS.length);
}

function closeStudioView(restoreFocus = true) {
  if (!isStudioOpen) return;
  clearTimeout(studioTransitionTimer);
  clearTimeout(studioCloseTimer);
  studioTransitionToken += 1;

  isStudioOpen = false;
  closeCarePopover();
  studioView.classList.remove('studio-open');
  syncInertState();

  const finishClose = () => {
    if (isStudioOpen) return;
    studioView.classList.add('hidden');
    document.getElementById('studio-3d-world').style.transform = '';
    studioWorldCleared = true;
    updatePillCursorState();
    if (restoreFocus && lastFocusTrigger && document.contains(lastFocusTrigger)) {
      lastFocusTrigger.focus({ preventScroll: true });
    }
  };

  if (prefersReducedMotion.matches) {
    finishClose();
  } else {
    studioCloseTimer = setTimeout(finishClose, 260);
  }
}

function updateStudioDOM() {
  const look = LOOKS[activeStudioLookIdx];
  const garment = look.garments[activeStudioGarmentIdx] || look.garments[0];
  const pool = filteredLookIndices.length > 0 ? filteredLookIndices : LOOKS.map((_, i) => i);
  const posInPool = pool.indexOf(activeStudioLookIdx);
  const displayIdx = posInPool === -1 ? activeStudioLookIdx + 1 : posInPool + 1;

  const setStudioImg = (id, src, alt) => {
    const img = document.getElementById(id);
    if (!img) return;
    img.dataset.fallbackAttempt = '0';
    img.onerror = () => handleImgError(img, 'model');
    if (img.src !== src) img.src = src;
    img.alt = alt;
  };

  // Consistent: all 3 planes render the EXACT same selected look's outfit image
  setStudioImg('studio-img-front', look.frontImg, `${look.title} (${look.category}) full silhouette`);
  setStudioImg('studio-img-closeup', look.closeupImg, `${look.title} (${look.category}) detail view`);
  setStudioImg('studio-img-back', look.backImg, `${look.title} (${look.category}) editorial view`);

  document.getElementById('studio-watermark').textContent = look.watermark;
  document.getElementById('studio-look-eyebrow').textContent = `${look.number} · ${look.category.toUpperCase()}`;
  document.getElementById('studio-title').textContent = garment.name;
  document.getElementById('studio-desc').textContent = look.studioDesc;
  document.getElementById('studio-price').textContent = `$${garment.price.toLocaleString()}`;

  document.getElementById('studio-bar-index').textContent = String(displayIdx).padStart(2, '0');
  document.getElementById('studio-bar-total').textContent = String(pool.length).padStart(2, '0');
  document.getElementById('studio-bar-name').textContent = `${look.category} — ${look.title}`;
  document.getElementById('popover-fabric').textContent = look.fabric;
  document.getElementById('popover-silhouette').textContent = `${look.collection} · ${look.category.toUpperCase()}`;

  renderStudioPieces();
  renderStudioSizes();
  updateStudioWishIcon();
}

function renderStudioLook(stagger = true, direction = 1) {
  const planes = [1, 2, 3, 4, 5].map(n => document.getElementById(`studio-plane-${n}`));
  clearTimeout(studioTransitionTimer);
  const token = ++studioTransitionToken;

  if (!stagger || prefersReducedMotion.matches) {
    updateStudioDOM();
    planes.forEach(p => { if (p) p.style.opacity = '1'; });
    applyStudioDepths(0);
    return;
  }

  const exitOffset = -40 * direction;
  const enterOffset = 40 * direction;

  planes.forEach(p => { if (p) p.style.opacity = '0'; });
  applyStudioDepths(exitOffset);

  studioTransitionTimer = setTimeout(() => {
    if (token !== studioTransitionToken || !isStudioOpen) return;
    updateStudioDOM();
    applyStudioDepths(enterOffset);
    requestAnimationFrame(() => {
      if (token !== studioTransitionToken || !isStudioOpen) return;
      planes.forEach(p => { if (p) p.style.opacity = '1'; });
      applyStudioDepths(0);
    });
  }, 190);
}

function applyStudioDepths(offsetX = 0) {
  const isDesktop = window.innerWidth >= 768;
  const p1 = document.getElementById('studio-plane-1');
  const p2 = document.getElementById('studio-plane-2');
  const p3 = document.getElementById('studio-plane-3');
  const p4 = document.getElementById('studio-plane-4');
  const p5 = document.getElementById('studio-plane-5');

  if (!isDesktop) {
    [p1, p2, p3, p4, p5].forEach(p => { if (p) p.style.transform = ''; });
    return;
  }

  if (p1) p1.style.transform = `translate3d(${offsetX * 0.45}px, 0, -160px)`;
  if (p2) p2.style.transform = `translate3d(${offsetX * 0.7}px, 0, -80px)`;
  if (p3) p3.style.transform = `translate3d(${offsetX * 1.25}px, 0, 120px)`;
  if (p4) p4.style.transform = `translate3d(${offsetX * 0.9}px, -50%, 150px)`;
  if (p5) p5.style.transform = `translate3d(${offsetX * 0.55}px, 0, -60px)`;
}

function cycleStudioLook(delta) {
  const pool = filteredLookIndices.length > 0 ? filteredLookIndices : LOOKS.map((_, i) => i);
  const curInPool = pool.indexOf(activeStudioLookIdx);
  const nextInPool = curInPool === -1
    ? 0
    : (curInPool + delta + pool.length) % pool.length;

  activeStudioLookIdx = pool[nextInPool];
  activeStudioGarmentIdx = 0;
  selectedStudioSize = 'M';
  closeCarePopover();
  syncRunwayToLook(activeStudioLookIdx);
  renderStudioLook(true, delta >= 0 ? 1 : -1);
  preloadLookMedia(pool[(nextInPool + 1) % pool.length]);
}

function renderStudioPieces() {
  const look = LOOKS[activeStudioLookIdx];
  const box = document.getElementById('studio-piece-selector');
  box.innerHTML = look.garments.map((g, idx) => {
    const active = idx === activeStudioGarmentIdx;
    return `
      <button
        type="button"
        onclick="selectStudioPiece(${idx})"
        aria-pressed="${active ? 'true' : 'false'}"
        class="px-2.5 py-1 text-[8.5px] font-semibold tracking-[0.14em] uppercase border transition-colors ${
          active
            ? 'bg-[#111111] text-white border-[#111111]'
            : 'bg-white/60 text-[#4A4E55] border-neutral-300 hover:border-[#111111]'
        }"
      >${idx === 0 ? 'HERO' : `PIECE ${idx + 1}`}</button>
    `;
  }).join('');
}

function selectStudioPiece(garmentIdx) {
  const look = LOOKS[activeStudioLookIdx];
  if (!look || !look.garments[garmentIdx]) return;
  activeStudioGarmentIdx = garmentIdx;
  const g = look.garments[garmentIdx];
  document.getElementById('studio-title').textContent = g.name;
  document.getElementById('studio-price').textContent = `$${g.price.toLocaleString()}`;
  renderStudioPieces();
  updateStudioWishIcon();
}

function renderStudioSizes() {
  const sizes = ['XS', 'S', 'M', 'L', 'XL'];
  const box = document.getElementById('studio-sizes');
  const focusedSize = document.activeElement?.dataset?.size;
  box.innerHTML = sizes.map(sz => `
    <button
      type="button"
      data-size="${sz}"
      onclick="selectedStudioSize='${sz}'; renderStudioSizes()"
      aria-pressed="${sz === selectedStudioSize ? 'true' : 'false'}"
      class="w-7 h-7 text-[9.5px] font-medium border transition-colors ${
        sz === selectedStudioSize
          ? 'bg-[#111111] text-white border-[#111111]'
          : 'bg-transparent text-[#555] border-neutral-400/70 hover:border-[#111111]'
      }"
    >${sz}</button>
  `).join('');

  if (focusedSize) {
    const nextBtn = box.querySelector(`button[data-size="${focusedSize}"]`);
    if (nextBtn) nextBtn.focus({ preventScroll: true });
  }
}

function isCarePopoverOpen() {
  return !document.getElementById('studio-care-popover').classList.contains('hidden');
}

function syncCareTriggers(expanded) {
  document.querySelectorAll('[aria-controls="studio-care-popover"]').forEach(btn => {
    btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  });
}

function toggleCarePopover() {
  const popover = document.getElementById('studio-care-popover');
  const willOpen = popover.classList.contains('hidden');
  popover.classList.toggle('hidden', !willOpen);
  syncCareTriggers(willOpen);
}

function closeCarePopover() {
  const popover = document.getElementById('studio-care-popover');
  if (!popover.classList.contains('hidden')) {
    popover.classList.add('hidden');
    syncCareTriggers(false);
  }
}

document.addEventListener('pointerdown', (e) => {
  if (!isStudioOpen || !isCarePopoverOpen()) return;
  const anchor = document.getElementById('studio-care-anchor');
  if (anchor && !anchor.contains(e.target)) {
    closeCarePopover();
  }
});

// =========================================================================
// 8. OVERLAY STACK, INERT ACCESSIBILITY, BAG, WISHLIST & SEARCH
// =========================================================================
function syncInertState() {
  const modalOpen = hasModalOverlayOpen();
  runwayView.inert = isStudioOpen || modalOpen;
  studioView.inert = !isStudioOpen || modalOpen;
}

function quickAddGarment(garmentId) {
  const g = ALL_GARMENTS.find(item => item.id === garmentId);
  if (g) addToBag(g, 'M');
}

function addStudioCostumeToBag() {
  const look = LOOKS[activeStudioLookIdx];
  const selected = look.garments[activeStudioGarmentIdx] || look.garments[0];
  if (selected) addToBag(selected, selectedStudioSize);
}

function addToBag(garment, size) {
  const existing = bag.find(i => i.id === garment.id && i.size === size);
  if (existing) existing.qty += 1;
  else bag.push({ ...garment, size, qty: 1 });
  updateBagUI();
  showToast(`Added ${garment.name} (${size})`);
}

function changeBagQty(idx, delta) {
  if (!bag[idx]) return;
  bag[idx].qty += delta;
  if (bag[idx].qty <= 0) bag.splice(idx, 1);
  updateBagUI();
}

function updateBagUI() {
  const count = bag.reduce((s, i) => s + i.qty, 0);
  const subtotal = bag.reduce((s, i) => s + i.price * i.qty, 0);
  document.getElementById('header-bag-count').textContent = count;
  document.getElementById('drawer-bag-count').textContent = count;
  document.getElementById('bag-subtotal').textContent = `$${subtotal.toLocaleString()}`;

  const list = document.getElementById('bag-items-list');
  if (bag.length === 0) {
    list.innerHTML = `<div class="py-20 text-center text-[10px] tracking-[0.22em] text-neutral-400 uppercase">YOUR BAG IS EMPTY</div>`;
    return;
  }

  list.innerHTML = bag.map((item, idx) => `
    <div class="flex gap-4 pb-5 border-b border-neutral-100">
      <div class="w-16 h-20 bg-[#FAFBFD] flex items-center justify-center shrink-0 overflow-hidden">
        <img src="${item.img}" alt="${item.name}" style="object-position: ${item.crop || 'center top'};" onerror="handleImgError(this, 'product')" class="rail-photo-blend w-full h-full" />
      </div>
      <div class="flex-1 flex flex-col justify-between">
        <div class="flex justify-between gap-2">
          <h4 class="text-[10px] font-semibold tracking-[0.14em] text-[#111111] uppercase">${item.name}</h4>
          <button type="button" onclick="changeBagQty(${idx}, -${item.qty})" aria-label="Remove ${item.name} from bag" class="text-neutral-500 hover:text-[#111111] w-6 h-6 flex items-center justify-center text-sm">&times;</button>
        </div>
        <p class="text-[9px] tracking-[0.16em] text-neutral-400">SIZE: ${item.size}</p>
        <div class="flex items-center justify-between mt-2">
          <div class="inline-flex items-center border border-neutral-200">
            <button type="button" onclick="changeBagQty(${idx}, -1)" aria-label="Decrease quantity of ${item.name}" class="px-2.5 py-1 text-xs hover:bg-neutral-100">-</button>
            <span class="px-2.5 text-[11px]">${item.qty}</span>
            <button type="button" onclick="changeBagQty(${idx}, 1)" aria-label="Increase quantity of ${item.name}" class="px-2.5 py-1 text-xs hover:bg-neutral-100">+</button>
          </div>
          <span class="text-xs font-semibold">$${(item.price * item.qty).toLocaleString()}</span>
        </div>
      </div>
    </div>
  `).join('');
}

let bagCloseTimer = null;
function openBagDrawer(triggerEl = null) {
  if (isWishlistOpen) closeWishlistDrawer(false);
  if (isSearchOpen) closeSearchModal(false);
  clearTimeout(bagCloseTimer);

  if (triggerEl) lastFocusTrigger = triggerEl;
  else if (document.activeElement instanceof HTMLElement) lastFocusTrigger = document.activeElement;

  isBagOpen = true;
  updatePillCursorState();
  syncInertState();

  const overlay = document.getElementById('bag-overlay');
  const drawer = document.getElementById('bag-drawer');
  overlay.classList.remove('hidden');
  drawer.classList.remove('hidden');
  drawer.classList.add('flex');
  drawer.inert = false;
  drawer.setAttribute('aria-hidden', 'false');

  requestAnimationFrame(() => {
    drawer.classList.remove('translate-x-full');
    document.getElementById('bag-close-btn').focus({ preventScroll: true });
  });
}

function closeBagDrawer(restoreFocus = true) {
  if (!isBagOpen) return;
  clearTimeout(bagCloseTimer);
  isBagOpen = false;
  syncInertState();

  const overlay = document.getElementById('bag-overlay');
  const drawer = document.getElementById('bag-drawer');
  overlay.classList.add('hidden');
  drawer.classList.add('translate-x-full');
  drawer.inert = true;
  drawer.setAttribute('aria-hidden', 'true');

  const finish = () => {
    if (isBagOpen) return;
    drawer.classList.add('hidden');
    drawer.classList.remove('flex');
    updatePillCursorState();
    if (restoreFocus && lastFocusTrigger && document.contains(lastFocusTrigger)) {
      lastFocusTrigger.focus({ preventScroll: true });
    }
  };

  if (prefersReducedMotion.matches) finish();
  else bagCloseTimer = setTimeout(finish, 300);
}

function mockCheckout() {
  if (bag.length === 0) return showToast('Your bag is empty');
  const total = bag.reduce((s, i) => s + i.price * i.qty, 0);
  bag = [];
  updateBagUI();
  closeBagDrawer();
  showToast(`Order Confirmed — $${total.toLocaleString()}`);
}

function toggleWishlist(garmentId) {
  if (wishlist.has(garmentId)) {
    wishlist.delete(garmentId);
    showToast('Removed from wishlist');
  } else {
    wishlist.add(garmentId);
    showToast('Saved to wishlist');
  }
  updateWishlistUI();
  refreshRailWishlistIcons();
  updateStudioWishIcon();
}

function toggleStudioWishlist() {
  const look = LOOKS[activeStudioLookIdx];
  const selected = look.garments[activeStudioGarmentIdx] || look.garments[0];
  if (selected) toggleWishlist(selected.id);
}

function updateStudioWishIcon() {
  const look = LOOKS[activeStudioLookIdx];
  const selected = look.garments[activeStudioGarmentIdx] || look.garments[0];
  const btn = document.getElementById('studio-wish-btn');
  const icon = document.getElementById('studio-wish-icon');
  if (!selected || !icon || !btn) return;
  const wished = wishlist.has(selected.id);
  btn.setAttribute('aria-pressed', wished ? 'true' : 'false');
  icon.classList.toggle('fill-[#111111]', wished);
  icon.classList.toggle('fill-none', !wished);
}

function updateWishlistUI() {
  const count = wishlist.size;
  document.getElementById('header-wish-count').textContent = count;
  document.getElementById('drawer-wish-count').textContent = count;

  const list = document.getElementById('wishlist-items-list');
  if (count === 0) {
    list.innerHTML = `<div class="py-20 text-center text-[10px] tracking-[0.22em] text-neutral-400 uppercase">NO SAVED PIECES</div>`;
    return;
  }

  list.innerHTML = Array.from(wishlist).map(id => {
    const g = ALL_GARMENTS.find(item => item.id === id);
    if (!g) return '';
    return `
      <div class="flex items-center gap-4 pb-4 border-b border-neutral-100">
        <button type="button" onclick="closeWishlistDrawer(false); openStudioForLook(${g.lookIdx}, ${g.garmentIdx})" class="cursor-pointer w-14 h-16 bg-[#FAFBFD] flex items-center justify-center shrink-0 overflow-hidden">
          <img src="${g.img}" alt="${g.name}" style="object-position: ${g.crop || 'center top'};" onerror="handleImgError(this, 'product')" class="rail-photo-blend w-full h-full" />
        </button>
        <button type="button" onclick="closeWishlistDrawer(false); openStudioForLook(${g.lookIdx}, ${g.garmentIdx})" class="flex-1 text-left cursor-pointer group">
          <span class="block text-[10px] font-semibold tracking-[0.14em] uppercase group-hover:underline">${g.name}</span>
          <span class="block text-[10px] text-neutral-500 mt-0.5">${g.lookNumber} · ${g.category} · $${g.price.toLocaleString()}</span>
        </button>
        <button type="button" onclick="toggleWishlist('${g.id}')" aria-label="Remove ${g.name} from wishlist" class="text-neutral-500 hover:text-[#111111] w-7 h-7 flex items-center justify-center text-sm">&times;</button>
      </div>
    `;
  }).join('');
}

let wishlistCloseTimer = null;
function openWishlistDrawer(triggerEl = null) {
  if (isBagOpen) closeBagDrawer(false);
  if (isSearchOpen) closeSearchModal(false);
  clearTimeout(wishlistCloseTimer);

  if (triggerEl) lastFocusTrigger = triggerEl;
  else if (document.activeElement instanceof HTMLElement) lastFocusTrigger = document.activeElement;

  isWishlistOpen = true;
  updatePillCursorState();
  syncInertState();

  const overlay = document.getElementById('wishlist-overlay');
  const drawer = document.getElementById('wishlist-drawer');
  overlay.classList.remove('hidden');
  drawer.classList.remove('hidden');
  drawer.classList.add('flex');
  drawer.inert = false;
  drawer.setAttribute('aria-hidden', 'false');

  requestAnimationFrame(() => {
    drawer.classList.remove('translate-x-full');
    document.getElementById('wishlist-close-btn').focus({ preventScroll: true });
  });
}

function closeWishlistDrawer(restoreFocus = true) {
  if (!isWishlistOpen) return;
  clearTimeout(wishlistCloseTimer);
  isWishlistOpen = false;
  syncInertState();

  const overlay = document.getElementById('wishlist-overlay');
  const drawer = document.getElementById('wishlist-drawer');
  overlay.classList.add('hidden');
  drawer.classList.add('translate-x-full');
  drawer.inert = true;
  drawer.setAttribute('aria-hidden', 'true');

  const finish = () => {
    if (isWishlistOpen) return;
    drawer.classList.add('hidden');
    drawer.classList.remove('flex');
    updatePillCursorState();
    if (restoreFocus && lastFocusTrigger && document.contains(lastFocusTrigger)) {
      lastFocusTrigger.focus({ preventScroll: true });
    }
  };

  if (prefersReducedMotion.matches) finish();
  else wishlistCloseTimer = setTimeout(finish, 300);
}

// Quick Search Overlay with Light-Dismiss Backdrop
function openSearchModal(triggerEl = null) {
  if (isBagOpen) closeBagDrawer(false);
  if (isWishlistOpen) closeWishlistDrawer(false);

  if (triggerEl) lastFocusTrigger = triggerEl;
  else if (document.activeElement instanceof HTMLElement) lastFocusTrigger = document.activeElement;

  isSearchOpen = true;
  updatePillCursorState();
  syncInertState();

  const modal = document.getElementById('search-modal');
  modal.classList.remove('hidden');
  modal.inert = false;
  modal.setAttribute('aria-hidden', 'false');

  const input = document.getElementById('search-input');
  input.value = '';
  renderSearch('');
  setTimeout(() => input.focus(), 30);
}

function closeSearchModal(restoreFocus = true) {
  if (!isSearchOpen) return;
  isSearchOpen = false;
  syncInertState();

  const modal = document.getElementById('search-modal');
  modal.classList.add('hidden');
  modal.inert = true;
  modal.setAttribute('aria-hidden', 'true');
  updatePillCursorState();

  if (restoreFocus && lastFocusTrigger && document.contains(lastFocusTrigger)) {
    lastFocusTrigger.focus({ preventScroll: true });
  }
}

document.getElementById('search-modal').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeSearchModal();
});

function renderSearch(q) {
  const term = q.trim().toLowerCase();
  const matches = ALL_GARMENTS.filter(g =>
    g.name.toLowerCase().includes(term) ||
    g.lookTitle.toLowerCase().includes(term) ||
    g.lookNumber.toLowerCase().includes(term) ||
    g.fabric.toLowerCase().includes(term) ||
    g.category.toLowerCase().includes(term) ||
    g.collection.toLowerCase().includes(term)
  );
  const box = document.getElementById('search-results');
  if (matches.length === 0) {
    box.innerHTML = `<div class="py-8 text-center text-[10px] tracking-[0.18em] text-neutral-400">NO MATCHING GARMENTS</div>`;
    return;
  }
  box.innerHTML = matches.map(g => `
    <button type="button" onclick="closeSearchModal(false); openStudioForLook(${g.lookIdx}, ${g.garmentIdx})" class="w-full flex items-center gap-4 p-3 hover:bg-[#FAFBFD] transition-colors text-left">
      <div class="w-10 h-12 shrink-0 overflow-hidden bg-[#FAFBFD]">
        <img src="${g.img}" alt="${g.name}" style="object-position: ${g.crop || 'center top'};" onerror="handleImgError(this, 'product')" class="rail-photo-blend w-full h-full" />
      </div>
      <div class="flex-1">
        <div class="text-[10px] font-semibold tracking-[0.15em] uppercase">${g.name}</div>
        <div class="text-[9px] tracking-[0.18em] text-neutral-400 mt-0.5">${g.lookNumber} · ${g.category.toUpperCase()} · ${g.collection}</div>
      </div>
      <div class="text-xs font-medium">$${g.price.toLocaleString()}</div>
    </button>
  `).join('');
}

// =========================================================================
// 9. COLLECTION FILTERING (ALL / TRADITIONAL / MODERN) & RESET
// =========================================================================
function setCollectionFilter(col) {
  activeCollection = col;
  const headingEl = document.getElementById('runway-season-heading');
  if (col === 'TRADITIONAL') headingEl.textContent = 'SOUTH INDIAN TRADITIONAL';
  else if (col === 'MODERN') headingEl.textContent = 'MODERN SOUTH INDIAN';
  else headingEl.textContent = 'SOUTH INDIAN ATELIER';

  document.querySelectorAll('.col-btn').forEach(btn => {
    const isCurrent = btn.dataset.col === col;
    btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
    btn.className = isCurrent
      ? 'col-btn font-bold text-[#111111] transition-colors'
      : 'col-btn font-medium text-[#8A909A] hover:text-[#111111] transition-colors';
  });

  filteredLookIndices = LOOKS
    .map((l, i) => ({ l, i }))
    .filter(({ l }) => col === 'ALL' || l.collection === col)
    .map(({ i }) => i);

  targetPos = 0;
  currentPos = 0;
  activeFilteredIdx = 0;

  renderCategoryPills();
  renderTicks();
  if (filteredLookIndices.length > 0) {
    syncSidePanel(filteredLookIndices[0]);
  }
}

function resetToRunway() {
  closeSearchModal(false);
  closeBagDrawer(false);
  closeWishlistDrawer(false);
  closeStudioView(false);
  setCollectionFilter('ALL');
}

// Toast
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  el.classList.remove('hidden', 'toast-show');
  void el.offsetWidth;
  el.classList.add('toast-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}

// =========================================================================
// 10. TOPMOST-LAYER ESCAPE & GATED KEYBOARD NAVIGATION
// =========================================================================
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (isSearchOpen) {
      closeSearchModal();
    } else if (isBagOpen) {
      closeBagDrawer();
    } else if (isWishlistOpen) {
      closeWishlistDrawer();
    } else if (isStudioOpen && isCarePopoverOpen()) {
      closeCarePopover();
    } else if (isStudioOpen) {
      closeStudioView();
    }
    return;
  }

  if (hasModalOverlayOpen()) return;
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    e.preventDefault();
    if (isStudioOpen) {
      cycleStudioLook(1);
    } else {
      const maxPos = Math.max(0, filteredLookIndices.length - 1);
      targetPos = Math.min(maxPos, Math.round(targetPos) + 1);
    }
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (isStudioOpen) {
      cycleStudioLook(-1);
    } else {
      targetPos = Math.max(0, Math.round(targetPos) - 1);
    }
  }
});

window.addEventListener('resize', () => {
  if (isStudioOpen) applyStudioDepths(0);
  updatePillCursorState();
});

// Boot
window.addEventListener('DOMContentLoaded', () => {
  initRunwayStage();
  updateBagUI();
  updateWishlistUI();
  syncInertState();
  requestAnimationFrame(animateLoop);
});
