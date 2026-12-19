'use client';

import {useEffect, useRef} from 'react';

/* Trilho que desce a página até o contato, com uma bolinha que acompanha a rolagem. */
export default function PageRail() {
  const trilho = useRef(null);
  const viajante = useRef(null);

  useEffect(() => {
    const svg = trilho.current,
      bolinha = viajante.current,
      principal = svg.parentElement,
      calma = window.matchMedia('(prefers-reduced-motion: reduce)');
    let tabela = [],
      comprimento = 0,
      agora = 0,
      pedindo = false,
      antes = 0,
      chegouFim = false,
      viva = true,
      pedido = 0;

    function desenharTrilho() {
      if (!principal.isConnected) return;
      const base = principal.getBoundingClientRect();
      const bs = [...principal.querySelectorAll('[data-bloco]')].map((b) => {
        const r = b.getBoundingClientRect();
        return {t: r.top - base.top, b: r.bottom - base.top, e: b};
      });
      const margem = parseFloat(
        getComputedStyle(document.querySelector('#projetos .faixa')).paddingLeft
      );
      const faixa = document
        .querySelector('#projetos .faixa')
        .getBoundingClientRect();
      const xe = faixa.left + margem / 2,
        xd = faixa.right - margem / 2;
      const copo = document.getElementById('chegada').getBoundingClientRect(),
        cx = copo.left + copo.width / 2,
        cy = copo.bottom - base.top - 24;
      let lado = xd,
        d = 'M' + xd + ' ' + (bs[0].b - 6);
      for (let i = 0; i < bs.length - 1; i++) {
        const ini = bs[i].b,
          fim = bs[i + 1].t,
          ultimoVao = i === bs.length - 2;
        const vao = fim - ini,
          y = ini + vao * (i === 0 ? 0.42 : 0.5),
          outro = ultimoVao ? cx : lado === xd ? xe : xd;
        const r = Math.min(44, margem * 0.9, vao * 0.36),
          cai = Math.min(14, vao * 0.1),
          s = outro > lado ? 1 : -1;
        d +=
          ' L' +
          lado +
          ' ' +
          (y - cai - r) +
          ' Q' +
          lado +
          ' ' +
          (y - cai) +
          ' ' +
          (lado + s * r) +
          ' ' +
          (y - cai + 1) +
          ' L' +
          (outro - s * r) +
          ' ' +
          (y + cai - 1) +
          ' Q' +
          outro +
          ' ' +
          (y + cai) +
          ' ' +
          outro +
          ' ' +
          (y + cai + r);
        lado = outro;
      }
      d += ' L' + cx + ' ' + cy;
      svg.querySelectorAll('path').forEach((p) => {
        p.setAttribute('d', d);
      });
      const g = svg.querySelector('linearGradient');
      g.setAttribute('y1', bs[0].b);
      g.setAttribute('y2', cy);
      const p = svg.querySelector('.aceso path');
      comprimento = p.getTotalLength();
      tabela = [];
      for (let l = 0; l <= comprimento; l += 5) {
        const q = p.getPointAtLength(l);
        tabela.push(q.x, q.y);
      }
      agora = Math.min(agora, comprimento);
      mover();
    }
    function ondeParar() {
      /* ponto do trilho na altura de 62% da tela; no fim da página, o fim do trilho */
      let y = window.scrollY - principal.offsetTop + innerHeight * 0.62,
        n = tabela.length / 2,
        a = 0,
        b = n - 1;
      if (
        window.scrollY + innerHeight >
        document.documentElement.scrollHeight - 60
      ) {
        return comprimento;
      }
      while (a < b) {
        const m = (a + b) >> 1;
        if (tabela[m * 2 + 1] < y) a = m + 1;
        else b = m;
      }
      return Math.min(comprimento, a * 5);
    }
    function por(l) {
      const i = Math.min(tabela.length / 2 - 1, Math.max(0, Math.round(l / 5))),
        x = tabela[i * 2],
        y = tabela[i * 2 + 1];
      bolinha.style.transform =
        'translate(' +
        x.toFixed(1) +
        'px,' +
        y.toFixed(1) +
        'px) rotate(' +
        ((l * 4.4) % 360).toFixed(0) +
        'deg)';
      svg.querySelector('clipPath rect').setAttribute('height', Math.max(0, y));
      const fim = l > comprimento - 8;
      if (fim !== chegouFim) {
        chegouFim = fim;
        document.getElementById('contato').classList.toggle('chegou', fim);
      }
    }
    function mover() {
      if (pedindo || tabela.length === 0) return;
      pedindo = true;
      antes = performance.now();
      requestAnimationFrame(function q(t) {
        if (!viva || !principal.isConnected) return;
        const alvo = ondeParar(),
          dt = Math.min(0.05, Math.max(0, (t - antes) / 1000));
        antes = t;
        if (calma.matches) agora = alvo;
        else {
          const d = (alvo - agora) * Math.min(1, dt * 7),
            max = 5200 * dt;
          agora += Math.max(-max, Math.min(max, d));
        }
        if (Math.abs(alvo - agora) < 1) agora = alvo;
        por(agora);
        if (agora !== alvo) requestAnimationFrame(q);
        else pedindo = false;
      });
    }

    function pedir() {
      cancelAnimationFrame(pedido);
      pedido = requestAnimationFrame(desenharTrilho);
    }
    const medida = new ResizeObserver(pedir);
    medida.observe(principal);
    window.addEventListener('scroll', mover, {passive: true});
    if (document.fonts) {
      document.fonts.ready.then(() => {
        if (viva) pedir();
      });
    }
    return () => {
      viva = false;
      cancelAnimationFrame(pedido);
      medida.disconnect();
      window.removeEventListener('scroll', mover);
    };
  }, []);

  return (
    <>
      <svg ref={trilho} aria-hidden="true" className="trilho">
        <defs>
          <linearGradient
            gradientUnits="userSpaceOnUse"
            id="cor-trilho"
            x1="0"
            x2="0"
            y1="0"
            y2="1000"
          >
            <stop offset="0" stopColor="#00ccf5" />
            <stop offset=".5" stopColor="#5b6cf5" />
            <stop offset="1" stopColor="#ff0ac8" />
          </linearGradient>
          <clipPath id="ate-aqui">
            <rect height="0" width="100%" x="0" y="0" />
          </clipPath>
        </defs>
        <g className="apagado">
          <path />
          <path className="miolo" />
          <path className="dorme" />
        </g>
        <g className="aceso" clipPath="url(#ate-aqui)">
          <path />
          <path className="miolo" />
          <path className="dorme" />
        </g>
      </svg>
      <span ref={viajante} aria-hidden="true" className="bolinha viajante" />
    </>
  );
}
