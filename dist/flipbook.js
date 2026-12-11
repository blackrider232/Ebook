(() => {
  'use strict';

  const TOTAL_PAGES = 48;
  const ASSET_VERSION = '20261211';
  const EMPTY_GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

  const PDF_DOWNLOAD_URLS = {
    vi: 'https://drive.google.com/uc?export=download&id=1wWQ3yqvXCTw-Xqxq59C_9lHSDhe2cVSx',
    en: 'https://drive.google.com/uc?export=download&id=1aa6dE5HONlgQ1bFAiOmZHCB_us4VS58c'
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
      tocPdfVi: 'PDF Tiếng Việt (50.3 MB)',
      tocPdfEn: 'PDF Tiếng Anh (49.9 MB)',
      viewDouble: '2 trang',
      viewSingle: '1 trang',
      gestureDesktop: 'Kéo góc trang, bấm mép sách hoặc dùng phím ← → để lật trang • Lăn chuột để phóng to bản đồ',
      gestureMobile: 'Vuốt ngang lật trang • Chụm 2 ngón / chạm đúp phóng to',
      tocTitle: 'Mục lục & Danh sách trang',
      closeLabel: 'Đóng',
      tabChapters: 'Chuyên mục chính',
      tabThumbs: 'Tất cả 48 trang',
      pageLabel: 'Trang',
      pageAltPrefix: 'Trang',
      settingsTitle: 'Tùy chọn hiển thị',
      mImmersive: 'Xem toàn trang',
      exitImmersive: 'Hiện công cụ',
      mViewSingle: 'Đang xem: 1 trang',
      mViewDouble: 'Đang xem: 2 trang',
      mSound: 'Âm thanh lật giấy',
      mAutoPlay: 'Tự động lật',
      mTheme: 'Nền Sáng / Tối',
      mFullscreen: 'Toàn màn hình',
      offlinePdfNotice: 'Thiết bị đang ngoại tuyến (Offline). Vui lòng kết nối Internet để tải file PDF gốc từ Google Drive.'
    },
    en: {
      htmlTitle: 'Ha Noi — Connecting Opportunities for Investment and Development | E-Brochure 2026',
      docTitle: 'HA NOI — CONNECTING OPPORTUNITIES FOR INVESTMENT & DEVELOPMENT',
      docSubtitle: 'Investment Promotion Brochure 2026 • Ha Noi People’s Committee',
      tocBtn: 'Contents',
      downloadPdfBtn: 'Download PDF',
      downloadPdfAria: 'Download original English PDF',
      tocPdfHeading: 'Download Original Print-Quality PDFs',
      tocPdfVi: 'Vietnamese PDF (50.3 MB)',
      tocPdfEn: 'English PDF (49.9 MB)',
      viewDouble: '2 Pages',
      viewSingle: '1 Page',
      gestureDesktop: 'Drag page corners, click edges, or press ← → to flip • Scroll wheel to zoom into maps',
      gestureMobile: 'Swipe to flip • Pinch or double-tap to zoom maps',
      tocTitle: 'Table of Contents & Pages',
      closeLabel: 'Close',
      tabChapters: 'Key Sections',
      tabThumbs: 'All 48 Pages',
      pageLabel: 'Page',
      pageAltPrefix: 'Page',
      settingsTitle: 'Display Options',
      mImmersive: 'Full-Page Reading',
      exitImmersive: 'Show Controls',
      mViewSingle: 'Layout: 1 Page',
      mViewDouble: 'Layout: 2 Pages',
      mSound: 'Page Flip Sound',
      mAutoPlay: 'Auto-Flip Slideshow',
      mTheme: 'Light / Dark Theme',
      mFullscreen: 'Fullscreen',
      offlinePdfNotice: 'Device is offline. Please connect to the Internet to download the original PDF from Google Drive.'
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
    { page: 18, vi: 'Quy hoạch Thủ đô Hà Nội', en: 'Ha Noi Capital Master Plan' },
    { page: 20, vi: 'Liên kết Vùng & Chùm Đô thị Vệ tinh Hướng tâm', en: 'Regional Connectivity & Satellite Urban Clusters' },
    { page: 24, vi: '9 Cực Động lực Tăng trưởng & 9 Trục Phát triển', en: '9 Growth Poles & 9 Development Corridors' },
    { page: 28, vi: '9 Trung tâm, Hạ tầng Kỹ thuật & Đô thị TOD', en: '9 Centers, Technical Infrastructure & TOD Model' },
    { page: 31, vi: 'Quy hoạch KCN, Thương mại, Du lịch, Y tế & Làng nghề', en: 'Industrial Parks, Trade, Tourism, Healthcare & Craft Villages' },
    { page: 36, vi: 'Tái cấu trúc Đô thị Đa tầng & Kinh tế Tầng thấp', en: 'Multi-Layer Urban Restructuring & Low-Altitude Economy' },
    { page: 44, vi: 'Mô hình Làng trong Phố - Phố trong Làng & Bìa sau', en: 'Village-in-City Model & Back Cover' }
  ];

  const isCoarsePointer = () => window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;

  // State
  const state = {
    lang: 'vi',
    singleMode: false,
    manualModeOverride: null, // null | 'single' | 'double'
    currentPage: 1,
    soundEnabled: true,
    autoPlayTimer: null,
    theme: 'dark',
    immersive: false,
    pageW: 400,
    pageH: 400,
    canvasPad: 60,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    zoom: 1,
    panX: 0,
    panY: 0
  };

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
  const openSettingsBtn = document.getElementById('openSettingsBtn');

  const stageMain = document.getElementById('stageMain');
  const mobileChapterPill = document.getElementById('mobileChapterPill');
  const immersiveBtn = document.getElementById('immersiveBtn');
  const exitImmersiveBtn = document.getElementById('exitImmersiveBtn');
  const exitImmersiveLabel = document.getElementById('exitImmersiveLabel');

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

  const settingsDialog = document.getElementById('settingsDialog');
  const settingsTitle = document.getElementById('settingsTitle');
  const mImmersiveBtn = document.getElementById('mImmersiveBtn');
  const mImmersiveLabel = document.getElementById('mImmersiveLabel');
  const mViewModeBtn = document.getElementById('mViewModeBtn');
  const mViewModeLabel = document.getElementById('mViewModeLabel');
  const mSoundBtn = document.getElementById('mSoundBtn');
  const mSoundLabel = document.getElementById('mSoundLabel');
  const mAutoPlayBtn = document.getElementById('mAutoPlayBtn');
  const mAutoPlayLabel = document.getElementById('mAutoPlayLabel');
  const mThemeBtn = document.getElementById('mThemeBtn');
  const mThemeLabel = document.getElementById('mThemeLabel');
  const mFullscreenBtn = document.getElementById('mFullscreenBtn');
  const mFullscreenLabel = document.getElementById('mFullscreenLabel');

  // Feature-detect native Fullscreen support (iOS iPhone Safari disables requestFullscreen on non-video elements)
  const canFullscreen = Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  if (!canFullscreen) {
    if (fullscreenBtn) fullscreenBtn.style.display = 'none';
    if (mFullscreenBtn) mFullscreenBtn.hidden = true;
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function getPageSrc(lang, pageNum) {
    if (!pageNum || pageNum < 1 || pageNum > TOTAL_PAGES) return null;
    if (window.INLINE_BOOK_DATA && window.INLINE_BOOK_DATA[lang] && window.INLINE_BOOK_DATA[lang][pageNum]) {
      return window.INLINE_BOOK_DATA[lang][pageNum];
    }
    return `pages/${lang}/p${pad2(pageNum)}.webp?v=${ASSET_VERSION}`;
  }

  function getThumbSrc(lang, pageNum) {
    if (!pageNum || pageNum < 1 || pageNum > TOTAL_PAGES) return null;
    if (window.INLINE_BOOK_DATA && window.INLINE_BOOK_DATA[lang] && window.INLINE_BOOK_DATA[lang][pageNum]) {
      return window.INLINE_BOOK_DATA[lang][pageNum];
    }
    return `thumbs/${lang}/p${pad2(pageNum)}.webp?v=${ASSET_VERSION}`;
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

  // Web Audio API subtle paper flip sound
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

  // =========================================================================
  // RESPONSIVE LAYOUT METRICS (Optimized for S25 Ultra, iPhone 14 Pro & Pro Max)
  // =========================================================================
  function updateLayoutMetrics() {
    const rect = stageMain.getBoundingClientRect();
    const cs = window.getComputedStyle(stageMain);
    const safePadX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const innerW = Math.max(240, rect.width - safePadX);
    const innerH = Math.max(200, rect.height);

    const isMobilePortrait = rect.width < 768 && innerH >= innerW * 0.92;
    const isLandscapePhone = innerH <= 500 && innerW > innerH;

    let availW;
    let availH;

    if (isMobilePortrait) {
      // Edge-to-edge full-width page on mobile portrait (97% of screen width!)
      availW = innerW - 12;
      // Reserve clean vertical room for chapter pill above & zoom pill below so zero UI overlaps the page
      availH = innerH - (state.immersive ? 16 : 84);
    } else if (isLandscapePhone) {
      availW = innerW - (state.immersive ? 96 : 112);
      availH = innerH - 12;
    } else {
      availW = Math.max(260, innerW - 104);
      availH = Math.max(240, innerH - 32);
    }

    const autoSingle = isMobilePortrait || (!isLandscapePhone && rect.width < 768) || availW / availH < 1.15;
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

    state.pageW = Math.max(180, pageSize);
    state.pageH = state.pageW;
    state.canvasPad = Math.round(Math.max(36, state.pageW * 0.18));
    // Full 3x Super Retina / QHD+ canvas sharpness on mobile phones; 2x on large desktop spreads
    const maxDpr = state.pageW <= 520 ? 3 : 2;
    state.dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

    const bookW = state.singleMode ? state.pageW : state.pageW * 2;
    const bookH = state.pageH;

    bookWrapper.style.setProperty('--book-w', `${bookW}px`);
    bookWrapper.style.setProperty('--book-h', `${bookH}px`);
    bookWrapper.style.setProperty('--canvas-pad', `${state.canvasPad}px`);

    const cw = bookW + state.canvasPad * 2;
    const ch = bookH + state.canvasPad * 2;
    flipCanvas.width = Math.round(cw * state.dpr);
    flipCanvas.height = Math.round(ch * state.dpr);

    const t = UI_TEXT[state.lang];
    gestureHint.textContent = isCoarsePointer() ? t.gestureMobile : t.gestureDesktop;

    syncStaticDOM();
  }

  function syncStaticDOM() {
    const t = UI_TEXT[state.lang];
    viewModeLabel.textContent = state.singleMode ? t.viewSingle : t.viewDouble;
    viewModeBtn.setAttribute('aria-pressed', String(state.singleMode));
    if (mViewModeBtn) mViewModeBtn.setAttribute('aria-pressed', String(state.singleMode));
    if (mViewModeLabel) mViewModeLabel.textContent = state.singleMode ? t.mViewSingle : t.mViewDouble;

    const compactCounter = window.innerWidth < 768;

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

      pageCounter.textContent = compactCounter ? `${p} / ${TOTAL_PAGES}` : `${t.pageLabel} ${p} / ${TOTAL_PAGES}`;
      pageSlider.value = String(p);

      setNavDisabled(p <= 1, p >= TOTAL_PAGES);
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
        pageCounter.textContent = compactCounter
          ? `${left}–${right} / ${TOTAL_PAGES}`
          : `${t.pageLabel} ${left}–${right} / ${TOTAL_PAGES}`;
      } else {
        spineOverlay.classList.add('is-hidden');
        const singleP = left || right;
        pageCounter.textContent = compactCounter
          ? `${singleP} / ${TOTAL_PAGES}`
          : `${t.pageLabel} ${singleP} / ${TOTAL_PAGES}`;
      }

      const shift = getCoverShiftForSpread(spreadIdx);
      bookWrapper.style.setProperty('--cover-shift', `${shift}px`);
      pageSlider.value = String(left || right);

      const maxSpread = TOTAL_PAGES / 2;
      setNavDisabled(spreadIdx <= 0, spreadIdx >= maxSpread);
    }

    const ch = getCurrentChapter(state.currentPage);
    chapterIndicator.textContent = ch[state.lang];
    if (mobileChapterPill) {
      mobileChapterPill.textContent = ch[state.lang];
      mobileChapterPill.style.visibility = state.immersive ? 'hidden' : 'visible';
    }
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
    direction: 'next',
    cornerY: 'bottom',
    pointerX: 0,
    pointerY: 0,
    rafId: null,
    staticLeft: null,
    staticRight: null,
    frontPage: null,
    backPage: null,
    underPage: null,
    fromShift: 0,
    toShift: 0,
    targetPageAfter: 1
  };

  function clampCornerToSpine(px, py, c0x, c0y, spineX, W, H) {
    let x = px;
    let y = py;

    const dx1 = x - spineX;
    const dy1 = y - c0y;
    const d1 = Math.hypot(dx1, dy1);
    if (d1 > W && d1 > 0.001) {
      x = spineX + (dx1 / d1) * W;
      y = c0y + (dy1 / d1) * W;
    }

    const oppY = H - c0y;
    const maxDiag = Math.hypot(W, H);
    const dx2 = x - spineX;
    const dy2 = y - oppY;
    const d2 = Math.hypot(dx2, dy2);
    if (d2 > maxDiag && d2 > 0.001) {
      x = spineX + (dx2 / d2) * maxDiag;
      y = oppY + (dy2 / d2) * maxDiag;
    }

    if (Math.hypot(x - c0x, y - c0y) < 1.2) {
      x = c0x + (spineX < c0x ? -1.2 : 1.2);
    }

    return { x, y };
  }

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
    spineOverlay.style.opacity = hidden ? '0' : '';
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

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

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

    if (flatPoly.length >= 3) {
      ctx.save();
      tracePoly(ctx, flatPoly);
      ctx.clip();
      drawPageOrPlaceholder(frontImg, 0, 0, W, H);
      ctx.restore();
    }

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

    if (isForward && flipAnim.staticLeft) {
      drawPageOrPlaceholder(staticLeftImg, 0, 0, W, H);
    } else if (!isForward && flipAnim.staticRight) {
      drawPageOrPlaceholder(staticRightImg, W, 0, W, H);
    }

    const sideOffsetX = isForward ? W : 0;
    if (flipAnim.underPage && peeledPoly.length >= 3) {
      ctx.save();
      tracePoly(ctx, peeledPoly);
      ctx.clip();
      drawPageOrPlaceholder(underImg, sideOffsetX, 0, W, H);

      const underShadowW = Math.min(dist * 0.5, W * 0.38);
      const ug = ctx.createLinearGradient(M.x, M.y, M.x + u.x * underShadowW, M.y + u.y * underShadowW);
      ug.addColorStop(0, 'rgba(0, 0, 0, 0.34)');
      ug.addColorStop(0.5, 'rgba(0, 0, 0, 0.1)');
      ug.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = ug;
      ctx.fillRect(sideOffsetX, 0, W, H);
      ctx.restore();
    }

    if (flatPoly.length >= 3) {
      ctx.save();
      tracePoly(ctx, flatPoly);
      ctx.clip();
      drawPageOrPlaceholder(frontImg, sideOffsetX, 0, W, H);
      ctx.restore();
    }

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

  function prepareFlipTransition(targetPage, cornerY = 'bottom') {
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
    const arcLift = flipAnim.cornerY === 'bottom' ? -H * 0.14 : H * 0.14;
    const t0 = performance.now();

    function step(now) {
      const raw = Math.min(1, (now - t0) / durationMs);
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
        animatePointerAlongArc({ x: W - 2, y: cy }, { x: -W, y: cy }, 480, true);
      } else {
        animatePointerAlongArc({ x: -W + 2, y: cy }, { x: W, y: cy }, 480, true);
      }
    } else {
      if (flipAnim.direction === 'next') {
        animatePointerAlongArc({ x: 2 * W - 2, y: cy }, { x: 0, y: cy }, 550, true);
      } else {
        animatePointerAlongArc({ x: 2, y: cy }, { x: 2 * W, y: cy }, 550, true);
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
  // UNIFIED DESKTOP & MOBILE TOUCH GESTURE ENGINE
  // - Full-page touch swipe left/right with real-time curl (next & prev!)
  // - 2-finger pinch-to-zoom (100%..400%) + focal midpoint pan
  // - Double-tap / double-click zoom into tapped map coordinates
  // - Desktop mouse corner peel preview & drag
  // =========================================================================
  function getBookCoords(clientX, clientY) {
    const rect = bookWrapper.getBoundingClientRect();
    const scale = state.zoom;
    return {
      x: (clientX - rect.left) / scale,
      y: (clientY - rect.top) / scale
    };
  }

  let dragSession = null;
  let pinchState = null;
  let lastTap = { time: 0, x: 0, y: 0 };

  // 2-Finger Pinch-to-Zoom on Touch Devices
  stageMain.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        if (dragSession || flipAnim.dragging || flipAnim.peeling) {
          dragSession = null;
          finishFlip(false);
        }
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
        const midX = (t0.clientX + t1.clientX) * 0.5;
        const midY = (t0.clientY + t1.clientY) * 0.5;
        pinchState = {
          startDist: Math.max(10, dist),
          startZoom: state.zoom,
          startPanX: state.panX,
          startPanY: state.panY,
          startMidX: midX,
          startMidY: midY
        };
        zoomViewport.classList.add('is-panning');
        gestureHint.classList.add('is-faded');
      }
    },
    { passive: false }
  );

  stageMain.addEventListener(
    'touchmove',
    (e) => {
      if (pinchState && e.touches.length === 2) {
        e.preventDefault();
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
        const midX = (t0.clientX + t1.clientX) * 0.5;
        const midY = (t0.clientY + t1.clientY) * 0.5;

        const nextZoom = Math.max(1, Math.min(4, pinchState.startZoom * (dist / pinchState.startDist)));
        state.zoom = nextZoom;
        state.panX = pinchState.startPanX + (midX - pinchState.startMidX);
        state.panY = pinchState.startPanY + (midY - pinchState.startMidY);
        applyZoomTransform();
      }
    },
    { passive: false }
  );

  const endPinch = (e) => {
    if (pinchState && (!e.touches || e.touches.length < 2)) {
      pinchState = null;
      zoomViewport.classList.remove('is-panning');
      applyZoomTransform();
    }
  };
  stageMain.addEventListener('touchend', endPinch);
  stageMain.addEventListener('touchcancel', endPinch);

  // Desktop Hover Corner Peel + Pointer Drag (Mouse & Single-Finger Touch)
  flipCanvas.addEventListener('pointermove', (e) => {
    if (pinchState || state.zoom > 1.01 || flipAnim.active) return;
    const pt = getBookCoords(e.clientX, e.clientY);
    const W = state.pageW;
    const H = state.pageH;
    const bookW = state.singleMode ? W : 2 * W;

    if (dragSession) {
      const dx = pt.x - dragSession.startX;
      const dy = pt.y - dragSession.startY;

      // Lazy commit direction on touch/drag once finger moves > 7px anywhere on page
      if (!dragSession.engaged) {
        if (Math.hypot(dx, dy) < 7) return;

        const cornerY = dragSession.startY < H * 0.42 ? 'top' : 'bottom';
        const wantNext = dx < 0;

        if (wantNext) {
          const canNext = state.singleMode
            ? state.currentPage < TOTAL_PAGES
            : pageToSpreadIndex(state.currentPage) < TOTAL_PAGES / 2;
          if (!canNext) {
            dragSession = null;
            return;
          }
          const target = state.singleMode
            ? state.currentPage + 1
            : (spreadToPages(pageToSpreadIndex(state.currentPage) + 1).left || TOTAL_PAGES);
          if (!prepareFlipTransition(target, cornerY)) {
            dragSession = null;
            return;
          }
        } else {
          const canPrev = state.singleMode
            ? state.currentPage > 1
            : pageToSpreadIndex(state.currentPage) > 0;
          if (!canPrev) {
            dragSession = null;
            return;
          }
          const target = state.singleMode
            ? state.currentPage - 1
            : (spreadToPages(pageToSpreadIndex(state.currentPage) - 1).left || 1);
          if (!prepareFlipTransition(target, cornerY)) {
            dragSession = null;
            return;
          }
        }

        dragSession.engaged = true;
        flipAnim.dragging = true;
        flipAnim.peeling = false;
        setDOMSlotsHidden(true);
        gestureHint.classList.add('is-faded');
      }

      dragSession.lastX = pt.x;
      dragSession.lastY = pt.y;
      dragSession.lastTime = performance.now();

      if (state.singleMode) {
        if (flipAnim.direction === 'next') {
          // Map swipe displacement dx (negative) smoothly from right edge W across to -W
          const mappedX = dragSession.isEdgeGrab ? pt.x : W + dx * 1.65;
          flipAnim.pointerX = Math.max(-W, Math.min(W - 4, mappedX));
          flipAnim.pointerY = pt.y;
        } else {
          // Pulling previous page back from -W toward +W as finger moves right (dx > 0)
          const mappedX = -W + dx * 1.75;
          flipAnim.pointerX = Math.max(-W + 4, Math.min(W - 4, mappedX));
          flipAnim.pointerY = pt.y;
        }
      } else {
        if (flipAnim.direction === 'next') {
          const mappedX = dragSession.isEdgeGrab ? pt.x : bookW + dx * 1.5;
          flipAnim.pointerX = Math.max(0, Math.min(bookW - 4, mappedX));
          flipAnim.pointerY = pt.y;
        } else {
          const mappedX = dragSession.isEdgeGrab ? pt.x : dx * 1.5;
          flipAnim.pointerX = Math.max(4, Math.min(bookW, mappedX));
          flipAnim.pointerY = pt.y;
        }
      }

      renderFlipFrame();
      return;
    }

    // Subtle corner hover peel preview on desktop mouse only
    if (e.pointerType !== 'mouse') return;
    const cornerZone = Math.min(74, W * 0.22);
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
        flipAnim.pointerX = bookW - 32;
        flipAnim.pointerY = nearTop ? 24 : H - 24;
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
        flipAnim.pointerX = 32;
        flipAnim.pointerY = nearTop ? 24 : H - 24;
        renderFlipFrame();
        return;
      }
    }

    if (flipAnim.peeling) {
      finishFlip(false);
    }
  });

  flipCanvas.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse' && flipAnim.peeling && !flipAnim.dragging && !flipAnim.active) {
      finishFlip(false);
    }
  });

  flipCanvas.addEventListener('pointerdown', (e) => {
    if (pinchState || state.zoom > 1.01 || flipAnim.active) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const pt = getBookCoords(e.clientX, e.clientY);
    const W = state.pageW;
    const H = state.pageH;
    const bookW = state.singleMode ? W : 2 * W;

    if (pt.y < -12 || pt.y > H + 12 || pt.x < -12 || pt.x > bookW + 12) return;

    const isEdgeGrab = pt.x >= bookW - W * 0.35 || (!state.singleMode && pt.x <= W * 0.35);

    // If desktop mouse was already showing corner peel, engage immediately on click/drag
    dragSession = {
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      clientX: e.clientX,
      clientY: e.clientY,
      startX: pt.x,
      startY: pt.y,
      lastX: pt.x,
      lastY: pt.y,
      isEdgeGrab,
      engaged: false,
      startTime: performance.now(),
      lastTime: performance.now()
    };

    try {
      flipCanvas.setPointerCapture(e.pointerId);
    } catch (_) {}
  });

  function zoomAtClientPoint(targetZoom, clientX, clientY) {
    if (flipAnim.peeling) finishFlip(false);
    if (targetZoom <= 1.01) {
      resetZoom();
      return;
    }
    const stageRect = stageMain.getBoundingClientRect();
    const centerX = stageRect.left + stageRect.width * 0.5;
    const centerY = stageRect.top + stageRect.height * 0.5;
    state.zoom = Math.min(4, targetZoom);
    state.panX = (centerX - clientX) * (state.zoom - 1) * 0.85;
    state.panY = (centerY - clientY) * (state.zoom - 1) * 0.85;
    applyZoomTransform();
  }

  function handlePointerRelease(e) {
    if (!dragSession || e.pointerId !== dragSession.pointerId) return;
    const session = dragSession;
    dragSession = null;

    if (pinchState) {
      if (flipAnim.dragging || flipAnim.peeling) finishFlip(false);
      return;
    }

    const pt = getBookCoords(e.clientX, e.clientY);
    const W = state.pageW;
    const H = state.pageH;
    const bookW = state.singleMode ? W : 2 * W;
    const dx = pt.x - session.startX;
    const dy = pt.y - session.startY;
    const totalDist = Math.hypot(dx, dy);
    const now = performance.now();
    const dt = Math.max(1, now - session.startTime);
    const vx = dx / dt;

    // 1. Tap without drag (< 10px)
    if (!session.engaged && totalDist < 10) {
      if (flipAnim.peeling) finishFlip(false);

      // Check touch double-tap to zoom right into tapped map location!
      if (session.pointerType === 'touch') {
        const tapGap = now - lastTap.time;
        const tapDist = Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y);
        if (tapGap < 300 && tapDist < 32) {
          lastTap = { time: 0, x: 0, y: 0 };
          zoomAtClientPoint(2.4, e.clientX, e.clientY);
          return;
        }
        lastTap = { time: now, x: e.clientX, y: e.clientY };
      }

      // Edge click / tap to turn page
      const tapZone = state.singleMode ? W * 0.26 : W * 0.34;
      const cornerY = pt.y < H * 0.42 ? 'top' : 'bottom';
      if (pt.x >= bookW - tapZone) {
        if (state.singleMode && state.currentPage < TOTAL_PAGES) {
          goToPageAnimated(state.currentPage + 1, cornerY);
        } else if (!state.singleMode && pageToSpreadIndex(state.currentPage) < TOTAL_PAGES / 2) {
          const nextP = spreadToPages(pageToSpreadIndex(state.currentPage) + 1);
          goToPageAnimated(nextP.left || nextP.right, cornerY);
        }
      } else if (pt.x <= tapZone) {
        if (state.singleMode && state.currentPage > 1) {
          goToPageAnimated(state.currentPage - 1, cornerY);
        } else if (!state.singleMode && pageToSpreadIndex(state.currentPage) > 0) {
          const prevP = spreadToPages(pageToSpreadIndex(state.currentPage) - 1);
          goToPageAnimated(prevP.left || prevP.right, cornerY);
        }
      }
      return;
    }

    if (!flipAnim.dragging) return;
    flipAnim.dragging = false;
    const cy = flipAnim.cornerY === 'top' ? 0 : H;

    if (state.singleMode) {
      if (flipAnim.direction === 'next') {
        const shouldCommit = dx < -W * 0.2 || flipAnim.pointerX < W * 0.55 || vx < -0.22;
        if (shouldCommit) playFlipSound();
        const destX = shouldCommit ? -W : W;
        animatePointerAlongArc({ x: flipAnim.pointerX, y: flipAnim.pointerY }, { x: destX, y: cy }, 320, shouldCommit);
      } else {
        const shouldCommit = dx > W * 0.2 || flipAnim.pointerX > -W * 0.45 || vx > 0.22;
        if (shouldCommit) playFlipSound();
        const destX = shouldCommit ? W : -W;
        animatePointerAlongArc({ x: flipAnim.pointerX, y: flipAnim.pointerY }, { x: destX, y: cy }, 320, shouldCommit);
      }
      return;
    }

    if (flipAnim.direction === 'next') {
      const shouldCommit = flipAnim.pointerX < bookW * 0.62 || dx < -W * 0.28 || vx < -0.26;
      if (shouldCommit) playFlipSound();
      const destX = shouldCommit ? 0 : bookW;
      animatePointerAlongArc({ x: flipAnim.pointerX, y: flipAnim.pointerY }, { x: destX, y: cy }, 360, shouldCommit);
    } else {
      const shouldCommit = flipAnim.pointerX > bookW * 0.38 || dx > W * 0.28 || vx > 0.26;
      if (shouldCommit) playFlipSound();
      const destX = shouldCommit ? bookW : 0;
      animatePointerAlongArc({ x: flipAnim.pointerX, y: flipAnim.pointerY }, { x: destX, y: cy }, 360, shouldCommit);
    }
  }

  flipCanvas.addEventListener('pointerup', handlePointerRelease);
  flipCanvas.addEventListener('pointercancel', () => {
    dragSession = null;
    if (flipAnim.dragging || flipAnim.peeling) {
      finishFlip(false);
    }
  });

  // =========================================================================
  // MAP ZOOM & PAN (100% .. 400%)
  // =========================================================================
  function applyZoomTransform() {
    if (state.zoom <= 1.01) {
      state.zoom = 1;
      state.panX = 0;
      state.panY = 0;
      zoomViewport.classList.remove('is-zoomed');
    } else {
      const maxPanX = state.pageW * (state.singleMode ? 0.62 : 1.15) * (state.zoom - 1);
      const maxPanY = state.pageH * 0.65 * (state.zoom - 1);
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
    state.zoom = Math.max(1, Math.min(4, newZoom));
    applyZoomTransform();
  }

  function resetZoom() {
    setZoom(1);
  }

  zoomInBtn.addEventListener('click', () => setZoom(state.zoom + 0.45));
  zoomOutBtn.addEventListener('click', () => setZoom(state.zoom - 0.45));
  zoomResetBtn.addEventListener('click', resetZoom);

  stageMain.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.24 : -0.24;
      setZoom(state.zoom + delta);
    },
    { passive: false }
  );

  stageMain.addEventListener('dblclick', (e) => {
    if (e.target.closest('button, a, .zoom-pill')) return;
    if (state.zoom > 1.05) {
      resetZoom();
    } else {
      zoomAtClientPoint(2.3, e.clientX, e.clientY);
    }
  });

  // 1-Finger / Mouse Pan + Double-Tap Reset when zoomed in
  let panDrag = null;
  let zoomedTap = { time: 0, x: 0, y: 0 };

  zoomViewport.addEventListener('pointerdown', (e) => {
    if (pinchState || state.zoom <= 1.01) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    panDrag = {
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      clientX: e.clientX,
      clientY: e.clientY,
      startX: e.clientX - state.panX,
      startY: e.clientY - state.panY,
      moved: false,
      time: performance.now()
    };
    zoomViewport.classList.add('is-panning');
    try {
      zoomViewport.setPointerCapture(e.pointerId);
    } catch (_) {}
  });

  zoomViewport.addEventListener('pointermove', (e) => {
    if (!panDrag || pinchState || e.pointerId !== panDrag.pointerId) return;
    if (Math.hypot(e.clientX - panDrag.clientX, e.clientY - panDrag.clientY) > 6) {
      panDrag.moved = true;
    }
    state.panX = e.clientX - panDrag.startX;
    state.panY = e.clientY - panDrag.startY;
    applyZoomTransform();
  });

  const endPan = (e) => {
    if (!panDrag) return;
    const wasTap = !panDrag.moved && panDrag.pointerType === 'touch';
    const now = performance.now();
    panDrag = null;
    zoomViewport.classList.remove('is-panning');

    if (wasTap && !pinchState) {
      if (now - zoomedTap.time < 300 && Math.hypot(e.clientX - zoomedTap.x, e.clientY - zoomedTap.y) < 34) {
        zoomedTap = { time: 0, x: 0, y: 0 };
        resetZoom();
      } else {
        zoomedTap = { time: now, x: e.clientX, y: e.clientY };
      }
    }
  };
  zoomViewport.addEventListener('pointerup', endPan);
  zoomViewport.addEventListener('pointercancel', endPan);

  // =========================================================================
  // LANGUAGE, IMMERSIVE FULL-PAGE MODE, TOC & SETTINGS SHEETS
  // =========================================================================
  function setImmersive(enabled) {
    state.immersive = Boolean(enabled);
    document.body.classList.toggle('is-immersive', state.immersive);
    if (immersiveBtn) immersiveBtn.setAttribute('aria-pressed', String(state.immersive));
    if (mImmersiveBtn) mImmersiveBtn.setAttribute('aria-pressed', String(state.immersive));
    if (exitImmersiveBtn) exitImmersiveBtn.hidden = !state.immersive;
    updateLayoutMetrics();
  }

  if (immersiveBtn) immersiveBtn.addEventListener('click', () => setImmersive(!state.immersive));
  if (exitImmersiveBtn) exitImmersiveBtn.addEventListener('click', () => setImmersive(false));
  if (mImmersiveBtn) {
    mImmersiveBtn.addEventListener('click', () => {
      settingsDialog.close();
      setImmersive(!state.immersive);
    });
  }

  function setLanguage(lang) {
    if (lang !== 'vi' && lang !== 'en') return;
    if (flipAnim.active || flipAnim.dragging) finishFlip(false);
    state.lang = lang;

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

    gestureHint.textContent = isCoarsePointer() ? t.gestureMobile : t.gestureDesktop;
    tocTitle.textContent = t.tocTitle;
    closeTocLabel.textContent = t.closeLabel;
    tabChaptersBtn.textContent = t.tabChapters;
    tabThumbsBtn.textContent = t.tabThumbs;

    if (settingsTitle) settingsTitle.textContent = t.settingsTitle;
    if (mImmersiveLabel) mImmersiveLabel.textContent = t.mImmersive;
    if (exitImmersiveLabel) exitImmersiveLabel.textContent = t.exitImmersive;
    if (mSoundLabel) mSoundLabel.textContent = t.mSound;
    if (mAutoPlayLabel) mAutoPlayLabel.textContent = t.mAutoPlay;
    if (mThemeLabel) mThemeLabel.textContent = t.mTheme;
    if (mFullscreenLabel) mFullscreenLabel.textContent = t.mFullscreen;

    langViBtn.setAttribute('aria-pressed', String(lang === 'vi'));
    langEnBtn.setAttribute('aria-pressed', String(lang === 'en'));

    buildTocContents();
    syncStaticDOM();
  }

  function buildTocContents() {
    const t = UI_TEXT[state.lang];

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

  function switchTocTab(mode) {
    const isChapters = mode === 'chapters';
    tabChaptersBtn.setAttribute('aria-selected', String(isChapters));
    tabThumbsBtn.setAttribute('aria-selected', String(!isChapters));
    chapterList.hidden = !isChapters;
    thumbsGrid.hidden = isChapters;
  }

  openTocBtn.addEventListener('click', () => {
    switchTocTab('chapters');
    tocDialog.showModal();
  });

  // Tapping the page counter badge ("12 / 48") jumps directly to the 48-page visual thumbnail grid
  pageCounter.addEventListener('click', () => {
    switchTocTab('thumbs');
    tocDialog.showModal();
    const currentThumb = thumbsGrid.querySelector('.thumb-card.is-current');
    if (currentThumb) {
      currentThumb.scrollIntoView({ block: 'center' });
    }
  });

  if (openSettingsBtn && settingsDialog) {
    openSettingsBtn.addEventListener('click', () => {
      settingsDialog.showModal();
    });
  }

  // Mandatory light-dismiss fallback for browsers without native HTMLDialogElement.closedBy support (e.g. iOS Safari)
  function attachDialogLightDismissFallback(dlg) {
    if (!dlg || 'closedBy' in HTMLDialogElement.prototype) return;
    dlg.addEventListener('click', (event) => {
      if (event.target !== dlg) return;
      const rect = dlg.getBoundingClientRect();
      const isDialogContent =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (isDialogContent) return;
      dlg.close();
    });
  }
  attachDialogLightDismissFallback(tocDialog);
  attachDialogLightDismissFallback(settingsDialog);

  tabChaptersBtn.addEventListener('click', () => switchTocTab('chapters'));
  tabThumbsBtn.addEventListener('click', () => switchTocTab('thumbs'));

  // Shared Toggle Handlers (synced across Desktop Toolbar & Mobile Settings Sheet)
  langViBtn.addEventListener('click', () => setLanguage('vi'));
  langEnBtn.addEventListener('click', () => setLanguage('en'));

  function toggleViewMode() {
    state.manualModeOverride = state.singleMode ? 'double' : 'single';
    resetZoom();
    updateLayoutMetrics();
  }
  viewModeBtn.addEventListener('click', toggleViewMode);
  if (mViewModeBtn) {
    mViewModeBtn.addEventListener('click', () => {
      toggleViewMode();
      settingsDialog.close();
    });
  }

  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    soundToggleBtn.setAttribute('aria-pressed', String(state.soundEnabled));
    if (mSoundBtn) mSoundBtn.setAttribute('aria-pressed', String(state.soundEnabled));
  }
  soundToggleBtn.addEventListener('click', toggleSound);
  if (mSoundBtn) mSoundBtn.addEventListener('click', toggleSound);

  function toggleAutoPlay() {
    if (state.autoPlayTimer) {
      clearInterval(state.autoPlayTimer);
      state.autoPlayTimer = null;
      autoPlayBtn.setAttribute('aria-pressed', 'false');
      if (mAutoPlayBtn) mAutoPlayBtn.setAttribute('aria-pressed', 'false');
    } else {
      autoPlayBtn.setAttribute('aria-pressed', 'true');
      if (mAutoPlayBtn) mAutoPlayBtn.setAttribute('aria-pressed', 'true');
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
  }
  autoPlayBtn.addEventListener('click', toggleAutoPlay);
  if (mAutoPlayBtn) {
    mAutoPlayBtn.addEventListener('click', () => {
      toggleAutoPlay();
      settingsDialog.close();
    });
  }

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = state.theme;
    const isLight = state.theme === 'light';
    themeToggleBtn.setAttribute('aria-pressed', String(isLight));
    if (mThemeBtn) mThemeBtn.setAttribute('aria-pressed', String(isLight));
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isLight ? '#e2e8f0' : '#0b1120');
  }
  themeToggleBtn.addEventListener('click', toggleTheme);
  if (mThemeBtn) mThemeBtn.addEventListener('click', toggleTheme);

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }
  fullscreenBtn.addEventListener('click', toggleFullscreen);
  if (mFullscreenBtn) {
    mFullscreenBtn.addEventListener('click', () => {
      settingsDialog.close();
      toggleFullscreen();
    });
  }

  document.addEventListener('fullscreenchange', () => {
    const isFs = Boolean(document.fullscreenElement);
    fullscreenBtn.setAttribute('aria-pressed', String(isFs));
    if (mFullscreenBtn) mFullscreenBtn.setAttribute('aria-pressed', String(isFs));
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
    if (tocDialog.open || (settingsDialog && settingsDialog.open)) return;
    if (e.key === 'Escape' && state.immersive) {
      setImmersive(false);
      return;
    }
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

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => {
      if (!flipAnim.active && !flipAnim.dragging && state.zoom <= 1.01) {
        updateLayoutMetrics();
      }
    });
  }

  // Graceful offline guard when running from USB without Internet
  let toastTimer = null;
  function showOfflineToast(msg) {
    let toast = document.getElementById('offlineToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'offlineToast';
      toast.className = 'offline-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3600);
  }

  document.querySelectorAll('#downloadPdfLink, .toc-pdf-link').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (navigator.onLine === false) {
        e.preventDefault();
        showOfflineToast(UI_TEXT[state.lang].offlinePdfNotice);
      }
    });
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
