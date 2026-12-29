(() => {
  const base = './assets/works/';
  const seriesData = {
    bw: {
      title: 'BLACK & WHITE / 黑白摄影',
      images: Array.from({ length: 8 }, (_, index) => `${base}photography/black-white/${String(index + 1).padStart(2, '0')}.jpg`),
    },
    flowers: {
      title: 'FLOWERS / 花卉摄影',
      images: Array.from({ length: 5 }, (_, index) => `${base}photography/flowers/${String(index + 1).padStart(2, '0')}.jpg`),
    },
    color: {
      title: 'COLOR STUDY / 色彩摄影',
      images: Array.from({ length: 9 }, (_, index) => `${base}photography/color-study/${String(index + 1).padStart(2, '0')}.jpg`),
    },
    encounter: {
      title: 'ENCOUNTER / 遇见',
      images: Array.from({ length: 8 }, (_, index) => `${base}photography/encounter/${String(index + 1).padStart(2, '0')}.jpg`),
    },
    shenyang: {
      title: 'SHENYANG EDITORIAL / 沈阳城市杂志设计',
      images: Array.from({ length: 7 }, (_, index) => `${base}graphic/shenyang-editorial/${String(index + 1).padStart(2, '0')}.png`),
    },
    shougang: {
      title: 'SHOU GANG POSTERS / 北京首钢主题手绘海报',
      images: Array.from({ length: 5 }, (_, index) => `${base}graphic/shougang-posters/${String(index + 1).padStart(2, '0')}.jpg`),
    },
  };

  // Horizontal rails: buttons, wheel conversion and pointer drag.
  document.querySelectorAll('.rail-shell').forEach((shell) => {
    const rail = shell.querySelector('.photo-rail');
    const previous = shell.querySelector('[data-rail-prev]');
    const next = shell.querySelector('[data-rail-next]');
    if (!rail) return;

    const step = () => Math.max(280, rail.clientWidth * 0.68);
    previous?.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' }));
    next?.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' }));

    rail.addEventListener('wheel', (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX) || rail.scrollWidth <= rail.clientWidth + 2) return;
      event.preventDefault();
      rail.scrollBy({ left: event.deltaY, behavior: 'auto' });
    }, { passive: false });

    let drag = null;
    let suppressClick = false;
    rail.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      drag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startScroll: rail.scrollLeft,
        moved: false,
        captured: false,
      };
    });
    rail.addEventListener('pointermove', (event) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const delta = event.clientX - drag.startX;
      if (Math.abs(delta) > 6) {
        drag.moved = true;
        rail.classList.add('is-dragging');
        if (!drag.captured) {
          rail.setPointerCapture(event.pointerId);
          drag.captured = true;
        }
      }
      if (drag.moved) rail.scrollLeft = drag.startScroll - delta;
    });
    const finishDrag = (event) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      suppressClick = drag.moved;
      rail.classList.remove('is-dragging');
      drag = null;
      window.setTimeout(() => {
        suppressClick = false;
      }, 80);
    };
    rail.addEventListener('pointerup', finishDrag);
    rail.addEventListener('pointercancel', finishDrag);
    rail.addEventListener('click', (event) => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopPropagation();
    }, true);
  });

  // Immersive image viewer.
  const viewer = document.querySelector('[data-gallery-viewer]');
  const viewerImage = viewer?.querySelector('[data-viewer-image]');
  const viewerSeries = viewer?.querySelector('[data-viewer-series]');
  const viewerCounter = viewer?.querySelector('[data-viewer-counter]');
  const viewerTitle = viewer?.querySelector('[data-viewer-title]');
  const prevButton = viewer?.querySelector('[data-viewer-prev]');
  const nextButton = viewer?.querySelector('[data-viewer-next]');
  const closeButton = viewer?.querySelector('[data-viewer-close]');
  let activeSeries = null;
  let activeIndex = 0;
  let previousFocus = null;

  const preloadNeighbour = (offset) => {
    if (!activeSeries) return;
    const images = seriesData[activeSeries].images;
    const index = (activeIndex + offset + images.length) % images.length;
    const image = new Image();
    image.src = images[index];
  };

  const renderViewer = () => {
    if (!activeSeries) return;
    const series = seriesData[activeSeries];
    const total = series.images.length;
    viewerImage.src = series.images[activeIndex];
    viewerImage.alt = `${series.title} — ${String(activeIndex + 1).padStart(2, '0')}`;
    viewerTitle.textContent = series.title;
    viewerCounter.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    preloadNeighbour(-1);
    preloadNeighbour(1);
  };

  const openViewer = (series, index) => {
    if (!viewer || !seriesData[series]) return;
    activeSeries = series;
    activeIndex = Number(index);
    previousFocus = document.activeElement;
    renderViewer();
    viewer.classList.add('is-open');
    viewer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeButton.focus();
  };

  const closeViewer = () => {
    if (!viewer?.classList.contains('is-open')) return;
    viewer.classList.remove('is-open');
    viewer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    previousFocus?.focus?.();
  };

  const moveViewer = (direction) => {
    if (!activeSeries) return;
    const total = seriesData[activeSeries].images.length;
    activeIndex = (activeIndex + direction + total) % total;
    renderViewer();
  };

  document.querySelectorAll('[data-viewer-series]').forEach((image) => {
    image.addEventListener('click', () => {
      openViewer(image.dataset.viewerSeries, image.dataset.viewerIndex);
    });
  });
  prevButton?.addEventListener('click', () => moveViewer(-1));
  nextButton?.addEventListener('click', () => moveViewer(1));
  closeButton?.addEventListener('click', closeViewer);
  viewer?.addEventListener('click', (event) => {
    if (event.target === viewer || event.target.classList.contains('viewer-stage')) closeViewer();
  });
  document.addEventListener('keydown', (event) => {
    if (!viewer?.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeViewer();
    else if (event.key === 'ArrowLeft') moveViewer(-1);
    else if (event.key === 'ArrowRight') moveViewer(1);
  });

  // Click-switch photography galleries. No wheel handler is attached here, so
  // the page remains freely scrollable while viewing any series.
  const galleryCaptions = {
    bw: ['斜向光影中的石阶', '建筑立面与窗', '墙面肌理与光影', '花朵与明暗', '落叶与强光', '楼梯与栏杆', '植物影子', '窗光与栏杆'],
    flowers: ['绿叶间的粉白花朵', '蓝天与细碎白花', '树干边的粉白花朵', '仰望蓝天下的花枝', '树干旁的新叶与枝条'],
    color: ['蓝天下的红色遮阳伞', '黄色门面', '青绿色建筑与蓝天', '蓝绿色水面与竹叶', '黄绿色椅子与影子', '黄色建筑与阳台', '红色苹果与粉红色桌椅', '红色建筑与蓝天', '橙色座椅与绿色墙面'],
    encounter: ['REALITY / REFLECTION', 'MIRROR / SELF', 'ENCOUNTER', 'FRAGMENTS', 'REFLECTION', 'TRACE', 'ANOTHER SELF', 'MEETING'],
  };

  document.querySelectorAll('[data-click-gallery]').forEach((section) => {
    const key = section.dataset.clickGallery;
    const data = seriesData[key];
    if (!data) return;
    const mainImage = section.querySelector('[data-gallery-main]');
    const stage = section.querySelector('.click-gallery-stage');
    const caption = section.querySelector('[data-gallery-caption]');
    const current = section.querySelector('[data-gallery-current]');
    const total = section.querySelector('[data-gallery-total]');
    const numberButtons = [...section.querySelectorAll('[data-gallery-index]')];
    const previous = section.querySelector('[data-gallery-prev]');
    const next = section.querySelector('[data-gallery-next]');
    let index = 0;
    let switching = false;
    total.textContent = String(data.images.length).padStart(2, '0');

    // Preload all images in this small series so button presses respond quickly.
    data.images.forEach((src) => {
      const image = new Image();
      image.src = src;
    });

    const renderGallery = (nextIndex, direction = 1, animate = true) => {
      const normalized = (nextIndex + data.images.length) % data.images.length;
      if (normalized === index && animate) return;
      const update = () => {
        index = normalized;
        mainImage.src = data.images[index];
        mainImage.alt = `${data.title}第${index + 1}张`;
        caption.textContent = galleryCaptions[key][index];
        current.textContent = String(index + 1).padStart(2, '0');
        numberButtons.forEach((button, buttonIndex) => {
          button.classList.toggle('is-active', buttonIndex === index);
        });
      };
      if (!animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        update();
        return;
      }
      switching = true;
      stage.classList.remove('is-entering-next', 'is-entering-prev');
      stage.classList.add(direction >= 0 ? 'is-leaving-next' : 'is-leaving-prev');
      window.setTimeout(() => {
        update();
        stage.classList.remove('is-leaving-next', 'is-leaving-prev');
        stage.classList.add(direction >= 0 ? 'is-entering-next' : 'is-entering-prev');
        window.setTimeout(() => {
          stage.classList.remove('is-entering-next', 'is-entering-prev');
          switching = false;
        }, 370);
      }, 165);
    };

    previous.addEventListener('click', () => {
      if (!switching) renderGallery(index - 1, -1);
    });
    next.addEventListener('click', () => {
      if (!switching) renderGallery(index + 1, 1);
    });
    numberButtons.forEach((button) => {
      button.addEventListener('click', () => {
        if (switching) return;
        const target = Number(button.dataset.galleryIndex);
        renderGallery(target, target >= index ? 1 : -1);
      });
    });
    mainImage.addEventListener('click', () => openViewer(key, index));
    section.querySelectorAll('[data-gallery-zoom]').forEach((button) => {
      if (button === mainImage) return;
      button.addEventListener('click', () => openViewer(key, index));
    });
  });

  // Shenyang Editorial: a physical single-page magazine with 3D leaf turns.
  const magazineReader = document.querySelector('[data-magazine-reader]');
  const magazineImages = seriesData.shenyang.images;
  const magazineBook = magazineReader?.querySelector('[data-magazine-book]');
  const magazineUnder = magazineReader?.querySelector('[data-magazine-under]');
  const magazineLeaf = magazineReader?.querySelector('[data-magazine-leaf]');
  const magazineLeafFront = magazineReader?.querySelector('[data-magazine-leaf-front]');
  const magazineLeafBack = magazineReader?.querySelector('[data-magazine-leaf-back]');
  const magazineCurrent = magazineReader?.querySelector('[data-magazine-current]');
  const magazineTotal = magazineReader?.querySelector('[data-magazine-total]');
  const magazineThumbs = magazineReader?.querySelector('[data-magazine-thumbs]');
  const magazineClose = magazineReader?.querySelector('[data-close-magazine]');
  const magazinePrevButtons = [...(magazineReader?.querySelectorAll('[data-magazine-prev]') || [])];
  const magazineNextButtons = [...(magazineReader?.querySelectorAll('[data-magazine-next]') || [])];
  let magazineIndex = 0;
  let magazineTurning = false;
  let magazinePreviousFocus = null;
  let magazineFrame = 0;
  let magazineDrag = null;
  const reduceGalleryMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const setMagazineBase = (target) => {
    magazineIndex = (target + magazineImages.length) % magazineImages.length;
    if (!magazineReader) return;
    magazineUnder.src = magazineImages[magazineIndex];
    magazineUnder.alt = `沈阳城市杂志设计第${magazineIndex + 1}页`;
    magazineCurrent.textContent = String(magazineIndex + 1).padStart(2, '0');
    magazineReader.querySelectorAll('[data-magazine-index]').forEach((button) => {
      button.classList.toggle('is-active', Number(button.dataset.magazineIndex) === magazineIndex);
    });
  };

  if (magazineThumbs) {
    magazineTotal.textContent = String(magazineImages.length).padStart(2, '0');
    magazineImages.forEach((src, imageIndex) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'magazine-thumb';
      button.dataset.magazineIndex = String(imageIndex);
      button.setAttribute('aria-label', `翻到杂志第${imageIndex + 1}页`);
      button.innerHTML = `<img src="${src}" alt="" loading="lazy" /><span>${String(imageIndex + 1).padStart(2, '0')}</span>`;
      button.addEventListener('click', () => turnMagazine(imageIndex));
      magazineThumbs.appendChild(button);
    });
  }

  const setLeafTransform = (direction, progress) => {
    const p = Math.max(0, Math.min(1, progress));
    const angle = direction === 'next' ? -180 * p : -180 * (1 - p);
    const bend = Math.sin(Math.PI * p) * -2.1;
    const lift = Math.sin(Math.PI * p) * 16;
    magazineLeaf.style.transform = `translateZ(${lift}px) rotateY(${angle}deg) skewY(${bend}deg)`;
    magazineLeaf.style.setProperty('--flip-shade', String(Math.sin(Math.PI * p) * 0.75));
  };

  const hideMagazineLeaf = () => {
    magazineLeaf?.classList.remove('is-visible');
    if (magazineLeaf) {
      magazineLeaf.style.transform = '';
      magazineLeaf.style.setProperty('--flip-shade', '0');
    }
  };

  const prepareMagazineFlip = (target, direction) => {
    const normalized = (target + magazineImages.length) % magazineImages.length;
    if (direction === 'next') {
      magazineUnder.src = magazineImages[normalized];
      magazineLeafFront.src = magazineImages[magazineIndex];
      magazineLeafBack.src = magazineImages[normalized];
    } else {
      magazineUnder.src = magazineImages[normalized];
      magazineLeafFront.src = magazineImages[normalized];
      magazineLeafBack.src = magazineImages[magazineIndex];
    }
    magazineLeaf.classList.add('is-visible');
    setLeafTransform(direction, direction === 'next' ? 0 : 0);
    return normalized;
  };

  const completeMagazineDrag = (drag) => {
    const startTime = performance.now();
    const duration = Math.max(180, (1 - drag.progress) * 550);
    const animate = (time) => {
      const t = Math.min(1, (time - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const p = drag.progress + (1 - drag.progress) * eased;
      setLeafTransform(drag.direction, p);
      if (t < 1) {
        magazineFrame = requestAnimationFrame(animate);
        return;
      }
      setMagazineBase(drag.target);
      hideMagazineLeaf();
      magazineTurning = false;
    };
    magazineFrame = requestAnimationFrame(animate);
  };

  const cancelMagazineDrag = (drag) => {
    const startTime = performance.now();
    const duration = Math.max(130, drag.progress * 360);
    const animate = (time) => {
      const t = Math.min(1, (time - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const p = drag.progress * (1 - eased);
      setLeafTransform(drag.direction, p);
      if (t < 1) {
        magazineFrame = requestAnimationFrame(animate);
        return;
      }
      hideMagazineLeaf();
      setMagazineBase(magazineIndex);
      magazineTurning = false;
    };
    magazineFrame = requestAnimationFrame(animate);
  };

  function turnMagazine(target) {
    if (magazineTurning || !magazineReader?.classList.contains('is-open')) return;
    const normalized = (target + magazineImages.length) % magazineImages.length;
    if (normalized === magazineIndex) return;
    let delta = normalized - magazineIndex;
    if (delta > magazineImages.length / 2) delta -= magazineImages.length;
    if (delta < -magazineImages.length / 2) delta += magazineImages.length;
    const direction = delta >= 0 ? 'next' : 'prev';
    if (reduceGalleryMotion) {
      hideMagazineLeaf();
      setMagazineBase(normalized);
      return;
    }
    magazineTurning = true;
    const preparedTarget = prepareMagazineFlip(normalized, direction);
    const drag = { target: preparedTarget, direction, progress: 0 };
    completeMagazineDrag(drag);
  }

  if (magazineBook) {
    magazineBook.addEventListener('pointerdown', (event) => {
      if (magazineTurning || (event.pointerType === 'mouse' && event.button !== 0)) return;
      const rect = magazineBook.getBoundingClientRect();
      const localX = event.clientX - rect.left;
      const edge = rect.width * 0.3;
      let direction = null;
      if (localX >= rect.width - edge) direction = 'next';
      else if (localX <= edge) direction = 'prev';
      if (!direction) {
        magazineDrag = {
          pointerId: event.pointerId,
          clickOnly: true,
          startX: event.clientX,
          startY: event.clientY,
          moved: false,
        };
        return;
      }
      const target = (magazineIndex + (direction === 'next' ? 1 : -1) + magazineImages.length) % magazineImages.length;
      if (reduceGalleryMotion) {
        hideMagazineLeaf();
        setMagazineBase(target);
        return;
      }
      magazineTurning = true;
      const preparedTarget = prepareMagazineFlip(target, direction);
      magazineDrag = {
        pointerId: event.pointerId,
        clickOnly: false,
        direction,
        target: preparedTarget,
        startX: event.clientX,
        startY: event.clientY,
        width: rect.width,
        progress: 0,
        moved: false,
      };
      setLeafTransform(direction, 0);
      magazineBook.setPointerCapture(event.pointerId);
    });

    magazineBook.addEventListener('pointermove', (event) => {
      if (!magazineDrag || magazineDrag.pointerId !== event.pointerId || magazineDrag.clickOnly) return;
      const deltaX = event.clientX - magazineDrag.startX;
      const deltaY = event.clientY - magazineDrag.startY;
      if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) magazineDrag.moved = true;
      const travel = magazineDrag.direction === 'next' ? -deltaX : deltaX;
      magazineDrag.progress = Math.max(0, Math.min(1, travel / (magazineDrag.width * 0.82)));
      setLeafTransform(magazineDrag.direction, magazineDrag.progress);
    });

    const finishMagazinePointer = (event, cancelled = false) => {
      if (!magazineDrag || magazineDrag.pointerId !== event.pointerId) return;
      const drag = magazineDrag;
      magazineDrag = null;
      if (magazineBook.hasPointerCapture?.(event.pointerId)) magazineBook.releasePointerCapture(event.pointerId);
      if (drag.clickOnly) {
        if (cancelled || Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 8) return;
        const rect = magazineBook.getBoundingClientRect();
        const direction = event.clientX - rect.left < rect.width * 0.5 ? 'prev' : 'next';
        turnMagazine(magazineIndex + (direction === 'next' ? 1 : -1));
        return;
      }
      if (!cancelled && drag.progress >= 0.28) completeMagazineDrag(drag);
      else cancelMagazineDrag(drag);
    };
    magazineBook.addEventListener('pointerup', (event) => finishMagazinePointer(event));
    magazineBook.addEventListener('pointercancel', (event) => finishMagazinePointer(event, true));
  }

  const openMagazine = () => {
    if (!magazineReader) return;
    magazinePreviousFocus = document.activeElement;
    hideMagazineLeaf();
    setMagazineBase(0);
    magazineReader.classList.add('is-open');
    magazineReader.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    magazineBook.focus();
  };

  const closeMagazine = () => {
    if (!magazineReader?.classList.contains('is-open')) return;
    cancelAnimationFrame(magazineFrame);
    magazineDrag = null;
    magazineTurning = false;
    hideMagazineLeaf();
    magazineReader.classList.remove('is-open');
    magazineReader.setAttribute('aria-hidden', 'true');
    if (!viewer?.classList.contains('is-open')) document.body.style.overflow = '';
    magazinePreviousFocus?.focus?.();
  };

  document.querySelectorAll('[data-open-magazine]').forEach((control) => {
    control.addEventListener('click', openMagazine);
  });
  magazinePrevButtons.forEach((button) => button.addEventListener('click', () => {
    if (!magazineTurning) turnMagazine(magazineIndex - 1);
  }));
  magazineNextButtons.forEach((button) => button.addEventListener('click', () => {
    if (!magazineTurning) turnMagazine(magazineIndex + 1);
  }));
  magazineClose?.addEventListener('click', closeMagazine);
  document.addEventListener('keydown', (event) => {
    if (!magazineReader?.classList.contains('is-open') || viewer?.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeMagazine();
    else if (event.key === 'ArrowLeft' && !magazineTurning) turnMagazine(magazineIndex - 1);
    else if (event.key === 'ArrowRight' && !magazineTurning) turnMagazine(magazineIndex + 1);
  });

  // ENCOUNTER: one physical mirror object turns around its vertical centre.
  // The photo, glass reflection and thin side faces share one preserve-3d
  // container. Vertical wheel/touch scrolling is never intercepted.
  const mirrorGallery = document.querySelector('[data-mirror-gallery]');
  if (mirrorGallery) {
    const mirrorViewport = mirrorGallery.querySelector('[data-mirror-viewport]');
    const mirrorObject = mirrorGallery.querySelector('[data-mirror-object]');
    const frontMirrorImage = mirrorGallery.querySelector('[data-mirror-image="front"]');
    const backMirrorImage = mirrorGallery.querySelector('[data-mirror-image="back"]');
    const mirrorPrev = mirrorGallery.querySelector('[data-mirror-prev]');
    const mirrorNext = mirrorGallery.querySelector('[data-mirror-next]');
    const mirrorCurrent = mirrorGallery.querySelector('[data-mirror-current]');
    const mirrorTotal = mirrorGallery.querySelector('[data-mirror-total]');
    const mirrorLabel = mirrorGallery.querySelector('[data-mirror-label]');
    const mirrorCopy = mirrorGallery.querySelector('[data-mirror-copy]');
    const mirrorNumberButtons = [...mirrorGallery.querySelectorAll('[data-mirror-index]')];
    const mirrorSlides = [...mirrorGallery.querySelectorAll('[data-mirror-slide]')].map((slide) => {
      const image = slide.querySelector('img');
      return {
        src: image.getAttribute('src'),
        alt: image.alt,
        label: slide.querySelector('figcaption span')?.textContent.trim() || '',
        copy: slide.querySelector('figcaption p')?.textContent.trim() || '',
      };
    });
    const mirrorCount = mirrorSlides.length;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const arrowButtons = [mirrorPrev, mirrorNext].filter(Boolean);
    let mirrorIndex = 0;
    let mirrorTurning = false;
    let mirrorDrag = null;
    let mirrorFrame = 0;
    let blockMirrorClick = false;

    const wrapMirrorIndex = (index) => (index + mirrorCount) % mirrorCount;

    const assignMirrorFace = (image, index) => {
      const slide = mirrorSlides[wrapMirrorIndex(index)];
      if (!image || !slide) return;
      if (image.getAttribute('src') !== slide.src) image.src = slide.src;
      image.alt = slide.alt;
    };

    const setMirrorPose = (angle, energy, reflection, lift, shift) => {
      mirrorObject.style.setProperty('--turn-angle', `${angle.toFixed(2)}deg`);
      mirrorObject.style.setProperty('--turn-energy', energy.toFixed(3));
      mirrorObject.style.setProperty('--reflection-shift', `${reflection.toFixed(2)}%`);
      mirrorObject.style.setProperty('--mirror-lift', `${lift.toFixed(2)}px`);
      mirrorObject.style.setProperty('--mirror-shift', `${shift.toFixed(2)}px`);
    };

    const updateMirrorReadout = () => {
      const slide = mirrorSlides[mirrorIndex];
      const nextIndex = wrapMirrorIndex(mirrorIndex + 1);
      if (mirrorCurrent) mirrorCurrent.textContent = String(mirrorIndex + 1).padStart(2, '0');
      if (mirrorTotal) mirrorTotal.textContent = String(mirrorCount).padStart(2, '0');
      if (mirrorLabel) mirrorLabel.textContent = slide.label;
      if (mirrorCopy) mirrorCopy.textContent = slide.copy;
      mirrorViewport.dataset.viewerIndex = String(mirrorIndex);
      mirrorViewport.setAttribute(
        'aria-label',
        `《遇见》镜面照片，第 ${mirrorIndex + 1} 张，共 ${mirrorCount} 张：${slide.label.replace(/^\d+\s*\/\s*/, '')}；点击左右按钮、按左右方向键或横向滑动切换`
      );
      mirrorNumberButtons.forEach((button, index) => {
        const active = index === mirrorIndex;
        button.classList.toggle('is-active', active);
        if (active) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
      });
      assignMirrorFace(frontMirrorImage, mirrorIndex);
      assignMirrorFace(backMirrorImage, nextIndex);
    };

    const resetMirrorForCurrent = () => {
      assignMirrorFace(frontMirrorImage, mirrorIndex);
      assignMirrorFace(backMirrorImage, mirrorIndex + 1);
      setMirrorPose(0, 0, 0, 0, 0);
      updateMirrorReadout();
    };

    const setMirrorBusy = (busy) => {
      mirrorTurning = busy;
      mirrorGallery.classList.toggle('is-turning', busy);
      mirrorViewport.setAttribute('aria-busy', String(busy));
      arrowButtons.forEach((button) => {
        button.disabled = busy;
      });
    };

    const easeMirrorTurn = (progress) => (
      progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2
    );

    const finishMirrorTurn = (targetIndex) => {
      mirrorIndex = wrapMirrorIndex(targetIndex);
      resetMirrorForCurrent();
      setMirrorBusy(false);
    };

    const turnMirror = (targetIndex, direction, startAngle = 0) => {
      if (!mirrorCount || mirrorTurning) return;
      const target = wrapMirrorIndex(targetIndex);
      if (target === mirrorIndex) return;

      if (reducedMotion.matches) {
        finishMirrorTurn(target);
        return;
      }

      setMirrorBusy(true);
      assignMirrorFace(frontMirrorImage, mirrorIndex);
      assignMirrorFace(backMirrorImage, target);

      const start = Math.max(-38, Math.min(38, startAngle));
      const targetAngle = direction * 180;
      const travel = Math.max(12, Math.abs(targetAngle - start));
      const duration = Math.max(430, Math.min(1120, (travel / 180) * 1080));
      const startEnergy = Math.min(0.4, (Math.abs(start) / 38) * 0.4);
      const startReflection = (start / 38) * 22;
      const begin = performance.now();

      const frame = (now) => {
        const progress = Math.min(1, Math.max(0, (now - begin) / duration));
        const eased = easeMirrorTurn(progress);
        const angle = start + (targetAngle - start) * eased;
        const energy = Math.min(1, Math.sin(Math.PI * progress) + startEnergy * (1 - progress));
        const reflection = startReflection + (direction * 34 - startReflection) * eased;
        const lift = -energy * 25;
        const shift = -direction * energy * 37.5;
        setMirrorPose(angle, energy, reflection, lift, shift);

        if (progress < 1) {
          mirrorFrame = requestAnimationFrame(frame);
        } else {
          cancelAnimationFrame(mirrorFrame);
          finishMirrorTurn(target);
        }
      };

      mirrorFrame = requestAnimationFrame(frame);
    };

    const returnMirrorFromDrag = (startAngle) => {
      if (reducedMotion.matches) {
        resetMirrorForCurrent();
        setMirrorBusy(false);
        return;
      }

      setMirrorBusy(true);
      const energyStart = Math.min(0.4, (Math.abs(startAngle) / 38) * 0.4);
      const reflectionStart = (startAngle / 38) * 22;
      const direction = startAngle < 0 ? -1 : 1;
      const begin = performance.now();
      const duration = 310;

      const frame = (now) => {
        const progress = Math.min(1, Math.max(0, (now - begin) / duration));
        const eased = 1 - Math.pow(1 - progress, 3);
        const remaining = 1 - eased;
        setMirrorPose(
          startAngle * remaining,
          energyStart * remaining,
          reflectionStart * remaining,
          -energyStart * remaining * 25,
          -direction * energyStart * remaining * 37.5
        );

        if (progress < 1) {
          mirrorFrame = requestAnimationFrame(frame);
        } else {
          cancelAnimationFrame(mirrorFrame);
          resetMirrorForCurrent();
          setMirrorBusy(false);
        }
      };

      mirrorFrame = requestAnimationFrame(frame);
    };

    const applyMirrorDragPose = (angle) => {
      const energy = Math.min(0.4, (Math.abs(angle) / 38) * 0.4);
      const direction = angle < 0 ? -1 : 1;
      const reflection = (angle / 38) * 22;
      setMirrorPose(angle, energy, reflection, -energy * 25, -direction * energy * 37.5);
    };

    const finishMirrorPointer = (event, cancelled = false) => {
      if (!mirrorDrag || event.pointerId !== mirrorDrag.id) return;
      const drag = mirrorDrag;
      mirrorDrag = null;
      if (!drag.locked || cancelled || drag.vertical) return;

      const width = Math.max(1, mirrorViewport.getBoundingClientRect().width);
      const dx = drag.lastX - drag.startX;
      const elapsed = Math.max(1, drag.lastTime - drag.startTime);
      const velocity = Math.abs(dx) / elapsed;
      const threshold = Math.abs(drag.angle) > 7 || (Math.abs(dx) > 30 && velocity > 0.42);
      blockMirrorClick = true;
      window.setTimeout(() => {
        blockMirrorClick = false;
      }, 70);

      if (threshold) {
        // A left swipe advances to the next photo while the object turns
        // through the negative side of the vertical axis; a right swipe does
        // the inverse. Rotation direction and logical photo step are separate.
        const step = drag.angle < 0 ? 1 : -1;
        const direction = drag.angle < 0 ? -1 : 1;
        turnMirror(mirrorIndex + step, direction, drag.angle);
      } else {
        returnMirrorFromDrag(drag.angle);
      }
    };

    mirrorPrev?.addEventListener('click', () => {
      turnMirror(mirrorIndex - 1, -1);
    });
    mirrorNext?.addEventListener('click', () => {
      turnMirror(mirrorIndex + 1, 1);
    });

    mirrorNumberButtons.forEach((button) => {
      button.addEventListener('click', () => {
        if (mirrorTurning) return;
        const target = Number(button.dataset.mirrorIndex);
        if (!Number.isInteger(target) || target === mirrorIndex) return;
        const forwardDistance = (target - mirrorIndex + mirrorCount) % mirrorCount;
        const direction = forwardDistance <= mirrorCount / 2 ? 1 : -1;
        turnMirror(target, direction);
      });
    });

    mirrorViewport.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        turnMirror(mirrorIndex - 1, -1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        turnMirror(mirrorIndex + 1, 1);
      }
    });

    mirrorViewport.addEventListener('pointerdown', (event) => {
      if (mirrorTurning || mirrorCount < 2 || (event.pointerType === 'mouse' && event.button !== 0)) return;
      mirrorDrag = {
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastTime: performance.now(),
        startTime: performance.now(),
        angle: 0,
        locked: false,
        vertical: false,
      };
    });

    mirrorViewport.addEventListener('pointermove', (event) => {
      if (!mirrorDrag || event.pointerId !== mirrorDrag.id) return;
      const dx = event.clientX - mirrorDrag.startX;
      const dy = event.clientY - mirrorDrag.startY;

      if (!mirrorDrag.locked) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          mirrorDrag.vertical = true;
          return;
        }
        mirrorDrag.locked = true;
        try {
          mirrorViewport.setPointerCapture(event.pointerId);
        } catch {
          // Pointer capture is an enhancement; the gesture still works without it.
        }
      }

      if (mirrorDrag.vertical) return;
      const width = Math.max(1, mirrorViewport.getBoundingClientRect().width);
      const angle = Math.max(-38, Math.min(38, (dx / width) * 76));
      mirrorDrag.angle = angle;
      mirrorDrag.lastX = event.clientX;
      mirrorDrag.lastTime = performance.now();

      if (Math.abs(angle) > 0.4) {
        const step = angle < 0 ? 1 : -1;
        assignMirrorFace(backMirrorImage, mirrorIndex + step);
        assignMirrorFace(frontMirrorImage, mirrorIndex);
      }
      applyMirrorDragPose(angle);
    });

    mirrorViewport.addEventListener('pointerup', (event) => {
      finishMirrorPointer(event, false);
    });
    mirrorViewport.addEventListener('pointercancel', (event) => {
      finishMirrorPointer(event, true);
    });

    // Stop the click-to-zoom action that follows a completed swipe, while a
    // normal click/tap still opens the existing full-photo viewer.
    mirrorViewport.addEventListener('click', (event) => {
      if (!blockMirrorClick) return;
      event.preventDefault();
      event.stopPropagation();
    }, true);

    mirrorGallery.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const rect = mirrorGallery.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      mirrorGallery.style.setProperty('--pointer-x', Math.max(-1, Math.min(1, x)).toFixed(3));
    });
    mirrorGallery.addEventListener('pointerleave', () => {
      mirrorGallery.style.setProperty('--pointer-x', '0');
    });

    mirrorSlides.forEach((slide) => {
      const preload = new Image();
      preload.src = slide.src;
    });
    resetMirrorForCurrent();
  }

  // SHOU GANG: a very small scroll-linked offset gives the cloth ribbon a
  // restrained sense of depth. Work is limited to when the section is nearby
  // and only a compositor-friendly custom property is updated.
  const ribbonSection = document.querySelector(".shougang-chapter");
  const ribbonLayer = ribbonSection?.querySelector(".shougang-ribbon");
  if (ribbonSection && ribbonLayer) {
    const ribbonMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let ribbonRaf = 0;
    let ribbonNearViewport = true;

    const updateRibbonParallax = () => {
      ribbonRaf = 0;
      if (!ribbonNearViewport || ribbonMotion.matches) {
        ribbonLayer.style.setProperty("--ribbon-scroll-y", "0px");
        return;
      }
      const rect = ribbonSection.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const sectionCenter = rect.top + rect.height / 2;
      const span = Math.max(window.innerHeight, rect.height);
      const progress = Math.max(-1, Math.min(1, (sectionCenter - viewportCenter) / span));
      ribbonLayer.style.setProperty("--ribbon-scroll-y", `${(progress * -18).toFixed(2)}px`);
    };

    const requestRibbonParallax = () => {
      if (ribbonRaf) return;
      ribbonRaf = requestAnimationFrame(updateRibbonParallax);
    };

    if ("IntersectionObserver" in window) {
      const ribbonObserver = new IntersectionObserver((entries) => {
        ribbonNearViewport = entries[0]?.isIntersecting ?? false;
        requestRibbonParallax();
      }, { rootMargin: "28% 0px" });
      ribbonObserver.observe(ribbonSection);
    }

    window.addEventListener("scroll", requestRibbonParallax, { passive: true });
    window.addEventListener("resize", requestRibbonParallax);
    if (typeof ribbonMotion.addEventListener === "function") {
      ribbonMotion.addEventListener("change", requestRibbonParallax);
    } else {
      ribbonMotion.addListener(requestRibbonParallax);
    }
    updateRibbonParallax();
  }
})();
