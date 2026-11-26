/* =========================================================================
   FLUXO — CAMADA V2
   Coreografia não-uniforme, scrollspy unificado, abas com clip-path,
   spotlight de ponteiro, inspetor modal de frota com swipe, linha do tempo
   interativa do compromisso, prévia ao vivo e toasts estilo Sonner.
   ========================================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* -----------------------------------------------------------------------
     0. TOAST ESTILO SONNER (interruptível, saída na mesma direção)
     ----------------------------------------------------------------------- */
  var toastViewport = document.querySelector('[data-toast-viewport]');
  var activeToastTimer = null;

  function showToast(text) {
    if (!toastViewport) return;
    if (activeToastTimer) {
      window.clearTimeout(activeToastTimer);
      activeToastTimer = null;
    }
    var prev = toastViewport.querySelector('.v2-toast');
    if (prev) prev.remove();

    var toast = document.createElement('div');
    toast.className = 'v2-toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML = '<span class="v2-toast__dot" aria-hidden="true"></span><span></span>';
    toast.querySelector('span:last-child').textContent = text;
    toastViewport.appendChild(toast);

    activeToastTimer = window.setTimeout(function () {
      toast.classList.add('is-leaving');
      window.setTimeout(function () {
        if (toast.parentNode) toast.remove();
      }, reduce ? 170 : 400);
    }, 2600);
  }

  /* -----------------------------------------------------------------------
     1. STAGGER NÃO-UNIFORME (onda com desaceleração, máx ~200ms)
     ----------------------------------------------------------------------- */
  var nonUniformDelays = [0, 55, 100, 135, 165, 190];
  var groups = [
    '.empresa__pillars',
    '.servicos__list',
    '.diferenciais .dif-grid',
    '.compromisso__steps',
    '.frota__mosaic',
    '.contato__cards'
  ];
  groups.forEach(function (selector) {
    var root = document.querySelector(selector);
    if (!root) return;
    var items = root.querySelectorAll('[data-reveal]');
    Array.prototype.forEach.call(items, function (el, index) {
      var delay = nonUniformDelays[Math.min(index, nonUniformDelays.length - 1)];
      el.style.setProperty('--v2-delay', delay + 'ms');
    });
  });

  /* -----------------------------------------------------------------------
     2. SCROLLSPY UNIFICADO (barra superior + trilho lateral, sem conflitos)
     ----------------------------------------------------------------------- */
  document.documentElement.dataset.v2Scrollspy = 'true';
  var header = document.querySelector('[data-header]');
  var railLinks = Array.prototype.slice.call(document.querySelectorAll('[data-rail] a'));
  var headerNavLinks = Array.prototype.slice.call(document.querySelectorAll('.header__nav .nav-link'));
  var sectionIds = ['inicio', 'empresa', 'servicos', 'diferenciais', 'frota', 'compromisso', 'contato'];
  var sections = sectionIds
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  var navFallbackMap = {
    inicio: '#inicio',
    empresa: '#empresa',
    servicos: '#servicos',
    diferenciais: '#diferenciais',
    frota: '#diferenciais',
    compromisso: '#diferenciais',
    contato: '#contato'
  };

  var spyScheduled = false;
  function syncScrollspy() {
    spyScheduled = false;
    if (!sections.length) return;

    var headerH = header ? header.offsetHeight : 84;
    var anchorY = (window.scrollY || window.pageYOffset) + headerH + Math.min(window.innerHeight * 0.28, 220);
    var activeSection = sections[0];

    sections.forEach(function (sec) {
      if (sec.offsetTop <= anchorY) activeSection = sec;
    });

    if (window.innerHeight + (window.scrollY || window.pageYOffset) >= document.documentElement.scrollHeight - 12) {
      activeSection = sections[sections.length - 1];
    }

    var activeHash = '#' + activeSection.id;
    var navTarget = navFallbackMap[activeSection.id] || activeHash;

    railLinks.forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('href') === activeHash);
    });
    headerNavLinks.forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('href') === navTarget);
    });
    document.body.classList.toggle(
      'is-dark-section',
      activeSection.id === 'inicio' || activeSection.id === 'diferenciais' || activeSection.id === 'compromisso'
    );
  }

  function requestUnifiedSpy() {
    if (spyScheduled) return;
    spyScheduled = true;
    window.requestAnimationFrame(syncScrollspy);
  }
  window.addEventListener('scroll', requestUnifiedSpy, { passive: true });
  window.addEventListener('resize', requestUnifiedSpy, { passive: true });
  syncScrollspy();

  /* Índice de serviços acompanha o serviço visível */
  var serviceLinks = document.querySelectorAll('.servicos__index a[href^="#servico-"]');
  if (serviceLinks.length && 'IntersectionObserver' in window) {
    serviceLinks[0].classList.add('is-current');
    var serviceObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var hash = '#' + entry.target.id;
        Array.prototype.forEach.call(serviceLinks, function (link) {
          link.classList.toggle('is-current', link.getAttribute('href') === hash);
        });
      });
    }, { rootMargin: '-28% 0px -56% 0px' });
    Array.prototype.forEach.call(document.querySelectorAll('[id^="servico-0"]'), function (el) {
      serviceObserver.observe(el);
    });
  }

  /* -----------------------------------------------------------------------
     3. HERO: PARALLAX SPRING
     ----------------------------------------------------------------------- */
  /* Parallax decorativo do hero com interpolação suave */
  if (!reduce && finePointer) {
    var hero = document.querySelector('.hero');
    var media = document.querySelector('.hero__media');
    if (hero && media) {
      var targetX = 0, targetY = 0, currentX = 0, currentY = 0, frame = null;

      function tickParallax() {
        currentX += (targetX - currentX) * 0.09;
        currentY += (targetY - currentY) * 0.09;
        if (media) {
          media.style.transform = 'translate3d(' + (-currentX).toFixed(2) + 'px,' +
            (-currentY).toFixed(2) + 'px,0) scale(1.03)';
        }
        if (Math.abs(targetX - currentX) > 0.02 || Math.abs(targetY - currentY) > 0.02) {
          frame = window.requestAnimationFrame(tickParallax);
        } else {
          frame = null;
        }
      }

      hero.addEventListener('pointermove', function (event) {
        var rect = hero.getBoundingClientRect();
        targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 14;
        targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 10;
        if (!frame) frame = window.requestAnimationFrame(tickParallax);
      }, { passive: true });

      hero.addEventListener('pointerleave', function () {
        targetX = 0;
        targetY = 0;
        if (!frame) frame = window.requestAnimationFrame(tickParallax);
      }, { passive: true });
    }
  }

  /* -----------------------------------------------------------------------
     4. SERVIÇOS: FILTRO COM CLIP-PATH + PREENCHIMENTO DO FORMULÁRIO
     ----------------------------------------------------------------------- */
  var filterRoot = document.querySelector('[data-service-filter]');
  if (filterRoot) {
    var filterBtns = Array.prototype.slice.call(filterRoot.querySelectorAll('[data-filter]'));
    var filterClip = filterRoot.querySelector('[data-filter-clip]');
    var filterHint = document.querySelector('[data-filter-hint]');
    var serviceArticles = Array.prototype.slice.call(document.querySelectorAll('.servicos__list article'));
    var serviceIndexLinks = Array.prototype.slice.call(document.querySelectorAll('.servicos__index a'));

    function updateFilterClip(activeBtn) {
      if (!filterClip || !activeBtn) return;
      var rootWidth = filterRoot.clientWidth - 8;
      if (rootWidth <= 0) return;
      var left = activeBtn.offsetLeft - 4;
      var right = Math.max(0, rootWidth - (left + activeBtn.offsetWidth));
      filterClip.style.clipPath = 'inset(0 ' + right.toFixed(1) + 'px 0 ' + left.toFixed(1) + 'px round 8px)';
    }

    function syncServiceIndex(cat) {
      serviceIndexLinks.forEach(function (link) {
        var article = document.querySelector(link.getAttribute('href'));
        var cats = article ? (article.getAttribute('data-cat') || '').split(/\s+/) : [];
        var match = cat === 'all' || cats.indexOf(cat) !== -1;
        link.classList.toggle('is-filtered', !match);
        link.tabIndex = match ? 0 : -1;
        link.setAttribute('aria-hidden', String(!match));
      });
    }

    function applyServiceFilter(cat, btn) {
      filterBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      updateFilterClip(btn);

      var visibleCount = 0;
      serviceArticles.forEach(function (article) {
        var cats = (article.getAttribute('data-cat') || '').split(/\s+/);
        var match = cat === 'all' || cats.indexOf(cat) !== -1;
        article.classList.toggle('serv-is-hidden', !match);
        if (match) {
          visibleCount += 1;
          article.classList.add('is-in');
          if (!reduce) {
            article.classList.remove('serv-is-entering');
            void article.offsetWidth;
            article.classList.add('serv-is-entering');
          }
        }
      });

      syncServiceIndex(cat);
      if (filterHint) {
        filterHint.textContent = cat === 'all'
          ? 'Mostrando todas as 6 modalidades'
          : 'Mostrando ' + visibleCount + (visibleCount === 1 ? ' modalidade' : ' modalidades');
      }
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyServiceFilter(btn.getAttribute('data-filter'), btn);
      });
    });

    window.addEventListener('resize', function () {
      var current = filterBtns.find(function (b) { return b.getAttribute('aria-pressed') === 'true'; });
      updateFilterClip(current);
    }, { passive: true });
    window.requestAnimationFrame(function () { updateFilterClip(filterBtns[0]); });
  }

  /* Botões "Preencher / Usar no formulário" nos cards de serviço */
  Array.prototype.forEach.call(document.querySelectorAll('[data-prefill-cargo]'), function (btn) {
    btn.addEventListener('click', function () {
      var cargo = btn.getAttribute('data-prefill-cargo');
      var label = btn.getAttribute('data-prefill-label') || cargo;
      var select = document.getElementById('f-tipoCarga');
      var contato = document.getElementById('contato');
      if (select && cargo) {
        select.value = cargo;
        select.dispatchEvent(new Event('change', { bubbles: true }));
        var field = select.closest('.field');
        if (field) {
          field.classList.add('is-flash');
          window.setTimeout(function () { field.classList.remove('is-flash'); }, 900);
        }
      }
      if (contato) contato.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      showToast('Serviço "' + label + '" selecionado no orçamento');
    });
  });

  /* -----------------------------------------------------------------------
     5. DIFERENCIAIS: SPOTLIGHT NO PONTEIRO (transform direto no elemento)
     ----------------------------------------------------------------------- */
  if (!reduce && finePointer) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-spotlight-grid] .dif'), function (card) {
      var glow = card.querySelector('.dif__glow');
      if (!glow) return;
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left).toFixed(1);
        var y = (e.clientY - r.top).toFixed(1);
        glow.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      }, { passive: true });
    });
  }

  /* -----------------------------------------------------------------------
     6. FROTA: LIGHTBOX MODAL (direction-aware + swipe velocity)
     ----------------------------------------------------------------------- */
  var lightbox = document.querySelector('[data-lightbox]');
  var fleetCells = Array.prototype.slice.call(document.querySelectorAll('.frota__cell[data-lightbox-index]'));
  if (lightbox && fleetCells.length) {
    var lbImg = lightbox.querySelector('[data-lightbox-img]');
    var lbStage = lightbox.querySelector('[data-lightbox-stage]');
    var lbTag = lightbox.querySelector('[data-lightbox-tag]');
    var lbCount = lightbox.querySelector('[data-lightbox-count]');
    var lbTitle = lightbox.querySelector('[data-lightbox-title]');
    var lbDesc = lightbox.querySelector('[data-lightbox-desc]');
    var lbClose = lightbox.querySelector('.lightbox__close');
    var lbPrev = lightbox.querySelector('[data-lightbox-prev]');
    var lbNext = lightbox.querySelector('[data-lightbox-next]');
    var currentIndex = 0;
    var lastTrigger = null;
    var inertItems = Array.prototype.slice.call(document.querySelectorAll('body > *:not([data-lightbox]):not([data-toast-viewport]):not(script)'));
    var inertState = inertItems.map(function (el) { return Boolean(el.inert); });

    function setBackgroundInert(inert) {
      inertItems.forEach(function (el, index) {
        el.inert = inert ? true : inertState[index];
      });
    }

    var fleetItems = fleetCells.map(function (cell) {
      var img = cell.querySelector('img');
      var tag = cell.querySelector('.frota__tag span');
      var title = cell.querySelector('.frota__tag h3');
      var sources = cell.querySelectorAll('source');
      var hiSrc = img ? img.currentSrc || img.src : '';
      if (sources.length) {
        var srcset = sources[0].getAttribute('srcset') || '';
        var parts = srcset.split(',').map(function (s) { return s.trim().split(' ')[0]; }).filter(Boolean);
        if (parts.length) hiSrc = parts[parts.length - 1];
      }
      return {
        src: hiSrc,
        alt: img ? img.alt : '',
        tag: tag ? tag.textContent : '',
        title: title ? title.textContent : '',
        desc: cell.getAttribute('data-lightbox-desc') || ''
      };
    });

    function renderLightbox(index, direction) {
      currentIndex = (index + fleetItems.length) % fleetItems.length;
      var item = fleetItems[currentIndex];
      var cls = direction === -1 ? 'is-sliding-prev' : direction === 1 ? 'is-sliding-next' : '';

      if (cls && lbStage && !reduce) {
        lbStage.classList.add(cls);
        window.setTimeout(function () {
          lbImg.src = item.src;
          lbImg.alt = item.alt;
          lbStage.classList.remove(cls);
        }, 110);
      } else {
        lbImg.src = item.src;
        lbImg.alt = item.alt;
      }

      if (lbTag) lbTag.textContent = item.tag;
      if (lbCount) lbCount.textContent = '0' + (currentIndex + 1) + ' / 0' + fleetItems.length;
      if (lbTitle) lbTitle.textContent = item.title;
      if (lbDesc) lbDesc.textContent = item.desc;
    }

    function openLightbox(index, triggerEl) {
      lastTrigger = triggerEl || document.activeElement;
      renderLightbox(index, 0);
      setBackgroundInert(true);
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      window.requestAnimationFrame(function () {
        lightbox.classList.add('is-open');
        if (lbClose) lbClose.focus({ preventScroll: true });
      });
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
      window.setTimeout(function () {
        lightbox.hidden = true;
        setBackgroundInert(false);
        if (lastTrigger && typeof lastTrigger.focus === 'function') {
          lastTrigger.focus({ preventScroll: true });
        }
      }, reduce ? 170 : 250);
    }

    fleetCells.forEach(function (cell, idx) {
      cell.addEventListener('click', function () { openLightbox(idx, cell.querySelector('.frota__zoom') || cell); });
    });

    Array.prototype.forEach.call(lightbox.querySelectorAll('[data-lightbox-close]'), function (el) {
      el.addEventListener('click', closeLightbox);
    });
    if (lbPrev) lbPrev.addEventListener('click', function () { renderLightbox(currentIndex - 1, -1); });
    if (lbNext) lbNext.addEventListener('click', function () { renderLightbox(currentIndex + 1, 1); });

    document.addEventListener('keydown', function (e) {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'Tab') {
        var focusables = Array.prototype.slice.call(lightbox.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
          .filter(function (el) { return el.getClientRects().length > 0; });
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && (document.activeElement === first || !lightbox.contains(document.activeElement))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !lightbox.contains(document.activeElement))) {
          e.preventDefault();
          first.focus();
        }
      }
      if (e.key === 'ArrowLeft') renderLightbox(currentIndex - 1, -1);
      if (e.key === 'ArrowRight') renderLightbox(currentIndex + 1, 1);
    });

    /* Gesto swipe por velocidade (> 0.11 px/ms) na imagem do modal */
    if (lbStage) {
      var dragStartX = 0, dragStartY = 0, dragStartTime = 0, dragging = false;
      lbStage.addEventListener('pointerdown', function (e) {
        if (dragging) return;
        dragging = true;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        dragStartTime = Date.now();
      });
      lbStage.addEventListener('pointerup', function (e) {
        if (!dragging) return;
        dragging = false;
        var dx = e.clientX - dragStartX;
        var dy = e.clientY - dragStartY;
        var dt = Math.max(Date.now() - dragStartTime, 1);
        var velocity = Math.abs(dx) / dt;
        if (Math.abs(dx) > Math.abs(dy) && (Math.abs(dx) >= 48 || velocity > 0.11)) {
          renderLightbox(currentIndex + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        } else if (dy > 80 || (dy > 30 && dy / dt > 0.15)) {
          closeLightbox();
        }
      });
      lbStage.addEventListener('pointercancel', function () { dragging = false; });
    }
  }

  /* -----------------------------------------------------------------------
     7. COMPROMISSO: ETAPAS INTERATIVAS (01-04) + PROPORÇÃO DE PROGRESSO
     ----------------------------------------------------------------------- */
  var steps = Array.prototype.slice.call(document.querySelectorAll('.compromisso .step[data-step-index]'));
  var stepSummaries = [
    'Entendimento inicial de carga, volume, origem, destino e particularidades antes de definir a rota.',
    'Escolha da modalidade, roteiro e estrutura operacional adequada para o trecho solicitado.',
    'Definição clara de condições, prazos e responsabilidades antes de iniciar o transporte.',
    'Monitoramento do trajeto e retorno contínuo ao cliente até a confirmação da entrega.'
  ];
  var stepCounter = document.querySelector('[data-step-counter]');
  var stepSummaryEl = document.querySelector('[data-step-summary]');
  var stepBar = document.querySelector('[data-step-bar]');

  function activateStep(idx) {
    steps.forEach(function (step, i) {
      var active = i === idx;
      step.classList.toggle('is-active', active);
      step.classList.toggle('is-passed', i <= idx);
      step.setAttribute('aria-pressed', String(active));
    });
    if (stepCounter) stepCounter.textContent = '0' + (idx + 1) + ' / 0' + steps.length;
    if (stepBar) stepBar.style.transform = 'scaleX(' + ((idx + 1) / steps.length).toFixed(2) + ')';
    if (stepSummaryEl) {
      if (!reduce) {
        stepSummaryEl.classList.add('is-swapping');
        window.setTimeout(function () {
          stepSummaryEl.textContent = stepSummaries[idx] || '';
          stepSummaryEl.classList.remove('is-swapping');
        }, 90);
      } else {
        stepSummaryEl.textContent = stepSummaries[idx] || '';
      }
    }
  }

  if (steps.length) {
    steps.forEach(function (step, idx) {
      step.addEventListener('click', function () { activateStep(idx); });
      step.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activateStep(idx);
        }
      });
    });

    if ('IntersectionObserver' in window) {
      var stepObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-passed');
            stepObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.35 });
      steps.forEach(function (el) { stepObserver.observe(el); });
    }
  }

  /* -----------------------------------------------------------------------
     8. CONTATO: COPIAR, CHIPS DE CARGA, PRÉVIA AO VIVO E PRONTIDÃO
     ----------------------------------------------------------------------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy');
      var label = btn.getAttribute('data-copy-label') || 'Contato';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(function () {
          btn.classList.add('is-copied');
          showToast(label + ' copiado: ' + value);
          window.setTimeout(function () { btn.classList.remove('is-copied'); }, 1800);
        }).catch(function () {
          showToast(label + ': ' + value);
        });
      } else {
        showToast(label + ': ' + value);
      }
    });
  });

  var form = document.getElementById('form-orcamento');
  if (form) {
    var cargoSelect = form.querySelector('#f-tipoCarga');
    var chips = Array.prototype.slice.call(form.querySelectorAll('[data-cargo-chips] .form-chip'));
    var readiness = document.querySelector('[data-form-readiness]');
    var previewToggle = form.querySelector('[data-preview-toggle]');
    var previewPanel = document.getElementById('wa-preview-body');
    var previewText = form.querySelector('[data-preview-text]');
    var submitBtn = form.querySelector('#btn-enviar');
    var requiredIds = ['f-nome', 'f-telefone', 'f-email', 'f-tipoCarga', 'f-origem', 'f-destino'];

    function syncChips() {
      if (!cargoSelect) return;
      chips.forEach(function (chip) {
        chip.classList.toggle('is-active', chip.getAttribute('data-cargo') === cargoSelect.value);
      });
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        if (!cargoSelect) return;
        cargoSelect.value = chip.getAttribute('data-cargo');
        cargoSelect.dispatchEvent(new Event('change', { bubbles: true }));
        syncChips();
      });
    });

    function updateFormLive() {
      var valid = requiredIds.filter(function (id) {
        var el = document.getElementById(id);
        return el && typeof form.isFieldValid === 'function' && form.isFieldValid(el.name);
      }).length;

      if (readiness) {
        readiness.textContent = valid + ' / 6 obrigatórios';
        readiness.classList.toggle('is-ready', valid === 6);
      }

      if (previewText) {
        var value = function (id) {
          var el = document.getElementById(id);
          return (el && el.value || '').trim() || '—';
        };
        previewText.textContent = form.buildMessage({
          nome: value('f-nome'),
          empresa: (document.getElementById('f-empresa').value || '').trim(),
          telefone: value('f-telefone'),
          email: value('f-email'),
          tipoCarga: value('f-tipoCarga'),
          origem: value('f-origem'),
          destino: value('f-destino'),
          mensagem: (document.getElementById('f-mensagem').value || '').trim()
        });
      }
      syncChips();
    }

    form.addEventListener('input', updateFormLive);
    form.addEventListener('change', updateFormLive);
    updateFormLive();

    if (previewToggle && previewPanel) {
      previewToggle.addEventListener('click', function () {
        var expanded = previewToggle.getAttribute('aria-expanded') === 'true';
        previewToggle.setAttribute('aria-expanded', String(!expanded));
        previewPanel.hidden = expanded;
        if (!expanded) updateFormLive();
      });
    }

    if (submitBtn) {
      var labelSpan = submitBtn.querySelector('[data-submit-label]');
      form.addEventListener('submit', function () {
        if (!labelSpan) return;
        window.setTimeout(function () {
          if (!form.querySelector('.field.is-invalid')) {
            submitBtn.classList.add('is-transitioning');
            window.setTimeout(function () {
              labelSpan.textContent = 'Abrindo WhatsApp…';
              submitBtn.classList.remove('is-transitioning');
            }, 120);
            showToast('Solicitação pronta! Continue no WhatsApp.');
            window.setTimeout(function () {
              labelSpan.textContent = 'Preparar mensagem no WhatsApp';
            }, 2600);
          }
        }, 20);
      });
    }
  }
})();
