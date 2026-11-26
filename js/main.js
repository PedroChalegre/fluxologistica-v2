/* =========================================================================
   FLUXO LOGÍSTICA E TRANSPORTES — main.js
   Sem dependências. Módulos: header, menu mobile, revelação, scrollspy,
   formulário → WhatsApp, voltar ao topo.
   ========================================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------
     1. HEADER — estado sólido ao rolar
     --------------------------------------------------------------------- */
  var header = document.querySelector('[data-header]');
  var toTop = document.querySelector('[data-to-top]');
  var progress = document.querySelector('[data-progress]');
  var contactSection = document.getElementById('contato');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-stuck', y > 24);
    if (toTop) toTop.classList.toggle('is-visible', y > 900);
    document.body.classList.toggle('is-scrolled', y > 120);
    if (contactSection) {
      var contactRect = contactSection.getBoundingClientRect();
      document.body.classList.toggle('is-contact-in-view', contactRect.top < window.innerHeight && contactRect.bottom > 0);
    }
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(y / max, 1) : 0;
      progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  window.addEventListener('load', onScroll);
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------------------------------------------------------------------
     2. MENU MOBILE
     --------------------------------------------------------------------- */
  var burger = document.querySelector('[data-burger]');
  var menu = document.querySelector('[data-menu]');
  var lastFocused = null;

  function openMenu() {
    if (!menu || !burger) return;
    lastFocused = document.activeElement;
    document.body.classList.add('menu-open');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Fechar menu de navegação');
    var first = menu.querySelector('a, button');
    if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 220);
  }

  function closeMenu(restoreFocus) {
    if (!menu || !burger) return;
    document.body.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menu de navegação');
    if (restoreFocus) {
      (lastFocused || burger).focus({ preventScroll: true });
    }
  }

  if (burger) {
    burger.addEventListener('click', function () {
      document.body.classList.contains('menu-open') ? closeMenu(true) : openMenu();
    });
  }

  if (menu) {
    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { closeMenu(false); });
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
      closeMenu(true);
    }
    /* mantém o foco dentro do menu enquanto aberto */
    if (e.key === 'Tab' && document.body.classList.contains('menu-open') && menu) {
      var focusables = menu.querySelectorAll('a, button');
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 960 && document.body.classList.contains('menu-open')) {
      closeMenu(false);
    }
  });

  /* ---------------------------------------------------------------------
     3. REVELAÇÃO AO ROLAR (IntersectionObserver)
     --------------------------------------------------------------------- */
  var revealItems = document.querySelectorAll('[data-reveal]');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    revealItems.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------------------------------------------------------------------
     4. NAVEGAÇÃO ATIVA (scrollspy por posição)
     --------------------------------------------------------------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.header__nav .nav-link'));
  var spyTargets = navLinks
    .map(function (link) {
      var id = link.getAttribute('href');
      return { link: link, el: id && id.charAt(0) === '#' ? document.querySelector(id) : null };
    })
    .filter(function (item) { return item.el; });

  var spyTicking = false;

  function updateActiveNav() {
    if (!spyTargets.length) return;
    var offset = (header ? header.offsetHeight : 84) + 120;
    var y = (window.scrollY || window.pageYOffset) + offset;
    var current = spyTargets[0];

    spyTargets.forEach(function (item) {
      if (item.el.offsetTop <= y) current = item;
    });

    /* fim da página: marca o último item */
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 8) {
      current = spyTargets[spyTargets.length - 1];
    }

    spyTargets.forEach(function (item) {
      item.link.classList.toggle('is-active', item === current);
    });
  }

  function requestSpy() {
    if (spyTicking) return;
    spyTicking = true;
    window.requestAnimationFrame(function () {
      updateActiveNav();
      spyTicking = false;
    });
  }

  window.addEventListener('scroll', requestSpy, { passive: true });
  window.addEventListener('resize', requestSpy);
  requestSpy();

  /* ---------------------------------------------------------------------
     4b. ÍNDICE DE SERVIÇOS — âncoras internas
     --------------------------------------------------------------------- */
  document.querySelectorAll('.servicos__index a').forEach(function (link) {
    link.addEventListener('click', function () {
      var alvo = document.querySelector(link.getAttribute('href'));
      if (alvo) alvo.classList.add('is-in');
    });
  });

  /* O formulário continua disponível para quem prefere informar os detalhes no site. */
  var form = document.getElementById('form-orcamento');

  /* ---------------------------------------------------------------------
     6. FORMULÁRIO — validação + mensagem organizada no WhatsApp
     --------------------------------------------------------------------- */
  if (form) {
    var statusBox = form.querySelector('#form-status');
    var submitBtn = form.querySelector('#btn-enviar');
    var phoneInput = form.querySelector('#f-telefone');

    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

    /* Máscara de telefone brasileira: (81) 98348-3187 */
    function maskPhone(value) {
      var d = value.replace(/\D/g, '').slice(0, 11);
      if (!d) return '';
      if (d.length <= 2) return '(' + d;
      if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
      if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
      return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
    }

    if (phoneInput) {
      phoneInput.addEventListener('input', function () {
        var pos = phoneInput.selectionStart;
        phoneInput.value = maskPhone(phoneInput.value);
        if (pos !== null && phoneInput.value.length <= pos) {
          phoneInput.setSelectionRange(phoneInput.value.length, phoneInput.value.length);
        }
      });
    }

    var rules = {
      nome: function (v) {
        if (!v.trim()) return 'Informe o seu nome completo.';
        if (v.trim().length < 3) return 'O nome precisa ter pelo menos 3 caracteres.';
        if (!/\s/.test(v.trim())) return 'Informe o nome e o sobrenome.';
        return '';
      },
      telefone: function (v) {
        var d = v.replace(/\D/g, '');
        if (!d) return 'Informe um telefone para contato.';
        if (d.length < 10) return 'Telefone incompleto. Use o DDD e o número.';
        return '';
      },
      email: function (v) {
        if (!v.trim()) return 'Informe um e-mail para contato.';
        if (!EMAIL_RE.test(v.trim())) return 'Informe um e-mail válido (ex.: nome@empresa.com.br).';
        return '';
      },
      tipoCarga: function (v) {
        if (!v) return 'Selecione o tipo de carga.';
        return '';
      },
      origem: function (v) {
        if (!v.trim()) return 'Informe a origem da carga.';
        if (v.trim().length < 2) return 'Informe a cidade e o estado de origem.';
        return '';
      },
      destino: function (v) {
        if (!v.trim()) return 'Informe o destino da carga.';
        if (v.trim().length < 2) return 'Informe a cidade e o estado de destino.';
        return '';
      }
    };

    function fieldWrapper(el) { return el.closest('.field'); }

    function setError(name, message) {
      var input = form.querySelector('[name="' + name + '"]');
      if (!input) return;
      var wrap = fieldWrapper(input);
      var error = wrap ? wrap.querySelector('.field__error') : null;
      if (message) {
        wrap.classList.add('is-invalid');
        wrap.classList.remove('is-valid');
        input.setAttribute('aria-invalid', 'true');
        if (error) error.textContent = message;
      } else {
        wrap.classList.remove('is-invalid');
        input.removeAttribute('aria-invalid');
        if (error) error.textContent = '';
      }
    }

    function validateField(name) {
      var input = form.querySelector('[name="' + name + '"]');
      if (!input || !rules[name]) return true;
      var message = rules[name](input.value);
      setError(name, message);
      if (!message && input.value.trim()) {
        fieldWrapper(input).classList.add('is-valid');
      }
      return !message;
    }

    Object.keys(rules).forEach(function (name) {
      var input = form.querySelector('[name="' + name + '"]');
      if (!input) return;
      input.addEventListener('blur', function () { validateField(name); });
      input.addEventListener('input', function () {
        var wrap = fieldWrapper(input);
        if (wrap.classList.contains('is-invalid')) validateField(name);
      });
      input.addEventListener('change', function () {
        if (input.tagName === 'SELECT') validateField(name);
      });
    });

    function showStatus(type, html) {
      if (!statusBox) return;
      statusBox.className = 'form-status is-visible form-status--' + type;
      statusBox.innerHTML = html;
    }

    function buildMessage(data) {
      var linhas = [
        'Olá! 👋 Gostaria de solicitar um orçamento para minha operação.',
        '',
        '👤 *Dados para contato*',
        'Nome: ' + data.nome,
        data.empresa ? 'Empresa: ' + data.empresa : 'Empresa: não informada',
        'Telefone: ' + data.telefone,
        'E-mail: ' + data.email,
        '',
        '📦 *Detalhes da operação*',
        'Tipo de carga: ' + data.tipoCarga,
        'Origem: ' + data.origem,
        'Destino: ' + data.destino,
        data.mensagem ? '' : null,
        data.mensagem ? '📝 Informações adicionais: ' + data.mensagem : null,
        '',
        'Fico no aguardo. Obrigado!'
      ];
      return linhas.filter(function (l) { return l !== null; }).join('\n');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var nomes = Object.keys(rules);
      var primeiroInvalido = null;

      nomes.forEach(function (name) {
        var ok = validateField(name);
        if (!ok && !primeiroInvalido) {
          primeiroInvalido = form.querySelector('[name="' + name + '"]');
        }
      });

      if (primeiroInvalido) {
        showStatus('err',
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.5v5.5M12 16.3v.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
          '<span>Revise os campos destacados para gerar o orçamento.</span>');
        primeiroInvalido.focus({ preventScroll: false });
        primeiroInvalido.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        return;
      }

      var fd = new FormData(form);
      var data = {
        nome: (fd.get('nome') || '').toString().trim(),
        empresa: (fd.get('empresa') || '').toString().trim(),
        telefone: (fd.get('telefone') || '').toString().trim(),
        email: (fd.get('email') || '').toString().trim(),
        tipoCarga: (fd.get('tipoCarga') || '').toString().trim(),
        origem: (fd.get('origem') || '').toString().trim(),
        destino: (fd.get('destino') || '').toString().trim(),
        mensagem: (fd.get('mensagem') || '').toString().trim()
      };

      var numero = form.getAttribute('data-wa') || '558183483187';
      var texto = buildMessage(data);
      var url = 'https://wa.me/' + numero + '?text=' + encodeURIComponent(texto);

      showStatus('ok',
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="m8.2 12.2 2.6 2.6 5-5.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '<span>Dados validados. Abrindo o WhatsApp com a sua solicitação de orçamento&hellip; ' +
        'Se a janela não abrir, <a href="' + url + '" target="_blank" rel="noopener" style="text-decoration:underline;font-weight:600">clique aqui para continuar</a>.</span>');

      var win = window.open(url, '_blank', 'noopener');
      if (!win) { /* popup bloqueado — o link acima resolve */ }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add('is-loading');
        setTimeout(function () { submitBtn.disabled = false; submitBtn.classList.remove('is-loading'); }, 2600);
      }
    });
  }

  /* ---------------------------------------------------------------------
     7. ANO NO RODAPÉ
     --------------------------------------------------------------------- */
  var yearEl = document.querySelector('[data-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------------------------------------------------------------
     8. FECHAR MENU AO CLICAR FORA / EM LINKS DO CTA
     --------------------------------------------------------------------- */
  var ctaClose = document.querySelector('[data-menu-close-link]');
  if (ctaClose) ctaClose.addEventListener('click', function () { closeMenu(false); });

})();


