/* =========================================================
   KING'S Company — script.js (Vanilla, sem dependências)
   Carregado no <head> sem defer: a decisão da intro acontece
   antes da primeira pintura; o restante roda no DOMContentLoaded.
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var INTRO_KEY = 'kings-intro-seen';
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.classList.add('js');

  /* ---------- Decisão da intro (antes da pintura) ---------- */
  function introSeen() {
    try { return sessionStorage.getItem(INTRO_KEY) === '1'; } catch (e) { return true; }
  }
  function markIntroSeen() {
    try { sessionStorage.setItem(INTRO_KEY, '1'); } catch (e) { /* modo privado: ignora */ }
  }
  if (!reducedMotion && !introSeen()) root.classList.add('show-intro');

  /* ---------- Utilidades ---------- */
  var brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  var pct = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function clamp(n, min, max) { return Math.min(Math.max(n, min), max); }

  /* ---------- 1. Intro ---------- */
  // onDone roda quando a intro sai de cena (ou de imediato, se não houver intro)
  function initIntro(onDone) {
    var intro = $('#intro');
    if (!intro || !root.classList.contains('show-intro')) { if (intro) intro.remove(); onDone(); return; }

    markIntroSeen();
    var done = false;
    var timer;

    // Vídeo opcional: preencha data-video="assets/intro.mp4" no HTML para usar.
    var src = intro.getAttribute('data-video');
    if (src) {
      var video = document.createElement('video');
      video.className = 'intro__video';
      video.src = src;
      video.poster = intro.getAttribute('data-poster') || '';
      video.muted = true;
      video.autoplay = true;
      video.playsInline = true;
      video.setAttribute('playsinline', '');
      video.addEventListener('ended', close);
      video.addEventListener('error', function () { video.remove(); });
      intro.insertBefore(video, intro.firstChild);
    }

    function close() {
      if (done) return;
      done = true;
      clearTimeout(timer);
      intro.classList.add('is-leaving');
      setTimeout(function () {
        root.classList.remove('show-intro');
        intro.remove();
        onDone();
      }, 750);
    }

    timer = setTimeout(close, src ? 8000 : 3200);
    $('#intro-skip').addEventListener('click', close);
    document.addEventListener('keydown', function onKey(e) {
      if (e.key === 'Escape') { close(); document.removeEventListener('keydown', onKey); }
    });
  }

  /* ---------- 2. Menu mobile ---------- */
  function initNav() {
    var toggle = $('#nav-toggle');
    var drawer = $('#nav-drawer');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      drawer.hidden = !open;
      document.body.classList.toggle('no-scroll', open);
    }

    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (mq) { if (mq.matches) setOpen(false); });

    // Link ativo conforme a seção visível
    var links = $$('.nav__links a');
    if (!('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('is-current'); });
        var link = map[entry.target.id];
        if (link) link.classList.add('is-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { io.observe(s); });
  }

  /* ---------- 3. Scroll reveal ---------- */
  function initReveal() {
    var items = $$('.reveal');
    if (reducedMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    // Escalonamento sutil entre irmãos de uma mesma grade
    items.forEach(function (el) {
      var siblings = el.parentElement ? $$(':scope > .reveal', el.parentElement) : [];
      var i = siblings.indexOf(el);
      if (i > 0) el.style.transitionDelay = Math.min(i * 70, 350) + 'ms';
      io.observe(el);
    });
  }

  /* ---------- 4. Barra de progresso de leitura ---------- */
  function initReadProgress() {
    var bar = $('#read-progress');
    if (!bar) return;
    var ticking = false;
    function update() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? clamp(window.scrollY / max, 0, 1) : 0) + ')';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- 5. Contadores ---------- */
  function initCounters() {
    var counters = $$('.counter');
    function render(el, value) {
      var pad = parseInt(el.getAttribute('data-pad') || '0', 10);
      var s = String(Math.round(value));
      while (s.length < pad) s = '0' + s;
      el.textContent = s;
    }
    function run(el) {
      var target = parseFloat(el.getAttribute('data-target')) || 0;
      if (reducedMotion || target === 0) { render(el, target); return; }
      var start = null;
      var duration = 1400;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        render(el, target * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(step);
      }
      render(el, 0);
      requestAnimationFrame(step);
    }
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        run(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { io.observe(c); });
  }

  /* ---------- 6. Calculadora de ROI ---------- */
  var VALUATION_MULTIPLE = 4; // múltiplo de referência sobre o lucro anual
  var roiState = null;

  function initROI() {
    var revText = $('#roi-revenue');
    if (!revText) return;
    var revRange = $('#roi-revenue-range');
    var marginNum = $('#roi-margin');
    var marginRange = $('#roi-margin-range');
    var leakNum = $('#roi-leak');
    var leakRange = $('#roi-leak-range');
    var out = {
      monthly: $('#out-monthly'),
      annual: $('#out-annual'),
      margin: $('#out-margin'),
      valuation: $('#out-valuation')
    };

    function fill(range) {
      var min = parseFloat(range.min), max = parseFloat(range.max), v = parseFloat(range.value);
      range.style.setProperty('--fill', ((v - min) / (max - min)) * 100 + '%');
    }
    function parseBRL(str) { return parseInt(String(str).replace(/\D/g, ''), 10) || 0; }

    function compute() {
      var revenue = parseBRL(revText.value);
      var margin = parseFloat(marginNum.value) || 0;
      var leak = clamp(parseFloat(leakNum.value) || 0, 0, 30);
      var monthly = revenue * leak / 100;
      var annual = monthly * 12;
      var newMargin = margin + leak;
      var valuation = annual * VALUATION_MULTIPLE;

      out.monthly.textContent = brl.format(monthly);
      out.annual.textContent = brl.format(annual);
      out.margin.textContent = pct.format(margin) + '% → ' + pct.format(newMargin) + '%';
      out.valuation.textContent = '+ ' + brl.format(valuation);

      roiState = { revenue: revenue, margin: margin, leak: leak, monthly: monthly, annual: annual, newMargin: newMargin, valuation: valuation };
      [revRange, marginRange, leakRange].forEach(fill);
    }

    revText.addEventListener('input', function () {
      var v = Math.min(parseBRL(revText.value), 999999999);
      revText.value = v ? brl.format(v) : '';
      revRange.value = clamp(v, revRange.min, revRange.max);
      compute();
    });
    revText.addEventListener('blur', function () { if (!revText.value) { revText.value = brl.format(0); compute(); } });
    revRange.addEventListener('input', function () { revText.value = brl.format(+revRange.value); compute(); });

    [[marginNum, marginRange], [leakNum, leakRange]].forEach(function (pair) {
      var num = pair[0], range = pair[1];
      num.addEventListener('input', function () { if (num.value !== '') range.value = num.value; compute(); });
      num.addEventListener('blur', function () {
        num.value = clamp(parseFloat(num.value) || 0, parseFloat(num.min), parseFloat(num.max));
        range.value = num.value; compute();
      });
      range.addEventListener('input', function () { num.value = range.value; compute(); });
    });

    $('#roi-form').addEventListener('submit', function (e) { e.preventDefault(); });
    $('#roi-to-form').addEventListener('click', sendSimulationToForm);
    compute();
  }

  function revenueBand(v) {
    if (v <= 30000) return 'Até R$ 30 mil';
    if (v <= 100000) return 'R$ 30 mil a R$ 100 mil';
    if (v <= 300000) return 'R$ 100 mil a R$ 300 mil';
    if (v <= 1000000) return 'R$ 300 mil a R$ 1 milhão';
    return 'Acima de R$ 1 milhão';
  }

  function sendSimulationToForm() {
    if (!roiState) return;
    var s = roiState;
    var summary =
      'Simulação de ROI (KING\'S Company)\n' +
      'Faturamento mensal: ' + brl.format(s.revenue) + '\n' +
      'Margem líquida atual: ' + pct.format(s.margin) + '%\n' +
      'Vazamento estimado: ' + pct.format(s.leak) + '%\n' +
      'Recuperação estimada: ' + brl.format(s.monthly) + '/mês | ' + brl.format(s.annual) + '/ano\n' +
      'Margem projetada: ' + pct.format(s.newMargin) + '%\n' +
      'Impacto projetado no valuation (' + VALUATION_MULTIPLE + 'x): ' + brl.format(s.valuation);

    var textarea = $('#f-simulacao');
    var band = $('#f-faturamento');
    if (textarea) textarea.value = summary;
    if (band) {
      band.value = revenueBand(s.revenue);
      band.dispatchEvent(new Event('change'));
    }
    var target = $('#diagnostico');
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    var first = $('#f-nome');
    setTimeout(function () { if (first) first.focus({ preventScroll: true }); }, reducedMotion ? 0 : 700);
    var status = $('#form-status');
    if (status) {
      status.className = 'form-status';
      status.textContent = 'Simulação anexada. Ela aparecerá na etapa 2 do formulário.';
    }
  }

  /* ---------- 7. FAQ (acordeão acessível) ---------- */
  function initFAQ() {
    $$('.faq__q').forEach(function (btn) {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (!panel) return;
      panel.hidden = false;
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(open));
        panel.classList.toggle('is-open', open);
      });
    });
  }

  /* ---------- 8. Formulário em 3 etapas ---------- */
  function maskPhone(value) {
    var d = value.replace(/\D/g, '').slice(0, 11);
    if (d.length === 0) return '';
    if (d.length <= 2) return '(' + d;
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }

  function validateField(el) {
    var v = (el.value || '').trim();
    var msg = '';
    if (el.required && !v) {
      msg = el.tagName === 'SELECT' ? 'Selecione uma opção.' : 'Campo obrigatório.';
    } else if (v && el.minLength > 0 && v.length < el.minLength) {
      msg = 'Informe ao menos ' + el.minLength + ' caracteres.';
    } else if (v && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
      msg = 'Informe um e-mail válido.';
    } else if (v && el.type === 'tel') {
      var digits = v.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 11 || /^0/.test(digits)) msg = 'Informe DDD + número, ex.: (81) 99999-9999.';
      else if (digits.length === 11 && digits.charAt(2) !== '9') msg = 'Celular deve começar com 9 após o DDD.';
    }
    var field = el.closest('.field');
    var err = document.getElementById(el.id + '-err');
    if (field) {
      field.classList.toggle('is-invalid', !!msg);
      field.classList.toggle('is-valid', !msg && !!v);
    }
    if (err) err.textContent = msg;
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }

  function initForm() {
    var form = $('#lead-form');
    if (!form) return;
    var steps = $$('.form-step', form);
    var prev = $('#form-prev');
    var next = $('#form-next');
    var submit = $('#form-submit');
    var bar = $('#form-progress');
    var label = $('#form-step-label');
    var status = $('#form-status');
    var current = 0;

    function fieldsOf(step) { return $$('input:not([type=hidden]):not([name=bot-field]), select, textarea', step).filter(function (el) { return !el.readOnly; }); }

    function show(i) {
      current = i;
      steps.forEach(function (s, idx) {
        s.classList.toggle('is-active', idx === i);
      });
      prev.hidden = i === 0;
      next.hidden = i === steps.length - 1;
      submit.hidden = i !== steps.length - 1;
      bar.style.width = ((i + 1) / steps.length) * 100 + '%';
      label.textContent = 'Etapa ' + (i + 1) + ' de ' + steps.length;
    }

    function validateStep(i) {
      var ok = true, firstBad = null;
      fieldsOf(steps[i]).forEach(function (el) {
        el.dataset.touched = '1';
        if (!validateField(el)) { ok = false; if (!firstBad) firstBad = el; }
      });
      if (firstBad) firstBad.focus();
      return ok;
    }

    // Validação em tempo real (após o primeiro contato com o campo)
    fieldsOf(form).forEach(function (el) {
      el.addEventListener('blur', function () { if (el.value) el.dataset.touched = '1'; if (el.dataset.touched) validateField(el); });
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', function () { if (el.dataset.touched) validateField(el); });
    });

    var phone = $('#f-whatsapp');
    phone.addEventListener('input', function () { phone.value = maskPhone(phone.value); });

    next.addEventListener('click', function () {
      if (!validateStep(current)) return;
      show(current + 1);
      var first = fieldsOf(steps[current])[0];
      if (first) first.focus();
    });
    prev.addEventListener('click', function () { show(current - 1); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (current < steps.length - 1) { next.click(); return; }
      for (var i = 0; i < steps.length; i++) {
        if (!validateStep(i)) { show(i); validateStep(i); return; }
      }

      // Honeypot: bots recebem "sucesso" sem envio real
      if (form.elements['bot-field'].value) { onSuccess(); return; }

      var data = new FormData(form);
      var endpoint = (form.getAttribute('data-endpoint') || '').trim();
      var request;

      if (endpoint) {
        // Endpoint externo (JSON). Lembre de liberar o domínio em connect-src no CSP (_headers).
        var payload = {};
        data.forEach(function (v, k) { if (k !== 'bot-field' && k !== 'form-name') payload[k] = v; });
        payload.origem = 'site-institucional';
        payload.enviado_em = new Date().toISOString();
        request = fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        // Netlify Forms
        request = fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(data).toString()
        });
      }

      submit.disabled = true;
      submit.textContent = 'Enviando...';
      status.className = 'form-status';
      status.textContent = '';

      request.then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        onSuccess();
      }).catch(function () {
        status.className = 'form-status is-error';
        status.textContent = 'Não foi possível enviar agora. Verifique sua conexão e tente novamente em instantes.';
        status.focus();
      }).then(function () {
        submit.disabled = false;
        submit.textContent = 'Enviar solicitação';
      });
    });

    function onSuccess() {
      form.reset();
      fieldsOf(form).forEach(function (el) {
        delete el.dataset.touched;
        el.removeAttribute('aria-invalid');
        var f = el.closest('.field');
        if (f) f.classList.remove('is-valid', 'is-invalid');
      });
      $('#f-simulacao').value = '';
      show(0);
      status.className = 'form-status is-success';
      status.textContent = 'Solicitação recebida. Nossa equipe retornará em até um dia útil, no período indicado. Obrigado pela confiança.';
      status.focus();
    }

    show(0);
  }

  /* ---------- Inicialização ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    initIntro(initReveal);
    initNav();
    initReadProgress();
    initCounters();
    initROI();
    initFAQ();
    initForm();
    var year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());
  });
})();
