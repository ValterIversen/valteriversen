'use client';

import {useTranslations} from 'next-intl';
import {useEffect, useRef, useState} from 'react';

const TRACO = 8;
const GRAVIDADE = 900;

/* Funil ilustrativo: quanto mais gente ao mesmo tempo, maior a fila, até transbordar. */
export default function LoadFunnel() {
  const t = useTranslations('LoadTest');
  const funil = useRef(null);
  const nivelAtual = useRef(3);
  const aoMudar = useRef(null);
  const [nivel, setNivel] = useState(3);
  const [estado, setEstado] = useState(null);

  useEffect(() => {
    let fc = funil.current,
      fx = fc.getContext('2d'),
      calma = window.matchMedia('(prefers-reduced-motion: reduce)'),
      viva = true;
    let fW = 0,
      fH = 0,
      gente = [],
      relogio = 0,
      saida = 0,
      vendo = false,
      girando = false,
      fAnt = 0,
      perdidas = 0,
      estadoFunil = '';
    function tamanhoFunil() {
      const d = Math.min(2, devicePixelRatio || 1);
      fW = fc.clientWidth;
      fH = fc.clientHeight;
      fc.width = fW * d;
      fc.height = fH * d;
      fx.setTransform(d, 0, 0, d, 0, 0);
      pintarFunil();
    }
    function forma() {
      const r = Math.max(7, Math.min(11, fW / 46)),
        cx = fW * 0.54,
        topo = fH * 0.2,
        baixo = fH * 0.7,
        boca = Math.min(fW * 0.42, 200),
        gola = r * 1.5,
        /* eixo da parede: abertura em cima, embaixo e inclinação */
        cima = boca + 6,
        fundo = gola + 5,
        fim = baixo + fH * 0.1,
        lado = Math.hypot(cima - fundo, baixo - topo),
        nx = (baixo - topo) / lado,
        ny = (cima - fundo) / lado,
        /* distância mínima do centro da bola ao eixo da parede */
        folga = r + TRACO / 2;
      return {r, cx, topo, baixo, boca, cima, fundo, fim, nx, ny, folga};
    }
    /* mantém a bola do lado de dentro das paredes e a faz quicar de leve e rolar */
    function parede(b, f) {
      if (b.y > f.fim) return;
      const s = b.x < f.cx ? -1 : 1,
        reto = f.fundo - f.folga;
      let dx = (b.x - f.cx) * s;
      if (dx <= reto) return;
      if (b.y < f.baixo) {
        const entra =
          f.folga - ((f.fundo - dx) * f.nx + (f.baixo - b.y) * f.ny);
        if (entra <= 0) return;
        dx -= entra * f.nx;
        b.y -= entra * f.ny;
        const bate = b.vx * s * f.nx + b.vy * f.ny;
        if (bate > 0) {
          b.vx -= 1.25 * bate * f.nx * s;
          b.vy -= 1.25 * bate * f.ny;
        }
        b.g = (-s * Math.hypot(b.vx, b.vy)) / f.r;
      } else {
        dx = reto;
        b.vx = 0;
      }
      b.x = f.cx + s * dx;
    }
    /* joga a bola por cima da borda, com impulso suficiente para não tocar na parede */
    function transbordar(b, f) {
      const s = b.x < f.cx ? -1 : 1,
        borda = f.topo - f.folga,
        pico = Math.min(b.y, borda) - 30 - Math.random() * 25,
        sobe = Math.sqrt(2 * GRAVIDADE * (b.y - pico)),
        tempo = sobe / GRAVIDADE + Math.sqrt((2 * (borda - pico)) / GRAVIDADE),
        falta = f.cima + f.folga - (b.x - f.cx) * s;
      b.e = 'fora';
      b.vy = -sobe;
      b.vx = (s * (falta + Math.random() * 30)) / tempo;
    }
    function lugares(f) {
      /* posições da fila dentro do funil, de baixo para cima */
      let l = [],
        y = f.baixo - f.r * 0.6,
        linha = 0;
      while (y > f.topo + f.r * 0.4) {
        const k = (f.baixo - y) / (f.baixo - f.topo),
          meia = f.fundo + (f.cima - f.fundo) * k - f.folga / f.nx,
          n = Math.max(1, Math.floor((meia * 2) / (f.r * 2.08)) + 1);
        for (let i = 0; i < n; i++) {
          l.push([f.cx + (i - (n - 1) / 2) * f.r * 2.08, y]);
        }
        y -= f.r * 1.82;
        linha++;
      }
      return l;
    }
    function bola(x, y, r, a) {
      fx.save();
      fx.translate(x, y);
      fx.rotate(a);
      fx.beginPath();
      fx.arc(0, 0, r, 0, 7);
      fx.clip();
      fx.fillStyle = '#0cd3f8';
      fx.fillRect(-r, -r, 2 * r, r * 0.88);
      fx.fillStyle = '#fff';
      fx.fillRect(-r, -r * 0.14, 2 * r, r * 0.28);
      fx.fillStyle = '#ff14cf';
      fx.fillRect(-r, r * 0.14, 2 * r, r);
      fx.restore();
      fx.beginPath();
      fx.arc(x - r * 0.32, y - r * 0.38, r * 0.2, 0, 7);
      fx.fillStyle = 'rgba(255,255,255,.92)';
      fx.fill();
    }
    function pintarFunil() {
      if (!fW) return;
      const f = forma();
      fx.clearRect(0, 0, fW, fH);
      gente.forEach((b) => {
        bola(b.x, b.y, f.r, b.a);
      });
      const g = fx.createLinearGradient(0, f.topo, 0, fH);
      g.addColorStop(0, '#00ccf5');
      g.addColorStop(0.5, '#5b6cf5');
      g.addColorStop(1, '#ff0ac8');
      fx.strokeStyle = g;
      fx.lineWidth = TRACO;
      fx.lineCap = 'round';
      fx.lineJoin = 'round';
      [-1, 1].forEach((s) => {
        fx.beginPath();
        fx.moveTo(f.cx + s * f.cima, f.topo);
        fx.lineTo(f.cx + s * f.fundo, f.baixo);
        fx.lineTo(f.cx + s * f.fundo, f.fim);
        fx.stroke();
      });
    }
    function dizer(e) {
      if (e === estadoFunil) return;
      estadoFunil = e;
      setEstado(e);
    }
    function passoFunil(dt) {
      const f = forma(),
        vagas = lugares(f),
        nivel = nivelAtual.current,
        chega =
          nivel <= 4
            ? nivel * 1.15
            : nivel <= 7
              ? 5.6 + (nivel - 4) * 1.7
              : 15 + (nivel - 7) * 7,
        sai = 5.2;
      relogio += dt * chega;
      while (relogio > 1) {
        relogio--;
        if (gente.length < 170) {
          gente.push({
            x: f.cx + (Math.random() - 0.5) * f.boca * 1.3,
            y: -f.r * 2,
            vy: 60,
            vx: 0,
            a: Math.random() * 6,
            e: 'cai',
            g: (Math.random() - 0.5) * 8
          });
        }
      }
      const fila = gente.filter((b) => b.e === 'fila');
      saida += dt * sai;
      if (saida > 1) {
        saida = Math.min(1, saida - 1);
        if (fila.length > 0) {
          fila[0].e = 'sai';
          fila[0].vy = 90;
          fila.shift();
        }
      }
      const cheio = vagas.length;
      gente.forEach((b) => {
        if (b.e === 'cai') {
          b.vy += GRAVIDADE * dt;
          b.y += b.vy * dt;
          b.x += b.vx * dt;
          b.a += b.g * dt;
          parede(b, f);
          const n = fila.length;
          if (n >= cheio) {
            if (b.y > f.topo - f.r * 1.4) {
              transbordar(b, f);
              perdidas = 1.6;
            }
          } else if (b.y > vagas[n][1] - f.r * 1.2) {
            b.e = 'fila';
            fila.push(b);
          }
        } else if (b.e === 'sai') {
          b.vy += 700 * dt;
          b.y += b.vy * dt;
          b.x += (f.cx - b.x) * Math.min(1, dt * 16);
          b.a += 5 * dt;
          parede(b, f);
        } else if (b.e === 'fora') {
          b.vy += GRAVIDADE * dt;
          b.y += b.vy * dt;
          b.x += b.vx * dt;
          b.a += b.vx * dt * 0.06;
        }
      });
      fila.forEach((b, i) => {
        const v = vagas[Math.min(i, cheio - 1)],
          k = Math.min(1, dt * 11),
          dx = (v[0] - b.x) * k;
        b.x += dx;
        b.y += (v[1] - b.y) * k;
        b.a += dx / f.r;
        parede(b, f);
      });
      gente = gente.filter((b) => b.y < fH + f.r * 3);
      perdidas = Math.max(0, perdidas - dt);
      dizer(
        perdidas > 0
          ? 'ruptura'
          : fila.length > cheio * 0.22 || nivel > 4
            ? nivel > 7 && fila.length >= cheio - 2
              ? 'ruptura'
              : 'estresse'
            : 'carga'
      );
    }
    function girar() {
      if (girando || !vendo) return;
      girando = true;
      fAnt = performance.now();
      requestAnimationFrame(function q(t) {
        if (!vendo || !viva) {
          girando = false;
          return;
        }
        const dt = Math.min(0.033, (t - fAnt) / 1000);
        fAnt = t;
        passoFunil(dt);
        pintarFunil();
        requestAnimationFrame(q);
      });
    }
    function funilParado() {
      gente = [];
      relogio = saida = perdidas = 0;
      for (let i = 0; i < 420; i++) passoFunil(0.025);
      pintarFunil();
    }

    const medida = new ResizeObserver(() => {
      gente = [];
      tamanhoFunil();
      if (calma.matches) funilParado();
    });
    const vista = new IntersectionObserver((es) => {
      vendo = es[es.length - 1].isIntersecting && !calma.matches;
      girar();
    });
    medida.observe(fc);
    vista.observe(fc);
    aoMudar.current = function () {
      if (calma.matches) funilParado();
    };
    return () => {
      viva = false;
      medida.disconnect();
      vista.disconnect();
    };
  }, []);

  function mudar(e) {
    nivelAtual.current = Number(e.target.value);
    setNivel(nivelAtual.current);
    aoMudar.current();
  }

  return (
    <>
      <div className="funil">
        <canvas ref={funil} aria-label={t('descricao')} role="img" />
        <p className="funil-estado" data-estado={estado} role="status">
          {estado && t(estado)}
        </p>
      </div>
      <label className="regua">
        <span>{t('regua')}</span>
        <input
          max="10"
          min="1"
          onChange={mudar}
          step="1"
          type="range"
          value={nivel}
        />
      </label>
    </>
  );
}