/* =========================================================================
   PAINÉIS DE TELA CHEIA — divide conteúdo longo em telas de 100svh
   No desktop os wrappers viram display:contents e preservam o layout atual.
   ========================================================================= */
(function buildFlowPanels() {
  'use strict';

  if (document.documentElement.dataset.flowPanelsReady === 'true') return;
  document.documentElement.dataset.flowPanelsReady = 'true';

  function panel(parent, nodes, modifier) {
    var items = nodes.filter(function (node) {
      return node && node.parentNode === parent;
    });
    if (!items.length) return null;

    var wrapper = document.createElement('div');
    wrapper.className = 'flow-panel' + (modifier ? ' ' + modifier : '');
    wrapper.setAttribute('data-flow-panel', '');
    parent.insertBefore(wrapper, items[0]);
    items.forEach(function (node) { wrapper.appendChild(node); });
    return wrapper;
  }

  /* Quem somos: abertura, composição visual e pilares em telas próprias. */
  var empresaLayout = document.querySelector('.empresa__layout');
  if (empresaLayout) {
    var empresaBlocks = Array.from(empresaLayout.children).filter(function (el) {
      return el.matches('.empresa__head, .empresa__stage, .empresa__pillars');
    });
    empresaBlocks.forEach(function (el, index) {
      panel(empresaLayout, [el], 'flow-panel--empresa-' + (index + 1));
    });
  }

  /* Serviços: abertura, serviço principal, modalidades e fechamento. */
  var servicos = document.querySelector('.servicos');
  if (servicos) {
    var servicosContainer = servicos.querySelector(':scope > .container');
    var servicosHead = servicos.querySelector('.servicos__head');
    var servicosList = servicos.querySelector('.servicos__list');
    var servicosFoot = servicos.querySelector('.servicos__foot');

    if (servicosContainer && servicosHead) {
      panel(servicosContainer, [servicosHead], 'flow-panel--services-intro');
    }

    if (servicosList) {
      if (servicosFoot && servicosFoot.parentNode !== servicosList) {
        servicosList.appendChild(servicosFoot);
      }
      var feature = Array.from(servicosList.children).find(function (el) {
        return el.classList.contains('serv-feature');
      });
      var cards = Array.from(servicosList.children).filter(function (el) {
        return el.classList.contains('serv-card');
      });
      if (feature) panel(servicosList, [feature], 'flow-panel--service-feature');
      panel(servicosList, cards.slice(0, 2), 'flow-panel--service-list-a');
      panel(servicosList, cards.slice(2).concat(servicosFoot ? [servicosFoot] : []), 'flow-panel--service-list-b');
    }
  }

  /* Diferenciais: título com dois diferenciais e continuação com os outros dois. */
  var diferenciais = document.querySelector('.diferenciais');
  if (diferenciais) {
    var difContainer = diferenciais.querySelector(':scope > .container');
    var difHead = difContainer && difContainer.querySelector(':scope > .sec-head');
    var difGrid = diferenciais.querySelector('.dif-grid');
    var difCards = difGrid ? Array.from(difGrid.children).filter(function (el) {
      return el.classList.contains('dif');
    }) : [];

    if (difGrid && difHead && difHead.parentNode === difContainer) {
      difGrid.insertBefore(difHead, difGrid.firstChild);
      panel(difGrid, [difHead].concat(difCards.slice(0, 2)), 'flow-panel--differentials-a');
      panel(difGrid, difCards.slice(2), 'flow-panel--differentials-b');
    }
  }

  /* Frota: mosaico principal e mosaico complementar. */
  var frota = document.querySelector('.frota');
  if (frota) {
    var frotaMosaic = frota.querySelector('.frota__mosaic');
    var frotaHead = frota.querySelector('.frota__head');
    var frotaFoot = frota.querySelector('.frota__foot');
    if (frotaMosaic) {
      if (frotaHead && frotaHead.parentNode !== frotaMosaic) {
        frotaMosaic.insertBefore(frotaHead, frotaMosaic.firstChild);
      }
      if (frotaFoot && frotaFoot.parentNode !== frotaMosaic) {
        frotaMosaic.appendChild(frotaFoot);
      }
      var mainCell = Array.from(frotaMosaic.children).find(function (el) {
        return el.classList.contains('frota__cell--main');
      });
      var remainingCells = Array.from(frotaMosaic.children).filter(function (el) {
        return el.classList.contains('frota__cell--wide') || el.classList.contains('frota__cell--sm');
      });
      if (frotaHead && mainCell) {
        panel(frotaMosaic, [frotaHead, mainCell], 'flow-panel--fleet-main');
      }
      panel(frotaMosaic, remainingCells.concat(frotaFoot ? [frotaFoot] : []), 'flow-panel--fleet-details');
    }
  }

  /* Compromisso: contexto institucional e etapas da operação. */
  var compromissoGrid = document.querySelector('.compromisso__grid');
  if (compromissoGrid) {
    var compromissoIntro = Array.from(compromissoGrid.children).find(function (el) {
      return !el.classList.contains('compromisso__steps');
    });
    var compromissoSteps = compromissoGrid.querySelector('.compromisso__steps');
    panel(compromissoGrid, [compromissoIntro], 'flow-panel--commitment-intro');
    panel(compromissoGrid, [compromissoSteps], 'flow-panel--commitment-steps');
  }

  /* Contato: canais e imagem separados do formulário. */
  var contatoGrid = document.querySelector('.contato__grid');
  if (contatoGrid) {
    var contatoIntro = contatoGrid.querySelector(':scope > .contato__intro');
    var formCard = contatoGrid.querySelector(':scope > .form-card');
    panel(contatoGrid, [contatoIntro], 'flow-panel--contact-info');

    if (formCard) {
      panel(contatoGrid, [formCard], 'flow-panel--contact-form');
      var form = formCard.querySelector('#form-orcamento');
      var formHead = formCard.querySelector('.form-card__head');
      if (form && formHead) {
        form.insertBefore(formHead, form.firstChild);
        var firstFields = Array.from(form.children).filter(function (el) {
          return el.classList && el.classList.contains('field');
        }).slice(0, 4);
        var firstSet = [formHead].concat(firstFields);
        var rest = Array.from(form.children).filter(function (el) {
          return firstSet.indexOf(el) === -1;
        });
        panel(form, firstSet, 'flow-panel--form-primary');
        panel(form, rest, 'flow-panel--form-secondary');
      }
    }
  }

  /* Rodapé: marca/navegação e serviços/contato com assinatura final. */
  var footerTop = document.querySelector('.footer__top');
  var footerBottom = document.querySelector('.footer__bottom');
  if (footerTop) {
    var brand = footerTop.querySelector(':scope > .footer__brand');
    var columns = Array.from(footerTop.children).filter(function (el) {
      return el.classList.contains('footer__col');
    });
    if (footerBottom && footerBottom.parentNode !== footerTop) {
      footerTop.appendChild(footerBottom);
    }
    panel(footerTop, [brand].concat(columns.slice(0, 1)), 'flow-panel--footer-a');
    panel(footerTop, columns.slice(1).concat(footerBottom ? [footerBottom] : []), 'flow-panel--footer-b');
  }
})();


