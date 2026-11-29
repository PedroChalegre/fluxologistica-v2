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
    var revealGroups = new Map();

    function revealGroup(target) {
      (revealGroups.get(target) || [target]).forEach(function (el) {
        el.classList.add('is-in');
      });
      revealObserver.unobserve(target);
      revealGroups.delete(target);
    }

    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var rect = entry.target.getBoundingClientRect();
        if (entry.isIntersecting || (rect.top < window.innerHeight && rect.bottom > 0)) {
          revealGroup(entry.target);
        }
      });
    }, { threshold: 0.02, rootMargin: '0px 0px -16px 0px' });

    revealItems.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add('is-in');
      } else {
        var observerTarget = el.getAttribute('data-reveal') === 'clip' && el.parentElement ? el.parentElement : el;
        if (!revealGroups.has(observerTarget)) revealGroups.set(observerTarget, []);
        revealGroups.get(observerTarget).push(el);
        revealObserver.observe(observerTarget);
      }
    });

    var revealFrame = false;
    function revealVisibleGroups() {
      revealFrame = false;
      revealGroups.forEach(function (els, target) {
        var rect = target.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) revealGroup(target);
      });
    }
    function requestReveal() {
      if (revealFrame) return;
      revealFrame = true;
      window.requestAnimationFrame(revealVisibleGroups);
    }
    window.addEventListener('scroll', requestReveal, { passive: true });
    window.addEventListener('resize', requestReveal);
    requestReveal();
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
    if (document.documentElement.dataset.v2Scrollspy === 'true') return;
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

    var municipios = window.FLUXO_MUNICIPIOS || {};

    function normalizeText(value) {
      return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
    }

    function ufInput(name) { return form.querySelector('#f-uf-' + name); }
    function cityInput(name) { return form.querySelector('[name="' + name + '"]'); }
    function cityList(name) { return form.querySelector('#f-cidades-' + name); }

    function updateCityList(name) {
      var list = cityList(name);
      var uf = ufInput(name);
      if (!list || !uf) return;
      list.innerHTML = '';
      (municipios[uf.value] || []).forEach(function (city) {
        var option = document.createElement('option');
        option.value = city;
        list.appendChild(option);
      });
    }

    function locationValue(name) {
      var city = cityInput(name);
      var uf = ufInput(name);
      var cityName = city ? city.value.trim() : '';
      var state = uf ? uf.value : '';
      return cityName && state ? cityName + ' / ' + state : cityName;
    }

    ['origem', 'destino'].forEach(function (name) {
      var uf = ufInput(name);
      var city = cityInput(name);
      if (!uf || !city) return;
      city.disabled = true;
      uf.addEventListener('change', function () {
        city.value = '';
        updateCityList(name);
        city.disabled = !uf.value;
        city.placeholder = uf.value ? 'Digite ou selecione a cidade' : 'Selecione a UF';
        if (fieldWrapper(city).classList.contains('is-invalid')) validateField(name);
      });
      updateCityList(name);
    });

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
        var uf = ufInput('origem');
        if (!uf || !uf.value) return 'Selecione o estado de origem.';
        if (!v.trim()) return 'Informe a cidade de origem.';
        var cities = municipios[uf.value];
        if (cities && !cities.some(function (city) { return normalizeText(city) === normalizeText(v); })) {
          return 'Selecione uma cidade válida de ' + uf.value + '.';
        }
        return '';
      },
      destino: function (v) {
        var uf = ufInput('destino');
        if (!uf || !uf.value) return 'Selecione o estado de destino.';
        if (!v.trim()) return 'Informe a cidade de destino.';
        var cities = municipios[uf.value];
        if (cities && !cities.some(function (city) { return normalizeText(city) === normalizeText(v); })) {
          return 'Selecione uma cidade válida de ' + uf.value + '.';
        }
        return '';
      }
    };

    function fieldWrapper(el) { return el.closest('.field'); }

    function setError(name, message) {
      var input = form.querySelector('[name="' + name + '"]');
      if (!input) return;
      var wrap = fieldWrapper(input);
      var error = wrap ? wrap.querySelector('.field__error') : null;
      var uf = name === 'origem' || name === 'destino' ? ufInput(name) : null;
      if (message) {
        wrap.classList.add('is-invalid');
        wrap.classList.remove('is-valid');
        input.setAttribute('aria-invalid', 'true');
        if (uf) {
          if (uf.value) uf.removeAttribute('aria-invalid');
          else uf.setAttribute('aria-invalid', 'true');
        }
        if (error) error.textContent = message;
      } else {
        wrap.classList.remove('is-invalid');
        input.removeAttribute('aria-invalid');
        if (uf) uf.removeAttribute('aria-invalid');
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

    form.isFieldValid = function (name) {
      var input = form.querySelector('[name="' + name + '"]');
      return Boolean(input && rules[name] && !rules[name](input.value));
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var nomes = Object.keys(rules);
      var primeiroInvalido = null;

      nomes.forEach(function (name) {
        var ok = validateField(name);
        if (!ok && !primeiroInvalido) {
          var uf = name === 'origem' || name === 'destino' ? ufInput(name) : null;
          primeiroInvalido = uf && !uf.value ? uf : form.querySelector('[name="' + name + '"]');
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
        origem: locationValue('origem'),
        destino: locationValue('destino'),
        mensagem: (fd.get('mensagem') || '').toString().trim()
      };

      var numero = form.getAttribute('data-wa') || '5581983483187';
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
