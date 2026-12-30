/* Inicio de bolsillos.app, en español y en inglés.
   Las ofertas y la invitación van en su propio bloque: si algo falla en las animaciones, estas siguen funcionando. */
{
  /* Ofertas de lanzamiento: se ven solo las que todavía tienen cupo */
  const CUPOS = 'https://nikexrzipcotlqsiomob.supabase.co/rest/v1/cohort_status?select=*';
  /* Llave pública: protegida por RLS, solo lee la vista cohort_status */
  const LLAVE =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5pa2V4cnppcGNvdGxxc2lvbW9iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM3ODg1NDAsImV4cCI6MjA4OTM2NDU0MH0.wUodUEEii1Oj1PBTHG_AhUpNq-L3uex2Ob7PZPpN350';
  const ofertas = document.getElementById('cohort-offers');
  fetch(CUPOS, { headers: { apikey: LLAVE, Authorization: 'Bearer ' + LLAVE, Accept: 'application/json' } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((filas) => {
      for (const c of filas) {
        const et = [...ofertas.querySelectorAll('[data-cohort]')].find((e) => e.dataset.cohort === c.slug);
        if (!et || !(c.remaining > 0)) continue;
        et.querySelector('[data-remaining]').textContent = c.remaining;
        if (c.cap > 0) et.querySelector('[data-cap]').textContent = c.cap;
        et.hidden = false;
        ofertas.hidden = false;
      }
    })
    .catch(() => {
      /* sin respuesta, las ofertas quedan ocultas */
    });

  /* Invitación de un amigo: ?ref=BOLSI-XXXX. El código no se muestra porque la app de Apple no tiene dónde escribirlo */
  const ref = new URLSearchParams(location.search).get('ref') || '';
  if (/^BOLSI-[A-Z0-9]{4,}$/i.test(ref)) {
    const invita = document.getElementById('invita');
    invita.hidden = false;
    invita.querySelector('button').onclick = () => {
      invita.hidden = true;
    };
  }

  /* El formulario de Android lo pone Sender. Si no llega (por ejemplo, lo frena un bloqueador), queda la línea para escribirnos */
  const forma = document.querySelector('.sender-form-field'),
    sinforma = document.getElementById('sinforma');
  sinforma.hidden = true;
  addEventListener('load', () =>
    setTimeout(() => {
      sinforma.hidden = forma.childElementCount > 0;
    }, 5000),
  );
}

{
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)],
    raiz = document.documentElement;
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches,
    ancho = matchMedia('(min-width:901px) and (min-height:561px)'),
    bajo = matchMedia('(max-height:560px)');
  const L = raiz.lang === 'en' ? 'en' : 'es',
    IMAGENES = new URL('../images/jean/', document.currentScript.src).href;
  const dinero = (u) => {
    const n = Math.round(Math.abs(u) * (L === 'es' ? 1000 : 1));
    return (u < 0 ? '-' : '') + '$' + String(n).replace(/\B(?=(\d{3})+$)/g, L === 'es' ? '.' : ',');
  };
  const espera = (ms) => new Promise((r) => setTimeout(r, quieto ? 0 : ms));
  const alVer = (el, fn, o) => {
    const v = new IntersectionObserver((e) => {
      if (e.some((x) => x.isIntersecting)) {
        v.disconnect();
        fn();
      }
    }, o);
    v.observe(el);
  };

  /* Textos que cambian. Los fijos están en index.html y en/index.html */
  const DICE = {
    es: {
      ini: ['Te pagaron $2.400.000 y ya le diste un bolsillo a cada peso.', '¿Qué quieres comprar?', 'Toca una etiqueta.'],
      q: {
        tenis: '¿Me alcanza para unos tenis de $200.000?',
        mercado: '¿Me alcanza para un mercado de $650.000?',
        viaje: '¿Me alcanza para un viaje de $1.500.000?',
      },
      tenis: (a, b) => ['Sí, te alcanza.', `En Disfrutar tenías ${a}. Te\u00a0quedan\u00a0${b}.`],
      casi: ['Casi. Te\u00a0faltan\u00a0$50.000.', 'Puedes pasarlos de Disfrutar.'],
      mercado: ['Ahora sí te alcanza.', 'Pasaste $50.000 de Disfrutar. Cambiar el plan está bien.'],
      no: (a) => ['Este mes no.', `En Disfrutar quedan ${a}. Arriendo y mercado van primero.`],
      falta: (v, f) => ['Todavía no, pero ya vas.', `En Viajes van ${v}. Te\u00a0faltan\u00a0${f}.`],
      viaje: ['Sí, te alcanza.', 'Los $1.500.000 estaban completos. Buen viaje.'],
      ya: {
        tenis: ['Esos ya son tuyos.', 'Los pagaste con lo que había en Disfrutar.'],
        mercado: ['El mercado ya está pago.', 'Salió de Mercado, con $50.000 que pasaste de Disfrutar.'],
        viaje: ['El viaje ya está pago.', 'Solo falta hacer la maleta.'],
      },
      pago: (t, v, ya, f) => [
        t < 2400
          ? `Al otro mes cobraste menos: ${dinero(t)}.`
          : t > 2400
            ? `Luego te fue mejor: ${dinero(t)}.`
            : `Te pagaron otros ${dinero(t)}.`,
        ya ? 'Ya te alcanza para el viaje.' : t < 2400 ? 'El viaje espera.' : `Viajes va en ${v}.`,
        ya
          ? `En Viajes hay ${v}.`
          : t < 2400
            ? `Arriendo y mercado van primero. Viajes sigue en\u00a0${v}.`
            : t > 2400
              ? 'Cuando llega más, el viaje avanza más.'
              : `Te faltan ${f} para el viaje.`,
      ],
      bol: [
        () => ['Arriendo', 'Ese no se toca.', 'El arriendo ya está separado.'],
        (v, n) => ['Mercado', `Quedan ${v}.`, n ? 'Es lo que hay para el mercado del mes.' : 'Ya hiciste el mercado de este mes.'],
        (v, n) => (n ? ['Viajes', `Van ${v}.`, 'El viaje cuesta $1.500.000.'] : ['Viajes', `Quedan ${v}.`, 'El viaje ya está pago.']),
        (v, n) => ['Disfrutar', `Quedan ${v}.`, n ? 'Son para disfrutar. Sin culpa.' : 'El arriendo y el mercado van primero.'],
      ],
    },
    en: {
      ini: ['You got paid $2,400 and gave every dollar a place.', 'What do you want to buy?', 'Tap a price tag.'],
      q: { tenis: 'Can I afford $200 sneakers?', mercado: 'Can I afford $650 in groceries?', viaje: 'Can I afford a $1,500 trip?' },
      tenis: (a, b) => ['Yes, you can.', `You had ${a} in Fun. You\u00a0have\u00a0${b}\u00a0left.`],
      casi: ['Almost. You’re\u00a0$50\u00a0short.', 'You can move it from Fun.'],
      mercado: ['Now you can.', 'You moved $50 from Fun. Plans change. That’s fine.'],
      no: (a) => ['Not this month.', `Fun has ${a} left. Rent and groceries come first.`],
      falta: (v, f) => ['Not yet, but you will.', `There’s ${v} in Travel. ${f}\u00a0to\u00a0go.`],
      viaje: ['Yes, you can.', 'All $1,500 was there. Have a great trip.'],
      ya: {
        tenis: ['Those are already yours.', 'You paid with what you had in Fun.'],
        mercado: ['Groceries are covered.', 'It came from Groceries, plus $50 you moved from Fun.'],
        viaje: ['The trip is paid for.', 'All that’s left is packing.'],
      },
      pago: (t, v, ya, f) => [
        t < 2400
          ? `Next month was slower: ${dinero(t)}.`
          : t > 2400
            ? `Then a better one: ${dinero(t)}.`
            : `You got paid another ${dinero(t)}.`,
        ya ? 'You can afford the trip now.' : t < 2400 ? 'The trip can wait.' : `Travel is at ${v}.`,
        ya
          ? `There’s ${v} in Travel.`
          : t < 2400
            ? `Rent and groceries come first. Travel stays at\u00a0${v}.`
            : t > 2400
              ? 'When more comes in, the trip moves faster.'
              : `${f} to go for the trip.`,
      ],
      bol: [
        () => ['Rent', 'That one’s off-limits.', 'Rent is already set aside.'],
        (v, n) => ['Groceries', `${v} left.`, n ? 'That’s what you have for groceries this month.' : 'You’ve done this month’s groceries.'],
        (v, n) => (n ? ['Travel', `${v} so far.`, 'The trip costs $1,500.'] : ['Travel', `${v} left.`, 'The trip is already paid for.']),
        (v, n) => ['Fun', `${v} left.`, n ? 'It’s yours to enjoy. No guilt.' : 'Rent and groceries come first.'],
      ],
    },
  };

  /* Etiquetas que se mecen */
  const mecen = $$('.colgante').map((el) => ({ el, a: 0, v: 0, k: el.classList.contains('plan') ? 26 : 52 }));
  const empuja = (el, v) => {
    const c = mecen.find((c) => c.el === el);
    if (c && !quieto) {
      c.v += v;
      arranca();
    }
  };
  mecen.forEach((c) =>
    c.el.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') empuja(c.el, Math.max(-46, Math.min(46, (e.movementX || 3) * 6)));
    }),
  );

  /* Monedas */
  const hero = $('.hero'),
    lienzo = [$('#atras'), $('#adelante')],
    pincel = lienzo.map((c) => c.getContext('2d')),
    cajas = $$('#fila .bol'),
    etiq = Object.fromEntries($$('.etiquetas .precio').map((e) => [e.dataset.c, e]));
  const ORO = 100,
    PLATA = 50,
    CELDA = 108,
    hojas = document.createElement('canvas'),
    origen = new Image();
  let listas = false,
    monedas = [],
    G = [],
    dpr = 1,
    cola = null,
    curso = '';
  origen.onload = () => {
    hojas.width = CELDA * 16;
    hojas.height = CELDA * 2;
    const c = hojas.getContext('2d');
    c.shadowColor = 'rgba(3,10,28,.6)';
    c.shadowBlur = 9;
    c.shadowOffsetY = 4;
    for (let f = 0; f < 2; f++)
      for (let i = 0; i < 16; i++) c.drawImage(origen, i * 88, f * 88, 88, 88, i * CELDA + 10, f * CELDA + 7, 88, 88);
    listas = true;
    pinta();
  };
  origen.src = IMAGENES + 'monedas.webp';
  const B = [1200, 600, 300, 300].map((v) => ({ v, ve: v, m: [] }));
  let pagos = 1,
    hecho = {},
    ocupado = false;
  const letrero = (i) => {
    $('b', cajas[i]).textContent = dinero(B[i].ve);
  };
  function mide() {
    const h = hero.getBoundingClientRect(),
      w = hero.clientWidth,
      a = hero.clientHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    lienzo.forEach((c) => {
      const W = Math.round(w * dpr),
        A = Math.round(a * dpr);
      if (c.width !== W || c.height !== A) {
        c.width = W;
        c.height = A;
        c.style.width = w + 'px';
        c.style.height = a + 'px';
      }
    });
    G = cajas.map((c) => {
      const r = $('img', c).getBoundingClientRect(),
        an = r.width > r.height * 1.6;
      return {
        x: r.left - h.left + r.width / 2,
        y: r.top - h.top,
        w: r.width,
        al: r.height,
        an,
        D: r.width * (an ? 0.0535 : 0.16),
        boca: r.top - h.top + r.height * 0.135,
      };
    });
  }
  function lugar(b, i, n) {
    const g = G[b],
      D = g.D,
      FILAS = g.an ? [9, 8, 7, 6, 5] : [5, 4, 3, 2, 1];
    let f = 0,
      k = i,
      q = n,
      filas = 1;
    while (f < 4 && k >= FILAS[f]) k -= FILAS[f++];
    while (filas < 5 && q > FILAS[filas - 1]) q -= FILAS[filas++ - 1];
    let antes = 0;
    for (let j = 0; j < f; j++) antes += FILAS[j];
    const en = Math.min(FILAS[f], n - antes);
    return {
      x: g.x + (k - (en - 1) / 2) * D * 0.99 + (((i * 7) % 3) - 1) * D * 0.035,
      y: g.boca - D * 0.12 + Math.max(0, filas - 2.5) * D * 0.8 - f * D * 0.8 + (((i * 5) % 3) - 1) * D * 0.03,
    };
  }
  const ordena = (b) =>
    B[b].m.forEach((m, i) => {
      m.i = i;
      m.b = b;
    });
  const azar = (a, b) => a + Math.random() * (b - a);
  function nueva(b, val) {
    const m = {
      b,
      val,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      t: 0,
      w: 0,
      t0: azar(0, 0.09),
      r: azar(-0.45, 0.45),
      o: 1,
      s: 1,
      modo: 'quieta',
      capa: 0,
      ret: 0,
    };
    B[b].m.push(m);
    monedas.push(m);
    ordena(b);
    return m;
  }
  function cae(b, val, ret) {
    const m = nueva(b, val),
      g = G[b];
    m.modo = 'cae';
    m.ret = ret;
    m.x = g.x + azar(-0.3, 0.3) * g.w;
    m.y = Math.max(-40, g.boca - (ancho.matches ? 600 : 300)) - azar(0, 40);
    m.t = azar(0, 6);
    m.w = azar(9, 15) * (Math.random() < 0.5 ? -1 : 1);
    return m;
  }
  function cuadro(m) {
    const p = Math.PI,
      a = ((m.t % p) + p) % p;
    return Math.round((a / p) * 16) % 16;
  }
  function dibuja(m) {
    if (m.ret > 0) return;
    const c = pincel[m.capa],
      D = (G[m.b].D * m.s * CELDA) / 80,
      q = Math.cos(m.r) * dpr,
      s = Math.sin(m.r) * dpr;
    c.globalAlpha = m.o;
    c.setTransform(q, s, -s, q, m.x * dpr, m.y * dpr);
    c.drawImage(hojas, cuadro(m) * CELDA, m.val === ORO ? 0 : CELDA, CELDA, CELDA, -D / 2, -D / 2 + D * 0.03, D, D);
  }
  function pinta() {
    if (!listas) return;
    pincel.forEach((c, i) => {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, lienzo[i].width, lienzo[i].height);
    });
    for (let i = monedas.length; i--;) dibuja(monedas[i]);
  }
  const suave = (k) => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2);
  function mueve(m, dt) {
    if (m.ret > 0) {
      m.ret -= dt;
      if (m.ret <= 0 && m.sale) m.sale();
      return true;
    }
    if (m.modo === 'cae') {
      const l = lugar(m.b, m.i, B[m.b].m.length);
      m.vy += 3000 * dt;
      m.y += m.vy * dt;
      m.x += (l.x - m.x) * Math.min(1, dt * 6);
      m.t += m.w * dt;
      if (m.y >= l.y && m.vy > 0) {
        if (!m.toco) {
          m.toco = 1;
          B[m.b].ve += m.val;
          letrero(m.b);
          for (const o of B[m.b].m) if (o !== m && o.modo === 'quieta') o.vy -= azar(20, 70);
          cajas[m.b].animate([{ translate: '0 0' }, { translate: '0 2.5px' }, { translate: '0 0' }], { duration: 170 });
        }
        m.y = l.y;
        m.vy *= -0.32;
        m.w *= 0.35;
        if (Math.abs(m.vy) < 110) {
          m.modo = 'quieta';
          m.vy = 0;
          m.t = ((m.t % Math.PI) + Math.PI) % Math.PI;
          if (m.t > Math.PI / 2) m.t -= Math.PI;
        }
      }
      return true;
    }
    if (m.modo === 'quieta') {
      const l = lugar(m.b, m.i, B[m.b].m.length);
      m.vx += ((l.x - m.x) * 240 - m.vx * 26) * dt;
      m.vy += ((l.y - m.y) * 420 - m.vy * 20) * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.t += (m.t0 - m.t) * Math.min(1, dt * 9);
      if (Math.abs(l.x - m.x) + Math.abs(l.y - m.y) < 0.25 && Math.abs(m.vx) + Math.abs(m.vy) < 4 && Math.abs(m.t0 - m.t) < 0.02) {
        m.x = l.x;
        m.y = l.y;
        m.vx = m.vy = 0;
        return false;
      }
      return true;
    }
    if (m.modo === 'hunde') {
      m.y += G[m.b].D * 7 * dt;
      if (m.y > G[m.b].boca + G[m.b].D * 1.6) m.fuera = 1;
      return true;
    }
    if (m.modo === 'vuela') {
      m.k = Math.min(1, m.k + dt / m.T);
      const e = suave(m.k),
        p = m.a();
      m.x = m.x0 + (p.x - m.x0) * e;
      m.y = m.y0 + (p.y - m.y0) * e - m.arco * 4 * e * (1 - e);
      m.t += m.w * dt;
      const dentro = (m.k < 0.5 && m.y > G[m.b].boca - m.D * 0.62) || (m.aB != null && m.k > 0.5 && m.y > G[m.aB].boca - m.D * 0.62);
      m.capa = dentro ? 0 : 1;
      if (m.aB == null && m.k > 0.86) {
        m.s = 1 - (m.k - 0.86) * 3.2;
        m.o = 1 - (m.k - 0.86) * 5;
      }
      if (m.k === 1) {
        m.capa = 0;
        m.fin();
      }
      return true;
    }
    return false;
  }
  let antes = 0,
    rueda = 0;
  function arranca() {
    if (!rueda) {
      antes = performance.now();
      rueda = requestAnimationFrame(bucle);
    }
  }
  function bucle(t) {
    const dt = Math.min(0.032, (t - antes) / 1000 || 0.016);
    antes = t;
    let sigue = false,
      mon = false;
    for (const m of monedas) if (mueve(m, dt)) mon = true;
    if (monedas.some((m) => m.fuera)) monedas = monedas.filter((m) => !m.fuera);
    if (mon) pinta();
    for (const c of mecen)
      if (c.a || c.v) {
        c.v += (-c.a * c.k - c.v * 1.7) * dt;
        c.a += c.v * dt;
        if (Math.abs(c.a) < 0.03 && Math.abs(c.v) < 0.3) c.a = c.v = 0;
        else sigue = true;
        c.el.style.setProperty('--a', c.a.toFixed(2));
      }
    rueda = sigue || mon ? requestAnimationFrame(bucle) : 0;
  }
  const quita = (b, val) => {
    const l = B[b].m;
    for (let i = l.length; i--;)
      if (l[i].val === val) {
        const m = l.splice(i, 1)[0];
        ordena(b);
        return m;
      }
  };
  /* Una moneda sale de un bolsillo hacia otro o hacia una etiqueta. */
  function vuela(m, { ret = 0, T = 0.82, arco, aB = null, a }) {
    return new Promise((ok) => {
      const b = m.b;
      Object.assign(m, {
        ret,
        T,
        aB,
        a,
        k: 0,
        modo: 'vuela',
        D: G[b].D,
        arco,
        w: azar(9, 13),
        sale() {
          m.x0 = m.x;
          m.y0 = m.y;
          B[b].ve -= m.resta ?? m.val;
          letrero(b);
        },
        fin() {
          if (aB == null) m.fuera = 1;
          ok(m);
        },
      });
      if (!ret) m.sale();
      arranca();
    });
  }
  function centro(el) {
    const r = el.getBoundingClientRect(),
      h = hero.getBoundingClientRect();
    return { x: r.left - h.left + r.width / 2, y: r.top - h.top + r.height * 0.62 };
  }
  async function paga(b, total, tag) {
    const V = [];
    let falta = total;
    for (const val of [ORO, PLATA])
      while (falta >= val) {
        const m = quita(b, val);
        if (!m) break;
        V.push(m);
        falta -= val;
      }
    if (V.length) V.at(-1).resta = V.at(-1).val + falta;
    B[b].v -= total;
    if (quieto) {
      monedas = monedas.filter((m) => !V.includes(m));
      B[b].ve = B[b].v;
      letrero(b);
      pinta();
      return;
    }
    const paso = Math.min(0.13, 0.9 / V.length);
    await Promise.all(
      V.map((m, i) => vuela(m, { ret: i * paso, arco: azar(60, 130), a: () => centro(tag) }).then(() => empuja(tag, azar(-34, 34)))),
    );
    B[b].ve = B[b].v;
    letrero(b);
  }
  async function pasa(de, a, val) {
    const m = quita(de, val);
    B[de].v -= val;
    B[a].v += val;
    if (!m || quieto) {
      if (m) {
        monedas = monedas.filter((o) => o !== m);
        const n = nueva(a, val),
          l = lugar(a, n.i, B[a].m.length);
        n.x = l.x;
        n.y = l.y;
      }
      [de, a].forEach((i) => {
        B[i].ve = B[i].v;
        letrero(i);
        B[i].m.forEach((m) => Object.assign(m, lugar(i, m.i, B[i].m.length)));
      });
      pinta();
      return;
    }
    await vuela(m, { T: 0.95, arco: G[a].D * 4.2, aB: a, a: () => lugar(a, B[a].m.length, B[a].m.length + 1) });
    m.modo = 'quieta';
    m.vy = 260;
    m.vx = 0;
    m.o = m.s = 1;
    m.t = ((m.t % Math.PI) + Math.PI) % Math.PI;
    if (m.t > Math.PI / 2) m.t -= Math.PI;
    B[a].m.push(m);
    ordena(a);
    B[a].ve += val;
    letrero(a);
    for (const o of B[a].m) o.vy += azar(-60, 60);
  }
  const salta = (b) => {
    if (quieto) return;
    B[b].m.forEach((m, i) => {
      m.vy -= azar(330, 460) * Math.sqrt(G[b].D / 44);
    });
    arranca();
  };

  /* Preguntas y respuestas */
  const dice = $('#dice'),
    otra = $('#otra');
  let ultimo = () => DICE[L].ini;
  function responde(f, solo) {
    ultimo = f;
    const [p, t, d] = f(),
      h = [];
    const e = (n, c, x) => {
      const o = document.createElement(n);
      if (c) o.className = c;
      o.textContent = x;
      h.push(o);
    };
    e('p', 'p', p);
    if (!solo) {
      e('strong', 'sale', t);
      e('p', 'd sale', d);
    }
    dice.replaceChildren(...h);
  }
  const COMPRA = {
    async tenis(tag) {
      const a = B[3].v;
      if (a < 200) {
        salta(3);
        await espera(700);
        return () => DICE[L].no(dinero(a));
      }
      await paga(3, 200, tag);
      hecho.tenis = 1;
      return () => DICE[L].tenis(dinero(a), dinero(a - 200));
    },
    async mercado(tag, di) {
      salta(1);
      await espera(650);
      di(() => DICE[L].casi);
      await espera(1500);
      await pasa(3, 1, PLATA);
      await espera(450);
      await paga(1, 650, tag);
      hecho.mercado = 1;
      return () => DICE[L].mercado;
    },
    async viaje(tag) {
      const v = B[2].v;
      if (v < 1500) {
        salta(2);
        await espera(700);
        return () => DICE[L].falta(dinero(v), dinero(1500 - v));
      }
      await paga(2, 1500, tag);
      hecho.viaje = 1;
      return () => DICE[L].viaje;
    },
  };
  const aLaVista = (b) => {
    const r = cajas[b].getBoundingClientRect();
    if (r.top + r.height * 0.5 > innerHeight) $('#juego').scrollIntoView({ block: 'start', behavior: quieto ? 'auto' : 'smooth' });
  };
  const libre = () => {
      ocupado = false;
      curso = '';
      const f = cola;
      cola = null;
      if (f) f();
    },
    DE = { tenis: 3, mercado: 1, viaje: 2 };
  async function compra(k) {
    const tag = etiq[k],
      q = () => DICE[L].q[k];
    empuja(tag, 60);
    aLaVista(DE[k]);
    if (ocupado) {
      if (k !== curso) {
        cola = () => compra(k);
        if (!curso) responde(() => [q()], true);
      }
      return;
    }
    if (hecho[k]) return responde(() => [q(), ...DICE[L].ya[k]]);
    ocupado = true;
    curso = k;
    otra.hidden = false;
    responde(() => [q()], true);
    const f = await COMPRA[k](tag, (g) => responde(() => [q(), ...g()]));
    if (hecho[k]) tag.classList.add('pagado');
    responde(() => [q(), ...f()]);
    libre();
  }
  for (const [k, tag] of Object.entries(etiq)) tag.onclick = () => compra(k);
  cajas.forEach(
    (c, i) =>
      (c.onclick = () => {
        salta(i);
        if (!ocupado) {
          const v = B[i].v;
          responde(() => DICE[L].bol[i](dinero(v), v));
        }
      }),
  );
  /* Te pagan: cada peso cae en su bolsillo. */
  const SUELDO = [2400, 1800, 3000, 2400, 2400],
    reparte = (t) => {
      const r = (t - 1800) / 2;
      return [[12, 0, 1200], [5, 2, 600], [r / 100, 0, r], r ? [r / 100 - 1, 2, r] : [0, 0, 0]];
    };
  async function cobra(primera, t = SUELDO[0]) {
    ocupado = true;
    const orden = [];
    reparte(t).forEach(([o, p, total], b) => {
      if (primera || b < 2) {
        if (!primera)
          B[b].m.forEach((m) => {
            m.modo = 'hunde';
          });
        B[b].m = [];
        B[b].ve = 0;
        B[b].v = 0;
        letrero(b);
      }
      const l = B[b].m;
      while (l.length + o + p > 12 && l.length) {
        const m = l.shift();
        monedas = monedas.filter((x) => x !== m);
      }
      ordena(b);
      B[b].v += total;
      for (let i = 0; i < o; i++) orden.push([b, ORO]);
      for (let i = 0; i < p; i++) orden.push([b, PLATA]);
    });
    if (quieto) {
      orden.forEach(([b, v]) => nueva(b, v));
      B.forEach((x, b) => {
        x.ve = x.v;
        letrero(b);
        x.m.forEach((m) => Object.assign(m, lugar(b, m.i, x.m.length), { t: m.t0 }));
      });
      pinta();
    } else {
      const mezcla = orden.map((o) => [Math.random() + o[0] * 0.12, o]).sort((a, b) => a[0] - b[0]);
      mezcla.forEach(([, [b, v]], i) => cae(b, v, 0.05 + i * 0.052));
      B.forEach((_, b) => B[b].m.sort((a, b) => a.ret - b.ret) && ordena(b));
      arranca();
      await espera(50 + orden.length * 52 + 900);
      for (let i = 0; i < 40 && B.some((x) => x.m.some((m) => m.modo === 'cae' && !m.toco)); i++) await espera(80);
    }
    B.forEach((x, b) => {
      x.m.forEach((m) => {
        m.toco = 1;
      });
      x.ve = x.v;
      letrero(b);
    });
  }
  const sellos = $$('.pagos i', etiq.viaje);
  async function otroPago() {
    if (ocupado) {
      if (curso !== 'pago') cola = otroPago;
      return;
    }
    ocupado = true;
    curso = 'pago';
    pagos++;
    Object.entries(etiq).forEach(([k, t]) => {
      if (k !== 'viaje') {
        hecho[k] = 0;
        t.classList.remove('pagado');
      }
    });
    if (hecho.viaje) {
      hecho.viaje = 0;
      etiq.viaje.classList.remove('pagado');
    }
    aLaVista(2);
    const t = SUELDO[(pagos - 1) % 5],
      v = B[2].v + (t - 1800) / 2,
      di = () => DICE[L].pago(t, dinero(v), v >= 1500, dinero(1500 - v));
    responde(() => [di()[0]], true);
    const c = cobra(false, t);
    await espera(900);
    sellos.forEach((s, i) => s.classList.toggle('ya', i < v / 300));
    empuja(etiq.viaje, 50);
    await c;
    responde(di);
    libre();
  }
  otra.onclick = otroPago;
  mide();
  if (quieto) {
    B.forEach((b) => {
      b.v = 0;
    });
    cobra(true).then(libre);
  } else {
    B.forEach((b, i) => {
      b.v = b.ve = 0;
      letrero(i);
    });
    ocupado = true;
    responde(() => DICE[L].ini, true);
    alVer(
      $('#fila'),
      () => {
        mide();
        cobra(true).then(() => {
          if (!cola) {
            responde(() => DICE[L].ini);
            empuja(etiq.tenis, 54);
          }
          libre();
        });
      },
      { rootMargin: '0px 0px 90px' },
    );
  }
  new IntersectionObserver(([x]) =>
    lienzo.forEach((c) => {
      c.style.display = x.isIntersecting ? '' : 'none';
    }),
  ).observe(hero);
  new ResizeObserver(() => {
    mide();
    monedas.forEach((m) => {
      if (m.modo === 'quieta') Object.assign(m, lugar(m.b, m.i, B[m.b].m.length));
    });
    pinta();
  }).observe(hero);
  document.fonts &&
    document.fonts.ready.then(() => {
      mide();
      pinta();
      arranca();
    });

  /* Escenas que avanzan con la lectura */
  const escenas = [];
  let pendiente = 0;
  const avanza = () => {
    pendiente = 0;
    for (const f of escenas) f();
  };
  const alBajar = () => {
    if (!pendiente) pendiente = requestAnimationFrame(avanza);
  };
  addEventListener('scroll', alBajar, { passive: true });
  addEventListener('resize', alBajar);

  /* Saldo */
  const saldo = $('#saldo'),
    fijo = $('.fijo', saldo),
    cifra = $('#numero'),
    VALE = [2400, 1200, 600, 300, 300];
  let vaSaldo = 4,
    muestra = 300,
    cuentaId = 0;
  function cuenta(fin) {
    cancelAnimationFrame(cuentaId);
    const de = muestra,
      t0 = performance.now();
    (function f(t) {
      const k = Math.min(1, Math.max(0, (t - t0) / 700)),
        e = 1 - (1 - k) ** 3;
      muestra = de + (fin - de) * e;
      cifra.textContent = dinero(k === 1 ? fin : L === 'es' ? Math.round(muestra / 10) * 10 : Math.round(muestra));
      if (k < 1) cuentaId = requestAnimationFrame(f);
    })(t0);
  }
  function pasoSaldo(n) {
    if (n === vaSaldo) return;
    vaSaldo = n;
    $$('#frase span').forEach((s, i) => s.classList.toggle('ya', i === n));
    $$('.trozo', saldo).forEach((t, i) => t.classList.toggle('cosido', i < n));
    saldo.classList.toggle('entero', n === 0);
    saldo.classList.toggle('fin-saldo', n === 4);
    cuenta(VALE[n]);
  }
  if (quieto) saldo.classList.add('fin-saldo');
  else {
    muestra = 2400;
    pasoSaldo(0);
    escenas.push(() => {
      if (bajo.matches) return pasoSaldo(4);
      const r = saldo.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const f = fijo.getBoundingClientRect(),
        p = (f.top - r.top - 40) / (r.height - 40 - f.height);
      pasoSaldo(p < 0.1 ? 0 : p < 0.33 ? 1 : p < 0.56 ? 2 : p < 0.79 ? 3 : 4);
    });
    const tira = $('#tira'),
      arriba = [$('h2', saldo), $('.intro', saldo), $('.cifra', saldo)],
      px = (e, k) => parseFloat(getComputedStyle(e)[k]) || 0;
    const cabe = () => {
      const alto = arriba.map((e) => e.offsetHeight + px(e, 'marginTop')),
        titulo = px(fijo, 'paddingTop') + alto[0] + alto[1] + px(arriba[2], 'marginTop') - 22,
        hay =
          $('#lupa').offsetWidth -
          px(raiz, 'scrollPaddingTop') +
          16 -
          px(fijo, 'paddingTop') -
          px(fijo, 'paddingBottom') -
          alto[0] -
          alto[1] -
          alto[2] -
          px(tira, 'marginTop'),
        l = !bajo.matches && hay < px(tira, 'flexBasis') * 0.7;
      saldo.classList.toggle('largo', l);
      saldo.style.setProperty('--titulo', l ? titulo + 'px' : '0px');
      alBajar();
    };
    const ojo = new ResizeObserver(cabe);
    [$('#lupa'), ...arriba].forEach((e) => ojo.observe(e));
  }

  /* Un mes: el teléfono cambia con cada paso y el hilo cose lo que ya leíste */
  const lista = $('#pasos'),
    pasos = $$('.paso', lista);
  if (!quieto) {
    const e = document.createElement('div');
    e.className = 'escenario';
    const t = $('.tel', pasos[0]).cloneNode(true),
      p = $('.pantalla', t);
    p.replaceChildren();
    pasos.forEach((s, i) => {
      const g = document.createElement('div');
      g.className = 'vista';
      g.append(...$('.pantalla', s).cloneNode(true).childNodes);
      p.append(g);
    });
    $('.cara', t).replaceChildren(...pasos.map((s) => $('.dato', s).cloneNode(true)));
    const datos = $$('.dato', t);
    $$('img', t).forEach((i) => i.setAttribute('alt', ''));
    const f = document.createElement('div');
    f.className = 'fijo';
    f.append(t);
    e.append(f);
    $('.cuerpo-mes').append(e);
    e.setAttribute('aria-hidden', 'true');
    $('.tapa', t).src = IMAGENES + 'grande.webp';
    const guia = document.createElement('div');
    guia.className = 'guia';
    guia.setAttribute('aria-hidden', 'true');
    guia.innerHTML =
      '<i></i><svg viewBox="0 0 26 96"><path d="M13 95L9.500 24Q9 3 13 2q4 1 3.500 22z" fill="url(#acero)" stroke="#6d7a8a" stroke-width=".8"/><path d="M13 7v15" stroke="#38465a" stroke-width="2.600" stroke-linecap="round"/><path d="M13 14C4 12 2 4 11-6" fill="none" stroke="#e2a122" stroke-width="2.600" stroke-linecap="round"/></svg>';
    lista.append(guia);
    const vistas = $$('.vista', t),
      textos = pasos.map((s) => $('.texto', s));
    let va = '';
    const elige = (n, lee) => {
      if (n + '' + lee === va) return;
      va = n + '' + lee;
      pasos.forEach((s, i) => s.classList.toggle('activo', lee && i === n));
      vistas.forEach((v, i) => {
        v.classList.toggle('ya', i === n);
        v.classList.toggle('lee', lee && i === n);
      });
      datos.forEach((d, i) => d.classList.toggle('lee', lee && i === n));
      for (const k of ['--vis', '--baja']) t.style.setProperty(k, pasos[n].style.getPropertyValue(k));
    };
    escenas.push(() => {
      if (!ancho.matches) return;
      const m = innerHeight * 0.78;
      let n = -1;
      textos.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        if ((r.top + r.bottom) / 2 < m) n = i;
      });
      elige(Math.max(0, n), n >= 0);
      const l = lista.getBoundingClientRect();
      guia.style.setProperty('--h', Math.max(0, Math.min(l.height - 90, innerHeight * 0.62 - l.top)) + 'px');
    });
    const ve = new IntersectionObserver(
      (es) =>
        es.forEach((x) => {
          if (ancho.matches || !x.isIntersecting) return;
          const c = x.target.closest('.paso').classList;
          c.add('asoma');
          if (x.intersectionRatio >= 0.8 || x.intersectionRect.height > innerHeight * 0.72) c.add('activo');
        }),
      { threshold: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8] },
    );
    pasos.forEach((s) => ve.observe($('.tel', s)));
  } else pasos.forEach((s) => s.classList.add('activo'));

  /* Tallas */
  const TALLA = {
    es: [
      'Anota el gasto ahí mismo, apenas pagas.',
      'Mira todos tus bolsillos de una vez: lo que has gastado y lo que queda en cada uno.',
      'Muy pronto. Revisa tus movimientos en una tabla, con buscador, filtros y atajos de teclado.',
    ],
    en: [
      'Log the expense right there, as soon as you pay.',
      'See all your envelopes at once: what you’ve spent and what’s left in each one.',
      'Coming soon. Go over your transactions in a table, with search, filters and keyboard shortcuts.',
    ],
  };
  const estante = $('#estante'),
    repisa = $('#repisa'),
    eqs = $$('.eq', estante),
    cual = $$('.cual button', estante);
  let talla = -1,
    toco = false;
  function ponTalla(n) {
    if (n === talla) return;
    talla = n;
    estante.classList.add('eligio');
    eqs.forEach((e, i) => {
      e.classList.toggle('elegido', i === n);
      if (i === n) e.classList.add('sale');
    });
    cual.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    $('#talla').textContent = TALLA[L][n];
  }
  cual.forEach(
    (b, i) =>
      (b.onclick = () => {
        toco = true;
        $('#talla').setAttribute('aria-live', 'polite');
        ponTalla(i);
      }),
  );
  if (quieto) ponTalla(0);
  else {
    eqs.forEach((e) => e.classList.remove('sale'));
    cual.forEach((b, i) => b.setAttribute('aria-pressed', i === 0));
    $('#talla').textContent = TALLA[L][0];
    alVer(
      estante,
      async () => {
        for (const e of eqs) {
          e.classList.add('sale');
          await espera(220);
        }
      },
      { threshold: 0.12 },
    );
    escenas.push(() => {
      if (toco) return;
      if (bajo.matches) return ponTalla(0);
      const r = repisa.getBoundingClientRect(),
        e = estante.getBoundingClientRect(),
        q = $('.talla', estante).getBoundingClientRect();
      if (r.bottom < 0 || q.top > innerHeight * 0.94) return;
      const p = (e.top - r.top) / (r.height - e.height || 1);
      ponTalla(p < 0.2 ? 0 : p < 0.58 ? 1 : 2);
    });
  }

  /* Claude */
  const CLA = {
    es: [
      'Casi. En Computador tienes $4.140.000 y te faltan $360.000.',
      'Has gastado $3.278.000, el 57,5 % de lo que te entró. Restaurantes está $225.000 en rojo: puedes cubrirlo con Planes, donde te quedan $240.700.',
      'Listo. Lo guardé en tu carpeta Descargas.',
    ],
    en: [
      'Almost. You have $4,140 in New laptop and you’re $360 short.',
      'You’ve spent $3,278, which is 57.5% of what came in. Restaurants is $225 in the red: you can cover it from Fun, where you have $241 left.',
      'You have $4,510 of the $5,000. With about $55 a month, you’ll get there by June.',
    ],
  };
  const preg = $$('#preguntas button'),
    contesta = $('#contesta'),
    saca = $('#saca');
  let turno = 0;
  async function pregunta(n, tocada) {
    const yo = ++turno;
    preg.forEach((b, i) => b.setAttribute('aria-expanded', i === n));
    preg[n].after(contesta);
    $('span', contesta).textContent = CLA[L][n];
    saca.dataset.q = '';
    if (!quieto) contesta.classList.add('piensa');
    if (tocada && !ancho.matches && saca.getBoundingClientRect().top + saca.offsetWidth * 0.64 > innerHeight - 40)
      preg[n].scrollIntoView({ block: 'start', behavior: quieto ? 'auto' : 'smooth' });
    await espera(620);
    if (yo !== turno) return;
    const r = saca.getBoundingClientRect(),
      sale = () => {
        if (yo === turno) saca.dataset.q = n;
      };
    if (r.top + r.height * 0.42 < innerHeight) sale();
    else alVer(saca, sale, { threshold: 0.42 });
    await espera(420);
    if (yo !== turno) return;
    contesta.classList.remove('piensa');
  }
  preg.forEach((b, i) => (b.onclick = () => pregunta(i, true)));
  if (quieto) saca.dataset.q = 0;
  else
    for (const [e, t] of [
      [$('#preguntas'), 0.5],
      [saca, 0.4],
    ])
      alVer(
        e,
        () => {
          if (!turno) pregunta(0);
        },
        { threshold: t },
      );

  /* Solapa */
  const caja = $('#caja'),
    abre = $('#abre'),
    ABRE = { es: ['Abrir el bolsillo', 'Cerrar el bolsillo'], en: ['Open the pocket', 'Close the pocket'] };
  const solapa = (a) => {
    caja.classList.toggle('abierta', a);
    abre.textContent = ABRE[L][+a];
  };
  abre.onclick = () => solapa(!caja.classList.contains('abierta'));
  if (quieto) solapa(false);
  else {
    solapa(true);
    alVer(caja, () => solapa(false), { threshold: 0.5 });
  }

  /* Planes */
  const papel = (w, h, m, c, r) =>
    `M${m + c} ${m}H${w - m - c}q${r} 0 ${r * 1.7} ${r * 0.7}L${w - m - r * 0.7} ${m + c - r * 0.7}q${r * 0.7} ${r * 0.7} ${r * 0.7} ${r * 1.7}V${h - m - r}q0 ${r}-${r} ${r}H${m + r}q-${r} 0-${r}-${r}V${m + c + r}q0-${r} ${r * 0.7}-${r * 1.7}L${m + c - r * 1.7} ${m + r * 0.7}q${r * 0.7}-${r * 0.7} ${r * 1.7}-${r * 0.7}z`;
  const corta = new ResizeObserver((es) =>
    es.forEach(({ target: c }) => {
      const w = c.offsetWidth,
        h = c.offsetHeight,
        s = $('.forma', c),
        [a, b] = $$('path', s);
      s.setAttribute('viewBox', `0 0 ${w} ${h}`);
      a.setAttribute('d', papel(w, h, 0, 58, 12) + `M${w / 2} 24a14 14 0 1 0 .01 0z`);
      b.setAttribute('d', papel(w, h, 11, 52, 9));
      $$('circle', s).forEach((o) => {
        o.setAttribute('cx', w / 2);
        o.setAttribute('cy', 38);
      });
    }),
  );
  $$('.plan .cuerpo').forEach((c) => corta.observe(c));
  const modo = $$('.modo button');
  function plan(a) {
    modo.forEach((b) => b.setAttribute('aria-pressed', (b.dataset.m === 'ano') === a));
    const es = L === 'es',
      v = $('#vale');
    v.textContent = (es ? (a ? '$199.900' : '$19.900') : a ? '$49.99' : '$4.99') + ' ';
    const s = document.createElement('small');
    s.textContent = es ? (a ? 'al año' : 'al mes') : a ? 'a year' : 'a month';
    v.append(s);
    $('#det').textContent = es
      ? a
        ? 'Son $16.658 al mes: ahorras casi dos meses. El primer mes es gratis.'
        : 'El primer mes es gratis.'
      : a
        ? 'About $4.17 a month: you save almost two months. The first month is free.'
        : 'The first month is free.';
  }
  modo.forEach(
    (b) =>
      (b.onclick = () => {
        plan(b.dataset.m === 'ano');
        empuja($('#pro'), b.dataset.m === 'ano' ? 26 : -26);
      }),
  );
  if (!quieto) alVer($('.colgadas'), () => $$('.plan').forEach((p, i) => empuja(p, i ? -9 : 9)), { threshold: 0.2 });

  /* Final: los mismos cinco pagos del inicio, y la maleta */
  if (!quieto) {
    const v = $('#viaje'),
      et = $('#fin-et'),
      s = $$('.pagos i', et),
      n = $('.tejida b', v),
      van = (x) => {
        s.forEach((i, j) => i.classList.toggle('ya', j < x / 300));
        n.textContent = dinero(x);
      };
    v.classList.add('espera');
    van(0);
    alVer(
      v,
      async () => {
        let x = 0;
        for (const t of SUELDO) {
          van((x += (t - 1800) / 2));
          empuja(et, 16);
          await espera(380);
        }
        empuja(et, 46);
        await espera(250);
        v.classList.remove('espera');
      },
      { threshold: 0.35 },
    );
  }

  avanza();
  raiz.classList.add('listo');
}