/* Refinamento da paginação: quebra adicional onde a largura é muito estreita. */
(function refineFlowPanels() {
  'use strict';

  function wrap(parent, nodes, modifier) {
    var items = nodes.filter(function (node) { return node && node.parentNode === parent; });
    if (!items.length) return null;
    var box = document.createElement('div');
    box.className = 'flow-panel' + (modifier ? ' ' + modifier : '');
    box.setAttribute('data-flow-panel', '');
    parent.insertBefore(box, items[0]);
    items.forEach(function (node) { box.appendChild(node); });
    return box;
  }

  function regroupExisting(group, parent, groups, names) {
    if (!group || !parent || group.parentNode !== parent) return;
    var all = [];
    groups.forEach(function (selectors) {
      selectors.forEach(function (selector) {
        var node = group.querySelector(':scope > ' + selector);
        if (node) all.push(node);
      });
    });
    var foot = group.querySelector(':scope > .servicos__foot, :scope > .frota__foot');
    if (foot && all.indexOf(foot) === -1) all.push(foot);

    /* Reinsert the original nodes in order, then wrap each logical screen. */
    var reference = group.nextSibling;
    all.forEach(function (node) { parent.insertBefore(node, group); });
    group.remove();

    var cursor = 0;
    groups.forEach(function (selectors, index) {
      var nodes = [];
      selectors.forEach(function (selector) {
        var match = all.find(function (node) {
          return node.matches(selector) && nodes.indexOf(node) === -1;
        });
        if (match) nodes.push(match);
      });
      if (index === groups.length - 1 && foot && nodes.indexOf(foot) === -1) nodes.push(foot);
      wrap(parent, nodes, names[index]);
      cursor += nodes.length;
    });
  }

  /* A ficha institucional ganha uma tela própria após a fotografia. */
  var empresaStage = document.querySelector('.empresa__stage');
  if (empresaStage && !empresaStage.querySelector(':scope > .flow-panel')) {
    var media = empresaStage.querySelector(':scope > .empresa__media');
    var facts = empresaStage.querySelector(':scope > .empresa__panel');
    wrap(empresaStage, [media], 'flow-panel--empresa-media');
    wrap(empresaStage, [facts], 'flow-panel--empresa-facts');
  }

  /* Serviços: separa o quarto/quinto cartão do último e do fechamento. */
  var serviceList = document.querySelector('.servicos__list');
  var serviceGroup = serviceList && serviceList.querySelector(':scope > .flow-panel--service-list-b');
  if (serviceGroup) {
    var serviceCards = Array.from(serviceGroup.children).filter(function (el) {
      return el.classList.contains('serv-card');
    });
    var serviceFoot = serviceGroup.querySelector(':scope > .servicos__foot');
    serviceCards.concat(serviceFoot ? [serviceFoot] : []).forEach(function (node) {
      serviceList.insertBefore(node, serviceGroup);
    });
    serviceGroup.remove();
    wrap(serviceList, serviceCards.slice(0, 2), 'flow-panel--service-list-b1');
    wrap(serviceList, serviceCards.slice(2).concat(serviceFoot ? [serviceFoot] : []), 'flow-panel--service-list-b2');
  }

  /* Diferenciais: em celulares estreitos, a introdução acompanha apenas o primeiro cartão. */
  var difGrid = document.querySelector('.dif-grid');
  var difFirst = difGrid && difGrid.querySelector(':scope > .flow-panel--differentials-a');
  var difSecond = difGrid && difGrid.querySelector(':scope > .flow-panel--differentials-b');
  if (difFirst && difSecond) {
    var difHead = difFirst.querySelector(':scope > .sec-head');
    var difA = difFirst.querySelectorAll(':scope > .dif');
    var difB = difSecond.querySelectorAll(':scope > .dif');
    var difNodes = [difHead].concat(Array.from(difA), Array.from(difB)).filter(Boolean);
    difNodes.forEach(function (node) { difGrid.insertBefore(node, difFirst); });
    difFirst.remove();
    difSecond.remove();
    wrap(difGrid, [difHead, difNodes[1]], 'flow-panel--differentials-a');
    wrap(difGrid, [difNodes[2], difNodes[3]], 'flow-panel--differentials-b');
    wrap(difGrid, [difNodes[4]], 'flow-panel--differentials-c');
  }

  /* Frota: duas imagens por tela no máximo, sem mosaico excessivamente comprido. */
  var fleetGrid = document.querySelector('.frota__mosaic');
  var fleetSecond = fleetGrid && fleetGrid.querySelector(':scope > .flow-panel--fleet-details');
  if (fleetSecond) {
    var wide = fleetSecond.querySelector(':scope > .frota__cell--wide');
    var smalls = fleetSecond.querySelectorAll(':scope > .frota__cell--sm');
    var fleetFoot = fleetSecond.querySelector(':scope > .frota__foot');
    var fleetNodes = [wide].concat(Array.from(smalls), fleetFoot ? [fleetFoot] : []).filter(Boolean);
    fleetNodes.forEach(function (node) { fleetGrid.insertBefore(node, fleetSecond); });
    fleetSecond.remove();
    wrap(fleetGrid, [wide, smalls[0]], 'flow-panel--fleet-details-a');
    wrap(fleetGrid, [smalls[1], fleetFoot], 'flow-panel--fleet-details-b');
  }

  /* Contato: separa dados/canais da imagem de apoio para caber em telas curtas. */
  var contactIntro = document.querySelector('.contato__intro');
  if (contactIntro && !contactIntro.querySelector(':scope > .flow-panel')) {
    var introParts = [
      contactIntro.querySelector(':scope > .eyebrow'),
      contactIntro.querySelector(':scope > h2'),
      contactIntro.querySelector(':scope > .lead')
    ];
    var contactDetails = [
      contactIntro.querySelector(':scope > .contato__cards'),
      contactIntro.querySelector(':scope > .contato__note'),
      contactIntro.querySelector(':scope > .contato__photo')
    ];
    wrap(contactIntro, introParts, 'flow-panel--contact-intro');
    wrap(contactIntro, contactDetails, 'flow-panel--contact-details');
  }
})();


