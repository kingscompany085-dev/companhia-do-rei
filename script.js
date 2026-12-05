{
  const $ = (s) => document.querySelector(s);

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

  // Gráfico de caixa da folha de exemplo (R$ mil)
  const months = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const cash = [118, 92, 63, 41, 58, 74, 88, 101, 123, 139, 160, 182];
  const fig = $('#cash');
  const draw = () => {
    const W = fig.clientWidth, H = fig.clientHeight, padB = 24, padT = 8;
    const max = 200, x = (i) => (i / (cash.length - 1)) * W, y = (v) => padT + (1 - v / max) * (H - padB - padT);
    const pts = cash.map((v, i) => [x(i), y(v)]);
    // curva suave (Catmull-Rom → Bézier)
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
    }
    const grid = [50, 100, 150].map((v) => `<line x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)"/>`).join('');
    const step = W < 420 ? 3 : 1;
    const labels = months.map((m, i) => i % step ? '' :
      `<text style="fill:var(--muted);font-family:var(--mono)" x="${x(i)}" y="${H - 4}" text-anchor="${i === 0 ? 'start' : i === 11 ? 'end' : 'middle'}" font-size="11">${m}</text>`).join('');
    const low = pts[3], last = pts[11];
    fig.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${grid}
      <path class="area" d="${d} L${W},${H - padB} L0,${H - padB} Z" style="fill:var(--ink)" opacity=".05"/>
      <path class="line" pathLength="1" d="${d}" fill="none" style="stroke:var(--ink)" stroke-width="1.75"/>
      <circle class="dot dot-low" style="fill:var(--card);stroke:var(--accent)" cx="${low[0]}" cy="${low[1]}" r="4" stroke-width="1.75"/>
      <text class="tag" style="fill:var(--accent-ink);font-family:var(--mono)" x="${low[0] + 8}" y="${low[1] + 16}" font-size="11">R$ 41 mil</text>
      <circle class="dot dot-last" cx="${last[0]}" cy="${last[1]}" r="4" style="fill:var(--ink)"/>
      ${labels}</svg>`;
  };
  const motion = matchMedia('(prefers-reduced-motion: no-preference)').matches;
  if (motion) {
    fig.classList.add('anim');
    setTimeout(() => fig.classList.remove('anim'), 2600); // redesenhos depois disso não repetem a animação

    // Saldo sobe junto com a linha
    const saldo = $('#saldo'), t0 = performance.now() + 450, dur = 1600;
    const tick = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / dur)), e = 1 - Math.pow(1 - p, 3);
      saldo.textContent = `R$ ${Math.round(41 + (182 - 41) * e)} mil`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    // Seções aparecem ao rolar
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('.reveal, .reveal-list').forEach((el) => io.observe(el));
  } else {
    document.documentElement.classList.remove('js');
  }
  const ro = new ResizeObserver(draw);
  ro.observe(fig);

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
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'Enviando';
    status.textContent = '';
    try {
      const res = await fetch(form.dataset.endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = 'Recebemos sua mensagem. Vamos responder em breve para marcar a conversa.';
    } catch {
      status.textContent = 'Não foi possível enviar agora. Tente de novo em alguns minutos.';
    } finally {
      btn.disabled = false; btn.textContent = 'Enviar';
    }
  });
}
