{
  const $ = (s, r = document) => r.querySelector(s);
  const motion = matchMedia('(prefers-reduced-motion: no-preference)').matches;
  if (!motion) document.documentElement.classList.remove('js');

  // Menu no celular
  const toggle = $('.nav__toggle'), menu = $('#menu');
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) { menu.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
  });

  $('#ano').textContent = new Date().getFullYear();
  $('#data').textContent = new Date().toLocaleDateString('pt-BR');

  // Gráficos de exemplo das folhas (valores em R$ mil)
  const charts = {
    emp: { labels: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
      data: [118, 92, 63, 41, 58, 74, 88, 101, 123, 139, 160, 182], max: 200, mark: 3, tag: 'R$ 41 mil', grid: [50, 100, 150] },
    pes: { labels: ['38 anos', '', '', '', '', '43', '', '', '', '', '48', '', '', '', '', '53', '', '', '', '', '58'],
      data: [180, 216, 253, 292, 333, 375, 420, 466, 515, 566, 619, 674, 732, 793, 856, 922, 991, 1063, 1139, 1218, 1300], max: 1400, goal: 1200, tag: 'meta R$ 1,2 mi', grid: [400, 800] },
  };
  const svg = (fig) => {
    const c = charts[fig.dataset.chart], W = fig.clientWidth, H = fig.clientHeight, padB = 24, padT = 8;
    if (!W) return;
    const n = c.data.length, x = (i) => (i / (n - 1)) * W, y = (v) => padT + (1 - v / c.max) * (H - padB - padT);
    const pts = c.data.map((v, i) => [x(i), y(v)]);
    let d = `M${pts[0][0]},${pts[0][1]}`; // curva suave (Catmull-Rom → Bézier)
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
    }
    const grid = c.grid.map((v) => `<line x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)"/>`).join('');
    const every = c.labels.length > 12 ? 1 : W < 420 ? 3 : 1;
    const labels = c.labels.map((m, i) => !m || i % every ? '' :
      `<text style="fill:var(--muted);font-family:var(--mono)" x="${x(i)}" y="${H - 4}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}" font-size="11">${m}</text>`).join('');
    const last = pts[n - 1];
    let extra = '';
    if (c.goal != null) {
      const gy = y(c.goal);
      extra = `<line class="goal" x1="0" x2="${W}" y1="${gy}" y2="${gy}" style="stroke:var(--muted)" stroke-dasharray="4 4"/>
        <text class="tag" style="fill:var(--muted);font-family:var(--mono)" x="0" y="${gy - 8}" font-size="11">${c.tag}</text>
        <circle class="dot" style="fill:var(--accent)" cx="${last[0]}" cy="${last[1]}" r="4.5"/>`;
    } else {
      const m = pts[c.mark];
      extra = `<circle class="dot" style="fill:var(--card);stroke:var(--accent)" cx="${m[0]}" cy="${m[1]}" r="4" stroke-width="1.75"/>
        <text class="tag" style="fill:var(--accent-ink);font-family:var(--mono)" x="${m[0] + 8}" y="${m[1] + 16}" font-size="11">${c.tag}</text>
        <circle class="dot" style="fill:var(--tone)" cx="${last[0]}" cy="${last[1]}" r="4"/>`;
    }
    fig.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${grid}
      <path class="area" d="${d} L${W},${H - padB} L0,${H - padB} Z" style="fill:var(--tone)" opacity=".08"/>
      <path class="line" pathLength="1" d="${d}" fill="none" style="stroke:var(--tone)" stroke-width="2"/>
      ${extra}${labels}</svg>`;
  };
  const ro = new ResizeObserver((es) => es.forEach((e) => svg(e.target)));
  document.querySelectorAll('.fig').forEach((f) => ro.observe(f));

  // Primeira vez que um painel aparece: linha se desenha e o número sobe
  const played = new Set();
  const play = (panel) => {
    if (!motion || played.has(panel)) return;
    played.add(panel);
    const fig = $('.fig', panel), num = $('[data-count]', panel);
    fig.classList.add('anim');
    setTimeout(() => fig.classList.remove('anim'), 2400); // redesenhos depois disso não repetem a animação
    const [a, b] = num.dataset.count.split(',').map(Number), mi = num.dataset.fmt === 'mi', final = num.textContent;
    const t0 = performance.now() + 300, dur = 1600;
    const tick = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / dur)), v = a + (b - a) * (1 - Math.pow(1 - p, 3));
      num.textContent = p < 1 ? (mi ? `R$ ${v.toFixed(2).replace('.', ',')} mi` : `R$ ${Math.round(v)} mil`) : final;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  // Abas Empresa / Pessoal
  const tabs = [...document.querySelectorAll('[role=tab]')];
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    play(document.getElementById(tab.getAttribute('aria-controls')));
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (k) { const n = tabs[(i + k + tabs.length) % tabs.length]; select(n); n.focus(); }
    });
  });
  play($('#p-emp'));

  // Seções aparecem ao rolar
  if (motion) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('.reveal, .reveal-list').forEach((el) => io.observe(el));
  }

  // Formulário
  const form = $('#lead'), status = $('#status');
  const rules = {
    'f-nome': (v) => v.length >= 2 || 'Informe seu nome',
    'f-whats': (v) => v.replace(/\D/g, '').length >= 10 || 'Informe um WhatsApp com DDD',
    'f-email': (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Informe um e-mail válido',
  };
  const check = (id) => {
    const el = document.getElementById(id), res = rules[id](el.value.trim()), err = document.getElementById(id + '-err');
    const ok = res === true;
    el.setAttribute('aria-invalid', !ok);
    if (ok) el.removeAttribute('aria-describedby'); else el.setAttribute('aria-describedby', id + '-err');
    err.textContent = ok ? '' : res;
    return ok;
  };
  Object.keys(rules).forEach((id) => document.getElementById(id).addEventListener('blur', () => check(id)));

  const phone = $('#f-whats');
  phone.addEventListener('input', () => {
    const d = phone.value.replace(/\D/g, '').slice(0, 11);
    phone.value = d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bad = Object.keys(rules).filter((id) => !check(id));
    if (bad.length) { document.getElementById(bad[0]).focus(); return; }
    const btn = $('button[type=submit]', form);
    btn.disabled = true; btn.textContent = 'Enviando';
    status.textContent = '';
    try {
      const res = await fetch(form.dataset.endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = 'Recebemos sua ficha. Vamos responder em breve para marcar a conversa.';
    } catch {
      status.textContent = 'Não foi possível enviar agora. Tente de novo em alguns minutos.';
    } finally {
      btn.disabled = false; btn.textContent = 'Enviar ficha';
    }
  });
}