/* Final breakpoints for very narrow screens: keep every viewport panel readable. */
(function splitOverflowingScreens() {
  'use strict';

  function makePanel(parent, nodes, modifier) {
    var items = nodes.filter(function (node) { return node && node.parentNode === parent; });
    if (!items.length) return null;
    var box = document.createElement('div');
    box.className = 'flow-panel' + (modifier ? ' ' + modifier : '');
    box.setAttribute('data-flow-panel', '');
    parent.insertBefore(box, items[0]);
    items.forEach(function (node) { box.appendChild(node); });
    return box;
  }

  /* Company visual panel: image and facts should never compete for one phone screen. */
  var stage = document.querySelector('.empresa__stage');
  if (stage) {
    var media = stage.querySelector(':scope > .empresa__media');
    var facts = stage.querySelector(':scope > .empresa__panel');
    if (media && facts && !stage.querySelector(':scope > .flow-panel')) {
      makePanel(stage, [media], 'flow-panel--empresa-media');
      makePanel(stage, [facts], 'flow-panel--empresa-facts');
    }
  }

  /* Service cards: two cards per page; last card shares a screen with the section CTA. */
  var list = document.querySelector('.servicos__list');
  var tail = list && list.querySelector(':scope > .flow-panel--service-list-b');
  if (list && tail) {
    var cards = Array.from(tail.children).filter(function (el) { return el.classList.contains('serv-card'); });
    var foot = tail.querySelector(':scope > .servicos__foot');
    cards.concat(foot ? [foot] : []).forEach(function (node) { list.insertBefore(node, tail); });
    tail.remove();
    makePanel(list, cards.slice(0, 2), 'flow-panel--service-list-b1');
    makePanel(list, cards.slice(2, 4), 'flow-panel--service-list-b2');
    makePanel(list, cards.slice(4).concat(foot ? [foot] : []), 'flow-panel--service-list-b3');
  }

  /* Differentials: introduction + one card, then two cards, then the final card. */
  var grid = document.querySelector('.dif-grid');
  var first = grid && grid.querySelector(':scope > .flow-panel--differentials-a');
  var second = grid && grid.querySelector(':scope > .flow-panel--differentials-b');
  if (grid && first && second) {
    var head = first.querySelector(':scope > .sec-head');
    var cardsA = Array.from(first.querySelectorAll(':scope > .dif'));
    var cardsB = Array.from(second.querySelectorAll(':scope > .dif'));
    var cardsAll = cardsA.concat(cardsB);
    [head].concat(cardsAll).filter(Boolean).forEach(function (node) { grid.insertBefore(node, first); });
    first.remove();
    second.remove();
    makePanel(grid, [head, cardsAll[0]], 'flow-panel--differentials-a');
    makePanel(grid, cardsAll.slice(1, 3), 'flow-panel--differentials-b');
    makePanel(grid, cardsAll.slice(3), 'flow-panel--differentials-c');
  }

  /* Fleet: the second part of the mosaic is divided into two comfortable screens. */
  var mosaic = document.querySelector('.frota__mosaic');
  var details = mosaic && mosaic.querySelector(':scope > .flow-panel--fleet-details');
  if (mosaic && details) {
    var wide = details.querySelector(':scope > .frota__cell--wide');
    var small = Array.from(details.querySelectorAll(':scope > .frota__cell--sm'));
    var foot = details.querySelector(':scope > .frota__foot');
    [wide].concat(small, foot ? [foot] : []).filter(Boolean).forEach(function (node) {
      mosaic.insertBefore(node, details);
    });
    details.remove();
    makePanel(mosaic, [wide, small[0]], 'flow-panel--fleet-details-a');
    makePanel(mosaic, [small[1], foot], 'flow-panel--fleet-details-b');
  }

  /* Contact intro: keep the contact channels and supporting photo on the next screen. */
  var intro = document.querySelector('.contato__intro');
  if (intro && !intro.querySelector(':scope > .flow-panel')) {
    var introHeading = [
      intro.querySelector(':scope > .eyebrow'),
      intro.querySelector(':scope > h2'),
      intro.querySelector(':scope > .lead')
    ];
    var details = [
      intro.querySelector(':scope > .contato__cards'),
      intro.querySelector(':scope > .contato__note'),
      intro.querySelector(':scope > .contato__photo')
    ];
    makePanel(intro, introHeading, 'flow-panel--contact-intro');
    makePanel(intro, details, 'flow-panel--contact-details');
  }
})();


