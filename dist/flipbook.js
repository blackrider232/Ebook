(() => {
  'use strict';

  const TOTAL_PAGES = 48;
  const EMPTY_GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

  const PDF_DOWNLOAD_URLS = {
    vi: 'https://drive.google.com/uc?export=download&id=1q8cDy1TZ5OBGNK7zH5eNkig_nV7A2aGW',
    en: 'https://drive.google.com/uc?export=download&id=1Rh5tO8enXA8l5K8-huM3KkmlHAqPSJ1L'
  };

  const UI_TEXT = {
    vi: {
      htmlTitle: 'Hà Nội — Kết nối, Đầu tư và Phát triển | E-Brochure 2026',
      docTitle: 'HÀ NỘI — KẾT NỐI, ĐẦU TƯ VÀ PHÁT TRIỂN',
      docSubtitle: 'Ấn phẩm Xúc tiến Đầu tư 2026 • UBND Thành phố Hà Nội',
      tocBtn: 'Mục lục',
      downloadPdfBtn: 'Tải PDF',
      downloadPdfAria: 'Tải file PDF gốc bản Tiếng Việt',
      tocPdfHeading: 'Tải ấn phẩm PDF gốc (InDesign chất lượng cao)',
      tocPdfVi: 'PDF Tiếng Việt (50.8 MB)',
      tocPdfEn: 'PDF Tiếng Anh (49.2 MB)',
      viewDouble: '2 trang',
      viewSingle: '1 trang',
      gestureHint: 'Kéo góc trang, bấm mép sách hoặc dùng phím ← → để lật trang • Lăn chuột để phóng to bản đồ',
      tocTitle: 'Mục lục & Danh sách trang',
      closeLabel: 'Đóng',
      tabChapters: 'Chuyên mục chính',
      tabThumbs: 'Tất cả 48 trang',
      pageLabel: 'Trang',
      pageAltPrefix: 'Trang'
    },
    en: {
      htmlTitle: 'Ha Noi — Connecting Opportunities for Investment and Development | E-Brochure 2026',
      docTitle: 'HA NOI — CONNECTING OPPORTUNITIES FOR INVESTMENT & DEVELOPMENT',
      docSubtitle: 'Investment Promotion Brochure 2026 • Ha Noi People’s Committee',
      tocBtn: 'Contents',
      downloadPdfBtn: 'Download PDF',
      downloadPdfAria: 'Download original English PDF',
      tocPdfHeading: 'Download Original Print-Quality PDFs',
      tocPdfVi: 'Vietnamese PDF (50.8 MB)',
      tocPdfEn: 'English PDF (49.2 MB)',
      viewDouble: '2 Pages',
      viewSingle: '1 Page',
      gestureHint: 'Drag page corners, click edges, or press ← → to flip • Scroll wheel to zoom into maps',
      tocTitle: 'Table of Contents & Pages',
      closeLabel: 'Close',
      tabChapters: 'Key Sections',
      tabThumbs: 'All 48 Pages',
      pageLabel: 'Page',
      pageAltPrefix: 'Page'
    }
  };

  const CHAPTERS = [
    { page: 1, vi: 'Bìa trước — Hà Nội: Kết nối, Đầu tư và Phát triển', en: 'Front Cover — Ha Noi: Connecting Opportunities' },
    { page: 4, vi: 'Vị thế Thủ đô & Luật Thủ đô 2026', en: 'Capital Overview & 2026 Law on the Capital' },
    { page: 6, vi: 'Thành tựu Kinh tế - Xã hội (2021 – 2026)', en: 'Socio-Economic Achievements (2021 – 2026)' },
    { page: 8, vi: 'Tình hình Thu hút Đầu tư Nước ngoài (FDI)', en: 'Foreign Direct Investment (FDI) Overview' },
    { page: 11, vi: 'Thương mại & Kim ngạch Xuất - Nhập khẩu', en: 'Trade: Export & Import Performance' },
    { page: 12, vi: 'Du lịch & Hệ thống Di sản Văn hóa', en: 'Tourism & Cultural Heritage Sites' },
    { page: 14, vi: 'Mục tiêu Phát triển KT-XH giai đoạn 2026 – 2030', en: 'Socio-Economic Targets (2026 – 2030)' },
    { page: 16, vi: 'Định hướng Thu hút FDI & Địa bàn Ưu tiên', en: 'FDI Priority Sectors & Priority Locations' },
    { page: 18, vi: 'Quy hoạch Tổng thể Thủ đô Tầm nhìn 100 năm', en: 'Ha Noi Capital Master Plan (100-Year Vision)' },
    { page: 20, vi: 'Liên kết Vùng & Chùm Đô thị Vệ tinh Hướng tâm', en: 'Regional Connectivity & Satellite Urban Clusters' },
    { page: 24, vi: '9 Cực Động lực Tăng trưởng & 9 Trục Phát triển', en: '9 Growth Poles & 9 Development Corridors' },
    { page: 28, vi: '9 Trung tâm, Hạ tầng Kỹ thuật & Đô thị TOD', en: '9 Centers, Technical Infrastructure & TOD Model' },
    { page: 31, vi: 'Quy hoạch KCN, Thương mại, Du lịch, Y tế & Làng nghề', en: 'Industrial Parks, Trade, Tourism, Healthcare & Craft Villages' },
    { page: 36, vi: 'Tái cấu trúc Đô thị Đa tầng & Kinh tế Tầng thấp', en: 'Multi-Layer Urban Restructuring & Low-Altitude Economy' },
    { page: 44, vi: 'Mô hình Làng trong Phố - Phố trong Làng & Bìa sau', en: 'Village-in-City Model & Back Cover' }
  ];

  // State
  const state = {
    lang: 'vi',
    singleMode: false,
    manualModeOverride: null, // null | 'single' | 'double'
    currentPage: 1, // 1..48 (in double mode: 1 for spread 0, even left page for inner spreads, 48 for spread 24)
    soundEnabled: true,
    autoPlayTimer: null,
    theme: 'dark',
    pageW: 400,
    pageH: 400,
    canvasPad: 80,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    zoom: 1,
    panX: 0,
    panY: 0
  };

  // Image cache: key = `${lang}:${pageNum}`
  const imgCache = new Map();

  // DOM References
  const docTitle = document.getElementById('docTitle');
  const docSubtitle = document.getElementById('docSubtitle');
  const langViBtn = document.getElementById('langViBtn');
  const langEnBtn = document.getElementById('langEnBtn');
  const openTocBtn = document.getElementById('openTocBtn');
  const tocBtnLabel = document.getElementById('tocBtnLabel');
  const downloadPdfLink = document.getElementById('downloadPdfLink');
  const downloadPdfLabel = document.getElementById('downloadPdfLabel');
  const viewModeBtn = document.getElementById('viewModeBtn');
  const viewModeLabel = document.getElementById('viewModeLabel');
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const autoPlayBtn = document.getElementById('autoPlayBtn');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const fullscreenBtn = document.getElementById('fullscreenBtn');

  const stageMain = document.getElementById('stageMain');
  const zoomViewport = document.getElementById('zoomViewport');
  const bookWrapper = document.getElementById('bookWrapper');
  const leftSlot = document.getElementById('leftSlot');
  const rightSlot = document.getElementById('rightSlot');
  const leftPageImg = document.getElementById('leftPageImg');
  const rightPageImg = document.getElementById('rightPageImg');
  const spineOverlay = document.getElementById('spineOverlay');
  const flipCanvas = document.getElementById('flipCanvas');
  const ctx = flipCanvas.getContext('2d');

  const prevSpreadBtn = document.getElementById('prevSpreadBtn');
  const nextSpreadBtn = document.getElementById('nextSpreadBtn');
  const firstPageBtn = document.getElementById('firstPageBtn');
  const footerPrevBtn = document.getElementById('footerPrevBtn');
  const footerNextBtn = document.getElementById('footerNextBtn');
  const lastPageBtn = document.getElementById('lastPageBtn');
  const pageSlider = document.getElementById('pageSlider');
  const pageCounter = document.getElementById('pageCounter');
  const chapterIndicator = document.getElementById('chapterIndicator');
  const gestureHint = document.getElementById('gestureHint');

  const zoomInBtn = document.getElementById('zoomInBtn');
  const zoomOutBtn = document.getElementById('zoomOutBtn');
  const zoomResetBtn = document.getElementById('zoomResetBtn');

  const tocDialog = document.getElementById('tocDialog');
  const tocTitle = document.getElementById('tocTitle');
  const closeTocLabel = document.getElementById('closeTocLabel');
  const tabChaptersBtn = document.getElementById('tabChaptersBtn');
  const tabThumbsBtn = document.getElementById('tabThumbsBtn');
  const chapterList = document.getElementById('chapterList');
  const thumbsGrid = document.getElementById('thumbsGrid');
  const tocPdfHeading = document.getElementById('tocPdfHeading');
  const tocPdfViLabel = document.getElementById('tocPdfViLabel');
  const tocPdfEnLabel = document.getElementById('tocPdfEnLabel');

  // Helper: Resolve page & thumbnail URLs (compatible with both Web Folder & Standalone Single-File HTML)
  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function getPageSrc(lang, pageNum) {
    if (!pageNum || pageNum < 1 || pageNum > TOTAL_PAGES) return null;
    if (window.INLINE_BOOK_DATA && window.INLINE_BOOK_DATA[lang] && window.INLINE_BOOK_DATA[lang][pageNum]) {
      return window.INLINE_BOOK_DATA[lang][pageNum];
    }
    return `pages/${lang}/p${pad2(pageNum)}.webp`;
  }

  function getThumbSrc(lang, pageNum) {
    if (!pageNum || pageNum < 1 || pageNum > TOTAL_PAGES) return null;
    if (window.INLINE_BOOK_DATA && window.INLINE_BOOK_DATA[lang] && window.INLINE_BOOK_DATA[lang][pageNum]) {
      return window.INLINE_BOOK_DATA[lang][pageNum];
    }
    return `thumbs/${lang}/p${pad2(pageNum)}.webp`;
  }

  function loadPageImage(lang, pageNum, priority = 'low') {
    if (!pageNum || pageNum < 1 || pageNum > TOTAL_PAGES) return Promise.resolve(null);
    const key = `${lang}:${pageNum}`;
    const existing = imgCache.get(key);
    if (existing && existing.complete && existing.naturalWidth > 0) {
      return Promise.resolve(existing);
    }
    if (existing && existing._promise) {
      return existing._promise;
    }

    const img = new Image();
    if (priority === 'low' && 'fetchPriority' in img) {
      img.fetchPriority = 'low';
    }
    const src = getPageSrc(lang, pageNum);
    const promise = new Promise((resolve) => {
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
    });
    img._promise = promise;
    img.src = src;
    imgCache.set(key, img);
    return promise;
  }

  function getCachedImage(lang, pageNum) {
    if (!pageNum) return null;
    const img = imgCache.get(`${lang}:${pageNum}`);
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }

  function preloadNeighbors() {
    const center = state.currentPage;
    for (let offset = -3; offset <= 5; offset++) {
      const p = center + offset;
      if (p >= 1 && p <= TOTAL_PAGES) {
        loadPageImage(state.lang, p, Math.abs(offset) <= 1 ? 'auto' : 'low');
      }
    }
  }

  // Web Audio API subtle paper flip sound (zero external MP3 dependency)
  let audioCtx = null;
  function playFlipSound() {
    if (!state.soundEnabled) return;
    try {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      const duration = 0.14;
      const sampleRate = audioCtx.sampleRate;
      const bufferSize = Math.floor(sampleRate * duration);
      const buffer = audioCtx.createBuffer(1, bufferSize, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const t = i / bufferSize;
        const env = Math.sin(Math.PI * t) * Math.exp(-2.8 * t);
        data[i] = (Math.random() * 2 - 1) * env * 0.28;
      }

      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100, audioCtx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(2400, audioCtx.currentTime + duration);
      filter.Q.value = 0.9;

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      noise.start();
    } catch (_) {
      // Ignore audio restrictions silently
    }
  }

  // Spread mapping helpers
  // In Double Mode:
  // spreadIndex 0 -> [null, 1]
  // spreadIndex k (1..23) -> [2k, 2k+1]
  // spreadIndex 24 -> [48, null]
  function pageToSpreadIndex(page) {
    if (page <= 1) return 0;
    if (page >= TOTAL_PAGES) return TOTAL_PAGES / 2;
    return Math.floor(page / 2);
  }

  function spreadToPages(spreadIdx) {
    const maxSpread = TOTAL_PAGES / 2;
    if (spreadIdx <= 0) return { left: null, right: 1 };
    if (spreadIdx >= maxSpread) return { left: TOTAL_PAGES, right: null };
    return { left: spreadIdx * 2, right: spreadIdx * 2 + 1 };
  }

  function getCoverShiftForSpread(spreadIdx) {
    if (state.singleMode) return 0;
    const maxSpread = TOTAL_PAGES / 2;
    if (spreadIdx <= 0) return -state.pageW * 0.5;
    if (spreadIdx >= maxSpread) return state.pageW * 0.5;
    return 0;
  }

  function getCurrentChapter(page) {
    let active = CHAPTERS[0];
    for (const ch of CHAPTERS) {
      if (page >= ch.page) active = ch;
    }
    return active;
  }

  // Layout Sizing
  function updateLayoutMetrics() {
    const rect = stageMain.getBoundingClientRect();
    const availW = Math.max(260, rect.width - 104);
    const availH = Math.max(240, rect.height - 36);

    const autoSingle = rect.width < 760 || availW / availH < 1.08;
    if (state.manualModeOverride === 'single') {
      state.singleMode = true;
    } else if (state.manualModeOverride === 'double') {
      state.singleMode = false;
    } else {
      state.singleMode = autoSingle;
    }

    let pageSize;
    if (state.singleMode) {
      pageSize = Math.floor(Math.min(availW, availH));
      bookWrapper.classList.add('single-mode');
    } else {
      pageSize = Math.floor(Math.min(availW / 2, availH));
      bookWrapper.classList.remove('single-mode');
    }

    state.pageW = Math.max(200, pageSize);
    state.pageH = state.pageW;
    state.canvasPad = Math.round(Math.max(50, state.pageW * 0.22));
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);

    const bookW = state.singleMode ? state.pageW : state.pageW * 2;
    const bookH = state.pageH;

    bookWrapper.style.setProperty('--book-w', `${bookW}px`);
    bookWrapper.style.setProperty('--book-h', `${bookH}px`);
    bookWrapper.style.setProperty('--canvas-pad', `${state.canvasPad}px`);

    const cw = bookW + state.canvasPad * 2;
    const ch = bookH + state.canvasPad * 2;
    flipCanvas.width = Math.round(cw * state.dpr);
    flipCanvas.height = Math.round(ch * state.dpr);

    syncStaticDOM();
  }

  // Update resting DOM images & controls
  function syncStaticDOM() {
    const t = UI_TEXT[state.lang];
    viewModeLabel.textContent = state.singleMode ? t.viewSingle : t.viewDouble;
    viewModeBtn.setAttribute('aria-pressed', String(state.singleMode));

    if (state.singleMode) {
      const p = state.currentPage;
      leftSlot.classList.add('is-empty');
      leftPageImg.src = EMPTY_GIF;
      leftPageImg.alt = '';

      rightSlot.classList.remove('is-empty');
      rightPageImg.src = getPageSrc(state.lang, p);
      rightPageImg.alt = `${t.pageAltPrefix} ${p}`;
      spineOverlay.classList.add('is-hidden');
      bookWrapper.style.setProperty('--cover-shift', '0px');

      pageCounter.textContent = `${t.pageLabel} ${p} / ${TOTAL_PAGES}`;
      pageSlider.value = String(p);

      const atStart = p <= 1;
      const atEnd = p >= TOTAL_PAGES;
      setNavDisabled(atStart, atEnd);
    } else {
      const spreadIdx = pageToSpreadIndex(state.currentPage);
      const { left, right } = spreadToPages(spreadIdx);

      if (left) {
        leftSlot.classList.remove('is-empty');
        leftPageImg.src = getPageSrc(state.lang, left);
        leftPageImg.alt = `${t.pageAltPrefix} ${left}`;
      } else {
        leftSlot.classList.add('is-empty');
        leftPageImg.src = EMPTY_GIF;
        leftPageImg.alt = '';
      }

      if (right) {
        rightSlot.classList.remove('is-empty');
        rightPageImg.src = getPageSrc(state.lang, right);
        rightPageImg.alt = `${t.pageAltPrefix} ${right}`;
      } else {
        rightSlot.classList.add('is-empty');
        rightPageImg.src = EMPTY_GIF;
        rightPageImg.alt = '';
      }

      if (left && right) {
        spineOverlay.classList.remove('is-hidden');
        pageCounter.textContent = `${t.pageLabel} ${left}–${right} / ${TOTAL_PAGES}`;
      } else {
        spineOverlay.classList.add('is-hidden');
        const singleP = left || right;
        pageCounter.textContent = `${t.pageLabel} ${singleP} / ${TOTAL_PAGES}`;
      }

      const shift = getCoverShiftForSpread(spreadIdx);
      bookWrapper.style.setProperty('--cover-shift', `${shift}px`);
      pageSlider.value = String(left || right);

      const maxSpread = TOTAL_PAGES / 2;
      setNavDisabled(spreadIdx <= 0, spreadIdx >= maxSpread);
    }

    const ch = getCurrentChapter(state.currentPage);
    chapterIndicator.textContent = ch[state.lang];
    highlightActiveTocItems();
    preloadNeighbors();
  }

  function setNavDisabled(atStart, atEnd) {
    prevSpreadBtn.disabled = atStart;
    footerPrevBtn.disabled = atStart;
    firstPageBtn.disabled = atStart;
    nextSpreadBtn.disabled = atEnd;
    footerNextBtn.disabled = atEnd;
    lastPageBtn.disabled = atEnd;
  }

  // =========================================================================
  // ORIGAMI 2D/3D DIAGONAL PAGE-CURL ENGINE
  // =========================================================================
  const flipAnim = {
    active: false,
    dragging: false,
    peeling: false,
    direction: 'next', // 'next' | 'prev'
    cornerY: 'bottom', // 'top' | 'bottom'
    pointerX: 0,
    pointerY: 0,
    rafId: null,
    // Pages involved in current flip:
    staticLeft: null,
    staticRight: null,
    frontPage: null,
    backPage: null,
    underPage: null,
    fromShift: 0,
    toShift: 0,
    targetPageAfter: 1
  };

  // Clamp dragged corner P to spine circles so paper cannot stretch or tear
  function clampCornerToSpine(px, py, c0x, c0y, spineX, W, H) {
    let x = px;
    let y = py;

    // 1. Circle centered at same-edge spine point (spineX, c0y) of radius W
    const dx1 = x - spineX;
    const dy1 = y - c0y;
    const d1 = Math.hypot(dx1, dy1);
    if (d1 > W && d1 > 0.001) {
      x = spineX + (dx1 / d1) * W;
      y = c0y + (dy1 / d1) * W;
    }

    // 2. Circle centered at opposite spine point (spineX, H - c0y) of radius hypot(W, H)
    const oppY = H - c0y;
    const maxDiag = Math.hypot(W, H);
    const dx2 = x - spineX;
    const dy2 = y - oppY;
    const d2 = Math.hypot(dx2, dy2);
    if (d2 > maxDiag && d2 > 0.001) {
      x = spineX + (dx2 / d2) * maxDiag;
      y = oppY + (dy2 / d2) * maxDiag;
    }

    // Prevent exact zero-length fold vector
    if (Math.hypot(x - c0x, y - c0y) < 1.2) {
      x = c0x + (spineX < c0x ? -1.2 : 1.2);
    }

    return { x, y };
  }

  // Sutherland-Hodgman polygon half-plane clip: keeps points where ((Q - M) . u) * sign >= 0
  function clipPolygonHalfPlane(poly, M, u, sign) {
    const out = [];
    const n = poly.length;
    if (n === 0) return out;

    const evalPt = (pt) => ((pt.x - M.x) * u.x + (pt.y - M.y) * u.y) * sign;

    for (let i = 0; i < n; i++) {
      const cur = poly[i];
      const prev = poly[(i + n - 1) % n];
      const curVal = evalPt(cur);
      const prevVal = evalPt(prev);

      if (curVal >= -1e-5) {
        if (prevVal < -1e-5) {
          const t = prevVal / (prevVal - curVal);
          out.push({
            x: prev.x + t * (cur.x - prev.x),
            y: prev.y + t * (cur.y - prev.y)
          });
        }
        out.push(cur);
      } else if (prevVal >= -1e-5) {
        const t = prevVal / (prevVal - curVal);
        out.push({
          x: prev.x + t * (cur.x - prev.x),
          y: prev.y + t * (cur.y - prev.y)
        });
      }
    }
    return out;
  }

  function reflectPoint(pt, M, u) {
    const d = (pt.x - M.x) * u.x + (pt.y - M.y) * u.y;
    return {
      x: pt.x - 2 * d * u.x,
      y: pt.y - 2 * d * u.y
    };
  }

  function tracePoly(context, poly) {
    if (poly.length < 3) return false;
    context.beginPath();
    context.moveTo(poly[0].x, poly[0].y);
    for (let i = 1; i < poly.length; i++) {
      context.lineTo(poly[i].x, poly[i].y);
    }
    context.closePath();
    return true;
  }

  function setDOMSlotsHidden(hidden) {
    const val = hidden ? '0' : '';
    leftSlot.style.opacity = val;
    rightSlot.style.opacity = val;
    if (hidden) {
      spineOverlay.style.opacity = '0';
    } else {
      spineOverlay.style.opacity = '';
    }
  }

  function clearFlipCanvas() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, flipCanvas.width, flipCanvas.height);
  }

  function drawPageOrPlaceholder(img, x, y, w, h) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, w, h);
    if (img) {
      ctx.drawImage(img, x, y, w, h);
    }
  }

  function renderFlipFrame() {
    const W = state.pageW;
    const H = state.pageH;
    const pad = state.canvasPad;
    const dpr = state.dpr;

    ctx.setTransform(dpr, 0, 0, dpr, pad * dpr, pad * dpr);
    ctx.clearRect(-pad, -pad, (state.singleMode ? W : 2 * W) + pad * 2, H + pad * 2);

    if (state.singleMode) {
      renderSingleModeFrame(W, H);
      return;
    }

    renderDoubleModeFrame(W, H);
  }

  function renderSingleModeFrame(W, H) {
    // In single mode, sheet always peels from right edge (W, c0y) toward (-W, c0y) with spine at x = 0
    const c0x = W;
    const c0y = flipAnim.cornerY === 'top' ? 0 : H;
    const P = clampCornerToSpine(flipAnim.pointerX, flipAnim.pointerY, c0x, c0y, 0, W, H);

    const M = { x: (c0x + P.x) * 0.5, y: (c0y + P.y) * 0.5 };
    const dx = c0x - P.x;
    const dy = c0y - P.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return;
    const u = { x: dx / dist, y: dy / dist };

    const sheetRect = [
      { x: 0, y: 0 },
      { x: W, y: 0 },
      { x: W, y: H },
      { x: 0, y: H }
    ];

    const flatPoly = clipPolygonHalfPlane(sheetRect, M, u, -1);
    const peeledPoly = clipPolygonHalfPlane(sheetRect, M, u, 1);
    const foldedPoly = peeledPoly.map((pt) => reflectPoint(pt, M, u));

    const frontImg = getCachedImage(state.lang, flipAnim.frontPage);
    const underImg = getCachedImage(state.lang, flipAnim.underPage);

    // 1. Base drop shadow for single book
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // 2. Underneath page in peeled region
    if (peeledPoly.length >= 3) {
      ctx.save();
      tracePoly(ctx, peeledPoly);
      ctx.clip();
      drawPageOrPlaceholder(underImg, 0, 0, W, H);

      const shadowW = Math.min(dist * 0.48, W * 0.35);
      const sg = ctx.createLinearGradient(M.x, M.y, M.x + u.x * shadowW, M.y + u.y * shadowW);
      sg.addColorStop(0, 'rgba(0, 0, 0, 0.34)');
      sg.addColorStop(0.55, 'rgba(0, 0, 0, 0.1)');
      sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // 3. Flat portion of front page
    if (flatPoly.length >= 3) {
      ctx.save();
      tracePoly(ctx, flatPoly);
      ctx.clip();
      drawPageOrPlaceholder(frontImg, 0, 0, W, H);
      ctx.restore();
    }

    // 4. Shadow cast by folded flap onto flatPoly
    if (foldedPoly.length >= 3 && flatPoly.length >= 3) {
      ctx.save();
      tracePoly(ctx, flatPoly);
      ctx.clip();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetX = -4;
      ctx.shadowOffsetY = 6;
      tracePoly(ctx, foldedPoly);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.restore();
    }

    // 5. Folded back paper surface with cylindrical curl highlight
    if (foldedPoly.length >= 3) {
      ctx.save();
      tracePoly(ctx, foldedPoly);
      ctx.clip();
      ctx.fillStyle = '#f1f5f9';
      ctx.fill();

      const curlW = Math.max(12, Math.min(dist * 0.55, W * 0.36));
      const cg = ctx.createLinearGradient(M.x, M.y, M.x - u.x * curlW, M.y - u.y * curlW);
      cg.addColorStop(0, 'rgba(0, 0, 0, 0.14)');
      cg.addColorStop(0.08, 'rgba(255, 255, 255, 0.65)');
      cg.addColorStop(0.38, 'rgba(255, 255, 255, 0.12)');
      cg.addColorStop(0.76, 'rgba(15, 23, 42, 0.12)');
      cg.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.restore();

      ctx.save();
      tracePoly(ctx, foldedPoly);
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
  }

  function renderDoubleModeFrame(W, H) {
    const isForward = flipAnim.direction === 'next';
    const c0x = isForward ? 2 * W : 0;
    const c0y = flipAnim.cornerY === 'top' ? 0 : H;
    const spineX = W;

    const P = clampCornerToSpine(flipAnim.pointerX, flipAnim.pointerY, c0x, c0y, spineX, W, H);

    // Smoothly interpolate cover centering shift as corner travels from c0x to opposite side (2W - c0x)
    const progress = Math.max(0, Math.min(1, Math.abs(c0x - P.x) / (2 * W)));
    const curShift = flipAnim.fromShift + (flipAnim.toShift - flipAnim.fromShift) * progress;
    bookWrapper.classList.add('no-shift-anim');
    bookWrapper.style.setProperty('--cover-shift', `${curShift}px`);

    const M = { x: (c0x + P.x) * 0.5, y: (c0y + P.y) * 0.5 };
    const dx = c0x - P.x;
    const dy = c0y - P.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return;
    const u = { x: dx / dist, y: dy / dist };

    const sheetRect = isForward
      ? [
          { x: W, y: 0 },
          { x: 2 * W, y: 0 },
          { x: 2 * W, y: H },
          { x: W, y: H }
        ]
      : [
          { x: 0, y: 0 },
          { x: W, y: 0 },
          { x: W, y: H },
          { x: 0, y: H }
        ];

    const flatPoly = clipPolygonHalfPlane(sheetRect, M, u, -1);
    const peeledPoly = clipPolygonHalfPlane(sheetRect, M, u, 1);
    const foldedPoly = peeledPoly.map((pt) => reflectPoint(pt, M, u));

    const staticLeftImg = getCachedImage(state.lang, flipAnim.staticLeft);
    const staticRightImg = getCachedImage(state.lang, flipAnim.staticRight);
    const frontImg = getCachedImage(state.lang, flipAnim.frontPage);
    const backImg = getCachedImage(state.lang, flipAnim.backPage);
    const underImg = getCachedImage(state.lang, flipAnim.underPage);

    // 1. Ambient book shadow beneath occupied book areas
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = '#ffffff';
    if (isForward) {
      if (flipAnim.staticLeft) ctx.fillRect(0, 0, W, H);
      if (flipAnim.underPage) {
        ctx.fillRect(W, 0, W, H);
      } else if (flatPoly.length >= 3) {
        tracePoly(ctx, flatPoly);
        ctx.fill();
      }
    } else {
      if (flipAnim.staticRight) ctx.fillRect(W, 0, W, H);
      if (flipAnim.underPage) {
        ctx.fillRect(0, 0, W, H);
      } else if (flatPoly.length >= 3) {
        tracePoly(ctx, flatPoly);
        ctx.fill();
      }
    }
    ctx.restore();

    // 2. Opposite static page
    if (isForward && flipAnim.staticLeft) {
      drawPageOrPlaceholder(staticLeftImg, 0, 0, W, H);
    } else if (!isForward && flipAnim.staticRight) {
      drawPageOrPlaceholder(staticRightImg, W, 0, W, H);
    }

    // 3. Underneath page revealed inside peeledPoly
    const sideOffsetX = isForward ? W : 0;
    if (flipAnim.underPage && peeledPoly.length >= 3) {
      ctx.save();
      tracePoly(ctx, peeledPoly);
      ctx.clip();
      drawPageOrPlaceholder(underImg, sideOffsetX, 0, W, H);

      // Soft cast shadow under the lifted crease
      const underShadowW = Math.min(dist * 0.5, W * 0.38);
      const ug = ctx.createLinearGradient(M.x, M.y, M.x + u.x * underShadowW, M.y + u.y * underShadowW);
      ug.addColorStop(0, 'rgba(0, 0, 0, 0.34)');
      ug.addColorStop(0.5, 'rgba(0, 0, 0, 0.1)');
      ug.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = ug;
      ctx.fillRect(sideOffsetX, 0, W, H);
      ctx.restore();
    }

    // 4. Remaining flat portion of turning frontPage
    if (flatPoly.length >= 3) {
      ctx.save();
      tracePoly(ctx, flatPoly);
      ctx.clip();
      drawPageOrPlaceholder(frontImg, sideOffsetX, 0, W, H);
      ctx.restore();
    }

    // 5. Central spine crease shadow on active surfaces
    const hasLeftSurface = isForward ? Boolean(flipAnim.staticLeft) : Boolean(flipAnim.underPage || flatPoly.length >= 3);
    const hasRightSurface = isForward ? Boolean(flipAnim.underPage || flatPoly.length >= 3) : Boolean(flipAnim.staticRight);
    if (hasLeftSurface && hasRightSurface) {
      const spGrad = ctx.createLinearGradient(W - 22, 0, W + 22, 0);
      spGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      spGrad.addColorStop(0.46, 'rgba(0, 0, 0, 0.22)');
      spGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.18)');
      spGrad.addColorStop(0.54, 'rgba(0, 0, 0, 0.2)');
      spGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = spGrad;
      ctx.fillRect(W - 22, 0, 44, H);
    }

    // 6. Drop shadow cast by foldedPoly onto underlying book pages
    if (foldedPoly.length >= 3) {
      ctx.save();
      ctx.beginPath();
      if (isForward) {
        if (flipAnim.staticLeft) ctx.rect(0, 0, W, H);
        if (flipAnim.underPage) {
          ctx.rect(W, 0, W, H);
        } else if (flatPoly.length >= 3) {
          ctx.moveTo(flatPoly[0].x, flatPoly[0].y);
          for (let i = 1; i < flatPoly.length; i++) ctx.lineTo(flatPoly[i].x, flatPoly[i].y);
          ctx.closePath();
        }
      } else {
        if (flipAnim.staticRight) ctx.rect(W, 0, W, H);
        if (flipAnim.underPage) {
          ctx.rect(0, 0, W, H);
        } else if (flatPoly.length >= 3) {
          ctx.moveTo(flatPoly[0].x, flatPoly[0].y);
          for (let i = 1; i < flatPoly.length; i++) ctx.lineTo(flatPoly[i].x, flatPoly[i].y);
          ctx.closePath();
        }
      }
      ctx.clip();

      ctx.shadowColor = 'rgba(0, 0, 0, 0.44)';
      ctx.shadowBlur = 26;
      ctx.shadowOffsetX = isForward ? -6 : 6;
      ctx.shadowOffsetY = 8;
      tracePoly(ctx, foldedPoly);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.fill();
      ctx.restore();
    }

    // 7. Folded back page image (pure rigid rotation matrix det = +1) + 3D cylindrical curl lighting
    if (foldedPoly.length >= 3) {
      ctx.save();
      tracePoly(ctx, foldedPoly);
      ctx.clip();

      const ux = u.x;
      const uy = u.y;
      const mDot = M.x * ux + M.y * uy;
      const preOriginX = isForward ? 2 * W : W;
      const dot0 = preOriginX * ux - mDot;
      const ox = preOriginX - 2 * dot0 * ux;
      const oy = -2 * dot0 * uy;

      const a = 2 * ux * ux - 1;
      const b = 2 * ux * uy;
      const c = -2 * ux * uy;
      const d = 1 - 2 * uy * uy;

      ctx.save();
      ctx.transform(a, b, c, d, ox, oy);
      drawPageOrPlaceholder(backImg, 0, 0, W, H);
      ctx.restore();

      // Cylindrical paper curl highlight & roll shadow perpendicular to fold crease
      const curlW = Math.max(14, Math.min(dist * 0.55, W * 0.38));
      const cg = ctx.createLinearGradient(M.x, M.y, M.x - ux * curlW, M.y - uy * curlW);
      cg.addColorStop(0, 'rgba(0, 0, 0, 0.16)');
      cg.addColorStop(0.06, 'rgba(255, 255, 255, 0.46)');
      cg.addColorStop(0.32, 'rgba(255, 255, 255, 0.09)');
      cg.addColorStop(0.72, 'rgba(15, 23, 42, 0.13)');
      cg.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = cg;
      tracePoly(ctx, foldedPoly);
      ctx.fill();
      ctx.restore();

      ctx.save();
      tracePoly(ctx, foldedPoly);
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.15)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Configure flip pages between two spreads (or two single pages)
  function prepareFlipTransition(targetPage, cornerY = 'bottom') {
    const W = state.pageW;
    const H = state.pageH;

    if (state.singleMode) {
      const cur = state.currentPage;
      if (targetPage === cur || targetPage < 1 || targetPage > TOTAL_PAGES) return false;
      const isNext = targetPage > cur;
      flipAnim.direction = isNext ? 'next' : 'prev';
      flipAnim.cornerY = cornerY;
      flipAnim.frontPage = isNext ? cur : targetPage;
      flipAnim.underPage = isNext ? targetPage : cur;
      flipAnim.targetPageAfter = targetPage;
      flipAnim.fromShift = 0;
      flipAnim.toShift = 0;

      loadPageImage(state.lang, flipAnim.frontPage, 'auto');
      loadPageImage(state.lang, flipAnim.underPage, 'auto');
      return true;
    }

    const curSpread = pageToSpreadIndex(state.currentPage);
    const targetSpread = pageToSpreadIndex(targetPage);
    if (targetSpread === curSpread) return false;

    const isNext = targetSpread > curSpread;
    const curPages = spreadToPages(curSpread);
    const nextPages = spreadToPages(targetSpread);

    flipAnim.direction = isNext ? 'next' : 'prev';
    flipAnim.cornerY = cornerY;
    flipAnim.fromShift = getCoverShiftForSpread(curSpread);
    flipAnim.toShift = getCoverShiftForSpread(targetSpread);
    flipAnim.targetPageAfter = nextPages.left || nextPages.right;

    if (isNext) {
      flipAnim.staticLeft = curPages.left;
      flipAnim.staticRight = null;
      flipAnim.frontPage = curPages.right;
      flipAnim.backPage = nextPages.left;
      flipAnim.underPage = nextPages.right;
    } else {
      flipAnim.staticLeft = null;
      flipAnim.staticRight = curPages.right;
      flipAnim.frontPage = curPages.left;
      flipAnim.backPage = nextPages.right;
      flipAnim.underPage = nextPages.left;
    }

    [flipAnim.staticLeft, flipAnim.staticRight, flipAnim.frontPage, flipAnim.backPage, flipAnim.underPage].forEach((p) => {
      if (p) loadPageImage(state.lang, p, 'auto');
    });

    return true;
  }

  function finishFlip(commit) {
    if (flipAnim.rafId) {
      cancelAnimationFrame(flipAnim.rafId);
      flipAnim.rafId = null;
    }
    flipAnim.active = false;
    flipAnim.dragging = false;
    flipAnim.peeling = false;
    bookWrapper.classList.remove('no-shift-anim');

    if (commit) {
      state.currentPage = flipAnim.targetPageAfter;
    }
    syncStaticDOM();
    setDOMSlotsHidden(false);
    clearFlipCanvas();
  }

  function animatePointerAlongArc(startPt, endPt, durationMs, commitOnEnd) {
    if (flipAnim.rafId) cancelAnimationFrame(flipAnim.rafId);
    flipAnim.active = true;
    setDOMSlotsHidden(true);

    const H = state.pageH;
    const arcLift = flipAnim.cornerY === 'bottom' ? -H * 0.16 : H * 0.16;
    const t0 = performance.now();

    function step(now) {
      const raw = Math.min(1, (now - t0) / durationMs);
      // Smooth cubic ease-in-out
      const ease = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;

      flipAnim.pointerX = startPt.x + (endPt.x - startPt.x) * ease;
      flipAnim.pointerY = startPt.y + (endPt.y - startPt.y) * ease + Math.sin(Math.PI * ease) * arcLift;

      renderFlipFrame();

      if (raw < 1) {
        flipAnim.rafId = requestAnimationFrame(step);
      } else {
        finishFlip(commitOnEnd);
      }
    }

    flipAnim.rafId = requestAnimationFrame(step);
  }

  async function goToPageAnimated(targetPage, cornerY = 'bottom') {
    if (flipAnim.active || flipAnim.dragging) return;
    if (state.zoom > 1.01) resetZoom();

    const ready = prepareFlipTransition(targetPage, cornerY);
    if (!ready) return;

    gestureHint.classList.add('is-faded');
    playFlipSound();

    // Ensure key turning pages are decoded so canvas never flashes blank
    await Promise.all([
      loadPageImage(state.lang, flipAnim.frontPage, 'auto'),
      loadPageImage(state.lang, flipAnim.backPage, 'auto'),
      loadPageImage(state.lang, flipAnim.underPage, 'auto')
    ]);

    const W = state.pageW;
    const H = state.pageH;
    const cy = cornerY === 'top' ? 0 : H;

    if (state.singleMode) {
      if (flipAnim.direction === 'next') {
        animatePointerAlongArc({ x: W - 2, y: cy }, { x: -W, y: cy }, 540, true);
      } else {
        animatePointerAlongArc({ x: -W + 2, y: cy }, { x: W, y: cy }, 540, true);
      }
    } else {
      if (flipAnim.direction === 'next') {
        animatePointerAlongArc({ x: 2 * W - 2, y: cy }, { x: 0, y: cy }, 580, true);
      } else {
        animatePointerAlongArc({ x: 2, y: cy }, { x: 2 * W, y: cy }, 580, true);
      }
    }
  }

  function flipNext() {
    if (state.singleMode) {
      if (state.currentPage < TOTAL_PAGES) goToPageAnimated(state.currentPage + 1, 'bottom');
    } else {
      const curSpread = pageToSpreadIndex(state.currentPage);
      if (curSpread < TOTAL_PAGES / 2) {
        const nextPages = spreadToPages(curSpread + 1);
        goToPageAnimated(nextPages.left || nextPages.right, 'bottom');
      }
    }
  }

  function flipPrev() {
    if (state.singleMode) {
      if (state.currentPage > 1) goToPageAnimated(state.currentPage - 1, 'bottom');
    } else {
      const curSpread = pageToSpreadIndex(state.currentPage);
      if (curSpread > 0) {
        const prevPages = spreadToPages(curSpread - 1);
        goToPageAnimated(prevPages.left || prevPages.right, 'bottom');
      }
    }
  }

  // =========================================================================
  // INTERACTIVE CORNER HOVER PEEL & POINTER DRAG-TO-FLIP
  // =========================================================================
  function getBookCoords(clientX, clientY) {
    const rect = bookWrapper.getBoundingClientRect();
    const scale = state.zoom;
    return {
      x: (clientX - rect.left) / scale,
      y: (clientY - rect.top) / scale
    };
  }

  let dragStart = null;

  flipCanvas.addEventListener('pointermove', (e) => {
    if (state.zoom > 1.01 || flipAnim.active) return;
    const pt = getBookCoords(e.clientX, e.clientY);
    const W = state.pageW;
    const H = state.pageH;

    if (flipAnim.dragging && dragStart) {
      flipAnim.pointerX = pt.x;
      flipAnim.pointerY = pt.y;
      dragStart.lastX = pt.x;
      dragStart.lastTime = performance.now();
      renderFlipFrame();
      return;
    }

    // Subtle corner peel hover preview on desktop mouse
    if (e.pointerType !== 'mouse') return;
    const bookW = state.singleMode ? W : 2 * W;
    const cornerZone = Math.min(76, W * 0.22);

    const nearRight = pt.x >= bookW - cornerZone && pt.x <= bookW + 12;
    const nearLeft = !state.singleMode && pt.x >= -12 && pt.x <= cornerZone;
    const nearTop = pt.y >= -12 && pt.y <= cornerZone;
    const nearBottom = pt.y >= H - cornerZone && pt.y <= H + 12;

    if (nearRight && (nearTop || nearBottom)) {
      const canNext = state.singleMode
        ? state.currentPage < TOTAL_PAGES
        : pageToSpreadIndex(state.currentPage) < TOTAL_PAGES / 2;
      if (canNext) {
        const target = state.singleMode
          ? state.currentPage + 1
          : (spreadToPages(pageToSpreadIndex(state.currentPage) + 1).left || TOTAL_PAGES);
        const cornerY = nearTop ? 'top' : 'bottom';
        if (!flipAnim.peeling || flipAnim.direction !== 'next' || flipAnim.cornerY !== cornerY) {
          if (!prepareFlipTransition(target, cornerY)) return;
          flipAnim.peeling = true;
          setDOMSlotsHidden(true);
        }
        flipAnim.pointerX = bookW - 34;
        flipAnim.pointerY = nearTop ? 26 : H - 26;
        renderFlipFrame();
        return;
      }
    } else if (nearLeft && (nearTop || nearBottom)) {
      const curSpread = pageToSpreadIndex(state.currentPage);
      if (curSpread > 0) {
        const prevPages = spreadToPages(curSpread - 1);
        const target = prevPages.left || prevPages.right;
        const cornerY = nearTop ? 'top' : 'bottom';
        if (!flipAnim.peeling || flipAnim.direction !== 'prev' || flipAnim.cornerY !== cornerY) {
          if (!prepareFlipTransition(target, cornerY)) return;
          flipAnim.peeling = true;
          setDOMSlotsHidden(true);
        }
        flipAnim.pointerX = 34;
        flipAnim.pointerY = nearTop ? 26 : H - 26;
        renderFlipFrame();
        return;
      }
    }

    if (flipAnim.peeling) {
      finishFlip(false);
    }
  });

  flipCanvas.addEventListener('pointerleave', () => {
    if (flipAnim.peeling && !flipAnim.dragging && !flipAnim.active) {
      finishFlip(false);
    }
  });

  flipCanvas.addEventListener('pointerdown', (e) => {
    if (state.zoom > 1.01 || flipAnim.active || e.button !== 0) return;
    const pt = getBookCoords(e.clientX, e.clientY);
    const W = state.pageW;
    const H = state.pageH;
    const bookW = state.singleMode ? W : 2 * W;

    if (pt.y < -10 || pt.y > H + 10 || pt.x < -10 || pt.x > bookW + 10) return;

    const edgeBand = state.singleMode ? W * 0.42 : W * 0.45;
    const cornerY = pt.y < H * 0.45 ? 'top' : 'bottom';

    if (pt.x >= bookW - edgeBand) {
      const canNext = state.singleMode
        ? state.currentPage < TOTAL_PAGES
        : pageToSpreadIndex(state.currentPage) < TOTAL_PAGES / 2;
      if (!canNext) return;

      const target = state.singleMode
        ? state.currentPage + 1
        : (spreadToPages(pageToSpreadIndex(state.currentPage) + 1).left || TOTAL_PAGES);

      if (!prepareFlipTransition(target, cornerY)) return;
      flipCanvas.setPointerCapture(e.pointerId);
      flipAnim.dragging = true;
      flipAnim.peeling = false;
      setDOMSlotsHidden(true);
      dragStart = {
        x: pt.x,
        y: pt.y,
        lastX: pt.x,
        startTime: performance.now(),
        lastTime: performance.now()
      };
      flipAnim.pointerX = Math.min(bookW - 14, pt.x);
      flipAnim.pointerY = pt.y;
      gestureHint.classList.add('is-faded');
      renderFlipFrame();
    } else if (!state.singleMode && pt.x <= edgeBand) {
      const curSpread = pageToSpreadIndex(state.currentPage);
      if (curSpread <= 0) return;
      const prevPages = spreadToPages(curSpread - 1);
      const target = prevPages.left || prevPages.right;

      if (!prepareFlipTransition(target, cornerY)) return;
      flipCanvas.setPointerCapture(e.pointerId);
      flipAnim.dragging = true;
      flipAnim.peeling = false;
      setDOMSlotsHidden(true);
      dragStart = {
        x: pt.x,
        y: pt.y,
        lastX: pt.x,
        startTime: performance.now(),
        lastTime: performance.now()
      };
      flipAnim.pointerX = Math.max(14, pt.x);
      flipAnim.pointerY = pt.y;
      gestureHint.classList.add('is-faded');
      renderFlipFrame();
    } else if (state.singleMode && pt.x <= edgeBand) {
      // Single mode tap/swipe from left edge -> go to previous page
      if (state.currentPage <= 1) return;
      dragStart = {
        x: pt.x,
        y: pt.y,
        singlePrevTap: true,
        startTime: performance.now()
      };
      flipCanvas.setPointerCapture(e.pointerId);
    }
  });

  function handlePointerRelease(e) {
    if (dragStart && dragStart.singlePrevTap) {
      const pt = getBookCoords(e.clientX, e.clientY);
      const moved = pt.x - dragStart.x;
      dragStart = null;
      if (moved > -20) {
        flipPrev();
      }
      return;
    }

    if (!flipAnim.dragging || !dragStart) return;
    const pt = getBookCoords(e.clientX, e.clientY);
    const W = state.pageW;
    const H = state.pageH;
    const bookW = state.singleMode ? W : 2 * W;
    const cy = flipAnim.cornerY === 'top' ? 0 : H;

    const totalDragDist = Math.hypot(pt.x - dragStart.x, pt.y - dragStart.y);
    const dt = Math.max(1, performance.now() - dragStart.startTime);
    const vx = (pt.x - dragStart.x) / dt;
    dragStart = null;
    flipAnim.dragging = false;

    const isQuickClick = totalDragDist < 10 && dt < 320;

    if (state.singleMode) {
      const shouldCommit = isQuickClick || pt.x < W * 0.58 || vx < -0.3;
      if (shouldCommit) playFlipSound();
      const destX = shouldCommit ? -W : W;
      animatePointerAlongArc({ x: flipAnim.pointerX, y: flipAnim.pointerY }, { x: destX, y: cy }, 380, shouldCommit);
      return;
    }

    if (flipAnim.direction === 'next') {
      const shouldCommit = isQuickClick || pt.x < bookW * 0.62 || vx < -0.32;
      if (shouldCommit) playFlipSound();
      const destX = shouldCommit ? 0 : bookW;
      animatePointerAlongArc({ x: flipAnim.pointerX, y: flipAnim.pointerY }, { x: destX, y: cy }, 400, shouldCommit);
    } else {
      const shouldCommit = isQuickClick || pt.x > bookW * 0.38 || vx > 0.32;
      if (shouldCommit) playFlipSound();
      const destX = shouldCommit ? bookW : 0;
      animatePointerAlongArc({ x: flipAnim.pointerX, y: flipAnim.pointerY }, { x: destX, y: cy }, 400, shouldCommit);
    }
  }

  flipCanvas.addEventListener('pointerup', handlePointerRelease);
  flipCanvas.addEventListener('pointercancel', () => {
    if (flipAnim.dragging || flipAnim.peeling) {
      dragStart = null;
      finishFlip(false);
    }
  });

  // =========================================================================
  // MAP ZOOM & PAN (100% .. 350%)
  // =========================================================================
  function applyZoomTransform() {
    if (state.zoom <= 1.01) {
      state.zoom = 1;
      state.panX = 0;
      state.panY = 0;
      zoomViewport.classList.remove('is-zoomed');
    } else {
      const maxPanX = state.pageW * (state.singleMode ? 0.6 : 1.1) * (state.zoom - 1);
      const maxPanY = state.pageH * 0.6 * (state.zoom - 1);
      state.panX = Math.max(-maxPanX, Math.min(maxPanX, state.panX));
      state.panY = Math.max(-maxPanY, Math.min(maxPanY, state.panY));
      zoomViewport.classList.add('is-zoomed');
    }
    zoomViewport.style.setProperty('--zoom-scale', String(state.zoom));
    zoomViewport.style.setProperty('--pan-x', `${state.panX}px`);
    zoomViewport.style.setProperty('--pan-y', `${state.panY}px`);
    zoomResetBtn.textContent = `${Math.round(state.zoom * 100)}%`;
  }

  function setZoom(newZoom) {
    if (flipAnim.peeling) finishFlip(false);
    state.zoom = Math.max(1, Math.min(3.5, newZoom));
    applyZoomTransform();
  }

  function resetZoom() {
    setZoom(1);
  }

  zoomInBtn.addEventListener('click', () => setZoom(state.zoom + 0.4));
  zoomOutBtn.addEventListener('click', () => setZoom(state.zoom - 0.4));
  zoomResetBtn.addEventListener('click', resetZoom);

  stageMain.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.22 : -0.22;
      setZoom(state.zoom + delta);
    },
    { passive: false }
  );

  stageMain.addEventListener('dblclick', (e) => {
    if (e.target.closest('button, .zoom-pill')) return;
    if (state.zoom > 1.05) {
      resetZoom();
    } else {
      setZoom(2.2);
    }
  });

  // Drag-to-pan when zoomed in
  let panDrag = null;
  zoomViewport.addEventListener('pointerdown', (e) => {
    if (state.zoom <= 1.01 || e.button !== 0) return;
    panDrag = {
      startX: e.clientX - state.panX,
      startY: e.clientY - state.panY
    };
    zoomViewport.classList.add('is-panning');
    zoomViewport.setPointerCapture(e.pointerId);
  });

  zoomViewport.addEventListener('pointermove', (e) => {
    if (!panDrag) return;
    state.panX = e.clientX - panDrag.startX;
    state.panY = e.clientY - panDrag.startY;
    applyZoomTransform();
  });

  const endPan = () => {
    panDrag = null;
    zoomViewport.classList.remove('is-panning');
  };
  zoomViewport.addEventListener('pointerup', endPan);
  zoomViewport.addEventListener('pointercancel', endPan);

  // =========================================================================
  // LANGUAGE, TOC DIALOG (WITH LIGHT-DISMISS FALLBACK), TOOLBAR & SHORTCUTS
  // =========================================================================
  function setLanguage(lang) {
    if (lang !== 'vi' && lang !== 'en') return;
    if (flipAnim.active || flipAnim.dragging) finishFlip(false);
    state.lang = lang;

    // Update <html lang="..."> per modern-web-guidance html specification
    document.documentElement.lang = lang;
    const t = UI_TEXT[lang];
    document.title = t.htmlTitle;
    docTitle.textContent = t.docTitle;
    docSubtitle.textContent = t.docSubtitle;
    tocBtnLabel.textContent = t.tocBtn;
    if (downloadPdfLink) {
      downloadPdfLink.href = PDF_DOWNLOAD_URLS[lang];
      downloadPdfLink.setAttribute('aria-label', t.downloadPdfAria);
    }
    if (downloadPdfLabel) downloadPdfLabel.textContent = t.downloadPdfBtn;
    if (tocPdfHeading) tocPdfHeading.textContent = t.tocPdfHeading;
    if (tocPdfViLabel) tocPdfViLabel.textContent = t.tocPdfVi;
    if (tocPdfEnLabel) tocPdfEnLabel.textContent = t.tocPdfEn;
    gestureHint.textContent = t.gestureHint;
    tocTitle.textContent = t.tocTitle;
    closeTocLabel.textContent = t.closeLabel;
    tabChaptersBtn.textContent = t.tabChapters;
    tabThumbsBtn.textContent = t.tabThumbs;

    langViBtn.setAttribute('aria-pressed', String(lang === 'vi'));
    langEnBtn.setAttribute('aria-pressed', String(lang === 'en'));

    buildTocContents();
    syncStaticDOM();
  }

  function buildTocContents() {
    const t = UI_TEXT[state.lang];

    // Chapters
    chapterList.innerHTML = '';
    for (const ch of CHAPTERS) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chapter-btn';
      btn.dataset.page = String(ch.page);

      const titleSpan = document.createElement('span');
      titleSpan.className = 'chapter-title';
      titleSpan.textContent = ch[state.lang];

      const badgeSpan = document.createElement('span');
      badgeSpan.className = 'chapter-page-badge';
      badgeSpan.textContent = `${t.pageLabel} ${ch.page}`;

      btn.append(titleSpan, badgeSpan);
      btn.addEventListener('click', () => {
        tocDialog.close();
        goToPageAnimated(ch.page, 'bottom');
      });
      li.appendChild(btn);
      chapterList.appendChild(li);
    }

    // All 48 Page Thumbnails (using standard loading="lazy" without fetchpriority="low")
    thumbsGrid.innerHTML = '';
    for (let p = 1; p <= TOTAL_PAGES; p++) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'thumb-card';
      card.dataset.page = String(p);

      const img = document.createElement('img');
      img.src = getThumbSrc(state.lang, p);
      img.alt = `${t.pageAltPrefix} ${p}`;
      img.width = 320;
      img.height = 320;
      img.loading = 'lazy';

      const lbl = document.createElement('span');
      lbl.className = 'thumb-label';
      lbl.textContent = `${t.pageLabel} ${p}`;

      card.append(img, lbl);
      card.addEventListener('click', () => {
        tocDialog.close();
        goToPageAnimated(p, 'bottom');
      });
      thumbsGrid.appendChild(card);
    }

    highlightActiveTocItems();
  }

  function highlightActiveTocItems() {
    const activeCh = getCurrentChapter(state.currentPage);
    chapterList.querySelectorAll('.chapter-btn').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.page) === activeCh.page);
    });

    const visiblePages = new Set();
    if (state.singleMode) {
      visiblePages.add(state.currentPage);
    } else {
      const { left, right } = spreadToPages(pageToSpreadIndex(state.currentPage));
      if (left) visiblePages.add(left);
      if (right) visiblePages.add(right);
    }

    thumbsGrid.querySelectorAll('.thumb-card').forEach((card) => {
      card.classList.toggle('is-current', visiblePages.has(Number(card.dataset.page)));
    });
  }

  // Native <dialog closedby="any"> + mandatory fallback for browsers without closedBy support (e.g. Safari)
  openTocBtn.addEventListener('click', () => {
    tocDialog.showModal();
  });

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    tocDialog.addEventListener('click', (event) => {
      if (event.target !== tocDialog) return;
      const rect = tocDialog.getBoundingClientRect();
      const isDialogContent =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (isDialogContent) return;
      tocDialog.close();
    });
  }

  tabChaptersBtn.addEventListener('click', () => {
    tabChaptersBtn.setAttribute('aria-selected', 'true');
    tabThumbsBtn.setAttribute('aria-selected', 'false');
    chapterList.hidden = false;
    thumbsGrid.hidden = true;
  });

  tabThumbsBtn.addEventListener('click', () => {
    tabThumbsBtn.setAttribute('aria-selected', 'true');
    tabChaptersBtn.setAttribute('aria-selected', 'false');
    thumbsGrid.hidden = false;
    chapterList.hidden = true;
  });

  // Toolbar Controls
  langViBtn.addEventListener('click', () => setLanguage('vi'));
  langEnBtn.addEventListener('click', () => setLanguage('en'));

  viewModeBtn.addEventListener('click', () => {
    state.manualModeOverride = state.singleMode ? 'double' : 'single';
    resetZoom();
    updateLayoutMetrics();
  });

  soundToggleBtn.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    soundToggleBtn.setAttribute('aria-pressed', String(state.soundEnabled));
  });

  autoPlayBtn.addEventListener('click', () => {
    if (state.autoPlayTimer) {
      clearInterval(state.autoPlayTimer);
      state.autoPlayTimer = null;
      autoPlayBtn.setAttribute('aria-pressed', 'false');
    } else {
      autoPlayBtn.setAttribute('aria-pressed', 'true');
      state.autoPlayTimer = setInterval(() => {
        const atEnd = state.singleMode
          ? state.currentPage >= TOTAL_PAGES
          : pageToSpreadIndex(state.currentPage) >= TOTAL_PAGES / 2;
        if (atEnd) {
          goToPageAnimated(1, 'bottom');
        } else {
          flipNext();
        }
      }, 4200);
    }
  });

  themeToggleBtn.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = state.theme;
    themeToggleBtn.setAttribute('aria-pressed', String(state.theme === 'light'));
  });

  fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  });

  document.addEventListener('fullscreenchange', () => {
    fullscreenBtn.setAttribute('aria-pressed', String(Boolean(document.fullscreenElement)));
  });

  // Navigation buttons & slider
  nextSpreadBtn.addEventListener('click', flipNext);
  footerNextBtn.addEventListener('click', flipNext);
  prevSpreadBtn.addEventListener('click', flipPrev);
  footerPrevBtn.addEventListener('click', flipPrev);
  firstPageBtn.addEventListener('click', () => goToPageAnimated(1, 'bottom'));
  lastPageBtn.addEventListener('click', () => goToPageAnimated(TOTAL_PAGES, 'bottom'));

  pageSlider.addEventListener('change', () => {
    const target = Number(pageSlider.value);
    goToPageAnimated(target, 'bottom');
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (tocDialog.open) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault();
      flipNext();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      flipPrev();
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToPageAnimated(1, 'bottom');
    } else if (e.key === 'End') {
      e.preventDefault();
      goToPageAnimated(TOTAL_PAGES, 'bottom');
    } else if (e.key === '+' || e.key === '=') {
      setZoom(state.zoom + 0.35);
    } else if (e.key === '-') {
      setZoom(state.zoom - 0.35);
    } else if (e.key === '0') {
      resetZoom();
    }
  });

  window.addEventListener('resize', () => {
    if (flipAnim.active || flipAnim.peeling) finishFlip(false);
    updateLayoutMetrics();
  });

  // Boot
  const availableInlineLangs = window.INLINE_BOOK_DATA ? Object.keys(window.INLINE_BOOK_DATA) : ['vi', 'en'];
  if (availableInlineLangs.length === 1) {
    const langGroup = document.querySelector('.lang-switch');
    if (langGroup) langGroup.style.display = 'none';
  }
  const urlParams = new URLSearchParams(window.location.search);
  const requestedLang = urlParams.get('lang') === 'en' ? 'en' : 'vi';
  const initialLang = availableInlineLangs.includes(requestedLang) ? requestedLang : availableInlineLangs[0];
  const initialPage = Math.max(1, Math.min(TOTAL_PAGES, Number(urlParams.get('page')) || 1));
  state.currentPage = initialPage;

  setLanguage(initialLang);
  updateLayoutMetrics();
})();
