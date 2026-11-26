/* =========================================================================
   FLUXO — CAMADA V2
   Movimento com propósito: stagger de entrada, estado ativo do índice de
   serviços, etapas percorridas, navegação lateral e parallax decorativo
   do hero. Sem dependências e sem animar ações de teclado.
   ========================================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Stagger curto (30–80ms) para entradas em grupo.
     Atributos inline de gerações anteriores são ignorados pelo CSS v2. */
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
      el.style.setProperty('--v2-delay', Math.min(index, 6) * 60 + 'ms');
    });
  });

  /* 2. Índice de serviços acompanha o serviço visível (state indication). */
  var serviceLinks = document.querySelectorAll('.servicos__index a[href^="#servico-"]');
  if (serviceLinks.length && 'IntersectionObserver' in window) {
    if (serviceLinks[0]) serviceLinks[0].classList.add('is-current');
    var serviceObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var hash = '#' + entry.target.id;
        Array.prototype.forEach.call(serviceLinks, function (link) {
          link.classList.toggle('is-current', link.getAttribute('href') === hash);
        });
      });
    }, { rootMargin: '-32% 0px -58% 0px' });
    Array.prototype.forEach.call(document.querySelectorAll('[id^="servico-0"]'), function (el) {
      serviceObserver.observe(el);
    });
  }

  /* 3. Etapas do compromisso: barra lateral marca o que já foi lido. */
  var steps = document.querySelectorAll('.compromisso .step');
  if (steps.length && 'IntersectionObserver' in window) {
    var stepObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-passed');
          stepObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.45 });
    Array.prototype.forEach.call(steps, function (el) { stepObserver.observe(el); });
  }

  /* 4. Navegação lateral: seção atual com feedback discreto. */
  var railLinks = document.querySelectorAll('[data-rail] a');
  if (railLinks.length && 'IntersectionObserver' in window) {
    var railObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var hash = '#' + entry.target.id;
        Array.prototype.forEach.call(railLinks, function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === hash);
        });
        Array.prototype.forEach.call(document.querySelectorAll('.nav-link'), function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === hash);
        });
        document.body.classList.toggle(
          'is-dark-section',
          !!entry.target.closest('.section--dark, .compromisso, .diferenciais')
        );
      });
    }, { rootMargin: '-42% 0px -50% 0px' });
    Array.prototype.forEach.call(railLinks, function (link) {
      var section = document.querySelector(link.getAttribute('href'));
      if (section) railObserver.observe(section);
    });
  }

  /* 5. Parallax decorativo do hero — segue o ponteiro com interpolação
     suave (spring-like) e roda só no compositor. Desligado em toque e
     quando o usuário pede menos movimento. */
  if (!reduce && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var hero = document.querySelector('.hero');
    var media = document.querySelector('.hero__media');
    var panel = document.querySelector('.hero__panel');
    if (hero && (media || panel)) {
      var targetX = 0, targetY = 0, currentX = 0, currentY = 0, frame = null;

      function tick() {
        currentX += (targetX - currentX) * 0.09;
        currentY += (targetY - currentY) * 0.09;
        if (media) {
          media.style.transform = 'translate3d(' + (-currentX).toFixed(2) + 'px,' +
            (-currentY).toFixed(2) + 'px,0) scale(1.03)';
        }
        if (panel) {
          panel.style.transform = 'translate3d(' + (currentX * 0.7).toFixed(2) + 'px,' +
            (currentY * 0.7).toFixed(2) + 'px,0)';
        }
        if (Math.abs(targetX - currentX) > 0.02 || Math.abs(targetY - currentY) > 0.02) {
          frame = window.requestAnimationFrame(tick);
        } else {
          frame = null;
        }
      }

      hero.addEventListener('pointermove', function (event) {
        var rect = hero.getBoundingClientRect();
        targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 14;
        targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 10;
        if (!frame) frame = window.requestAnimationFrame(tick);
      }, { passive: true });

      hero.addEventListener('pointerleave', function () {
        targetX = 0;
        targetY = 0;
        if (!frame) frame = window.requestAnimationFrame(tick);
      }, { passive: true });
    }
  }
})();