/* Quebras adicionais para tablets em paisagem (altura curta). */
(function splitFleetForTabletLandscape() {
  'use strict';
  function nestedPanel(parent, node, name) {
    if (!parent || !node || node.parentNode !== parent) return;
    var box = document.createElement('div');
    box.className = 'flow-panel ' + name;
    box.setAttribute('data-flow-panel', '');
    parent.insertBefore(box, node);
    box.appendChild(node);
  }
  var main = document.querySelector('.frota__mosaic > .flow-panel--fleet-main');
  if (main && !main.querySelector('.flow-panel--fleet-heading')) {
    nestedPanel(main, main.querySelector(':scope > .frota__head'), 'flow-panel--fleet-heading');
    nestedPanel(main, main.querySelector(':scope > .frota__cell--main'), 'flow-panel--fleet-hero-image');
  }
  var details = document.querySelector('.frota__mosaic > .flow-panel--fleet-details-a');
  if (details && !details.querySelector('.flow-panel--fleet-wide')) {
    nestedPanel(details, details.querySelector(':scope > .frota__cell--wide'), 'flow-panel--fleet-wide');
    nestedPanel(details, details.querySelector(':scope > .frota__cell--sm'), 'flow-panel--fleet-small');
  }
})();


/* Frota desktop: duas telas de apresentação, em vez de um mosaico alto. */
(function groupFleetDesktopPanels() {
  'use strict';
  var mosaic = document.querySelector('.frota__mosaic');
  if (!mosaic || mosaic.querySelector(':scope > .flow-panel--fleet-details-desktop')) return;
  var first = mosaic.querySelector(':scope > .flow-panel--fleet-details-a');
  var second = mosaic.querySelector(':scope > .flow-panel--fleet-details-b');
  if (!first || !second) return;

  var desktopGroup = document.createElement('div');
  desktopGroup.className = 'flow-panel flow-panel--fleet-details-desktop';
  desktopGroup.setAttribute('data-flow-panel', '');
  mosaic.insertBefore(desktopGroup, first);
  desktopGroup.appendChild(first);
  desktopGroup.appendChild(second);
})();


/* Desagrupa a composição desktop de frota para usar três painéis sequenciais. */
(function restoreFleetPanelSequence() {
  var mosaic = document.querySelector('.frota__mosaic');
  var combined = mosaic && mosaic.querySelector(':scope > .flow-panel--fleet-details-desktop');
  if (!mosaic || !combined) return;
  Array.from(combined.children).forEach(function (node) {
    mosaic.insertBefore(node, combined);
  });
  combined.remove();
})();
