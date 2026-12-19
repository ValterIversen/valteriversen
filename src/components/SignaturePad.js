'use client';

import {useFormatter, useTranslations} from 'next-intl';
import {useEffect, useRef, useState} from 'react';
import useAoAparecer from '@/lib/useAoAparecer';

/* Assinatura de exemplo, desenhada à mão em SVG. */
const TRACOS = [
  'M18 34 C28 24 36 26 39 42 C44 66 50 92 54 108 C60 78 76 40 100 16',
  'M122 74 C106 62 88 78 90 94 C92 108 112 102 120 78 C118 92 118 104 128 102 C142 98 160 62 162 34 C163 16 150 18 148 42 C145 72 146 102 158 102 C172 101 182 74 186 46 C182 72 178 102 190 102 C200 102 206 94 212 86 C226 84 234 70 224 64 C212 60 204 84 212 96 C222 108 238 94 246 76 C250 70 256 74 262 74 C256 88 254 102 266 102 C284 100 304 84 330 92',
  'M168 60 C182 57 196 56 212 54'
];

const espera = (ms) =>
  new Promise((f) => {
    setTimeout(f, ms);
  });

/* Mede a assinatura como a rede neural do projeto. Nada é salvo nem enviado. */
export default function SignaturePad() {
  const t = useTranslations('Signature');
  const formato = useFormatter();
  const tela = useRef(null);
  const controle = useRef(null);
  const [dica, setDica] = useState(true);
  const [medida, setMedidas] = useState({
    tempo: 0,
    saidas: 0,
    largura: 0,
    altura: 0,
    densidade: 0
  });

  useEffect(() => {
    const papel = tela.current,
      tinta = papel.getContext('2d', {willReadFrequently: true}),
      calma = window.matchMedia('(prefers-reduced-motion: reduce)');
    let as = null,
      tocando = null,
      passeio = 0,
      viva = true,
      saida = new AbortController();
    function novaAssinatura() {
      passeio++;
      const r = papel.getBoundingClientRect(),
        d = Math.min(2, devicePixelRatio || 1);
      papel.width = r.width * d;
      papel.height = r.height * d;
      tinta.setTransform(d, 0, 0, d, 0, 0);
      as = {
        w: r.width,
        h: r.height,
        d,
        ini: 0,
        fim: 0,
        riscos: 0,
        x0: 1e9,
        x1: -1e9,
        y0: 1e9,
        y1: -1e9,
        ant: null,
        pts: [],
        dens: 0
      };
      setDica(true);
      medidas();
    }
    function pintarTraco(ate) {
      tinta.clearRect(0, 0, as.w, as.h);
      const g = tinta.createLinearGradient(
        as.x0,
        0,
        Math.max(as.x0 + 1, as.x1),
        0
      );
      g.addColorStop(0, '#00c3ee');
      g.addColorStop(0.5, '#5b6cf5');
      g.addColorStop(1, '#f509c0');
      tinta.lineWidth = Math.max(5, as.w / 110);
      tinta.lineCap = tinta.lineJoin = 'round';
      tinta.strokeStyle = g;
      tinta.beginPath();
      as.pts.forEach((p) => {
        if (p.n) {
          tinta.moveTo(p.x, p.y);
          tinta.lineTo(p.x + 0.01, p.y);
        } else tinta.lineTo(p.x, p.y);
      });
      tinta.stroke();
      if (ate) {
        const r = Math.max(10, as.w / 52);
        tinta.save();
        tinta.translate(ate.x, ate.y);
        tinta.rotate(ate.a);
        tinta.beginPath();
        tinta.arc(0, 0, r, 0, 7);
        tinta.clip();
        tinta.fillStyle = '#0cd3f8';
        tinta.fillRect(-r, -r, 2 * r, r);
        tinta.fillStyle = '#ff14cf';
        tinta.fillRect(-r, 0, 2 * r, r);
        tinta.fillStyle = '#fff';
        tinta.fillRect(-r, -r * 0.15, 2 * r, r * 0.3);
        tinta.restore();
      }
    }
    function densidade() {
      const w = (as.x1 - as.x0) * as.d,
        h = (as.y1 - as.y0) * as.d;
      as.dens = 0;
      if (as.riscos && w > 4 && h > 4) {
        let px = tinta.getImageData(
            Math.max(0, as.x0 * as.d),
            Math.max(0, as.y0 * as.d),
            w,
            h
          ).data,
          n = 0;
        for (let i = 3; i < px.length; i += 16) if (px[i] > 90) n++;
        as.dens = (100 * n) / (px.length / 16);
      }
    }
    function medidas() {
      const v = as.riscos > 0;
      setMedidas({
        tempo: v ? (as.fim - as.ini) / 1000 : 0,
        saidas: Math.max(0, as.riscos - 1),
        densidade: as.dens,
        largura: v ? Math.min(100, (100 * (as.x1 - as.x0)) / as.w) : 0,
        altura: v ? Math.min(100, (100 * (as.y1 - as.y0)) / as.h) : 0
      });
    }
    function risco(x, y, novo) {
      const t = performance.now();
      if (!as.ini) as.ini = t;
      as.fim = t;
      if (novo) {
        as.riscos++;
        setDica(false);
        passeio++;
      }
      as.pts.push({x, y, n: novo});
      as.x0 = Math.min(as.x0, x);
      as.x1 = Math.max(as.x1, x);
      as.y0 = Math.min(as.y0, y);
      as.y1 = Math.max(as.y1, y);
      pintarTraco();
      densidade();
      medidas();
    }
    /* a bolinha percorre a assinatura como se ela fosse a pista */
    function passear() {
      if (calma.matches || as.pts.length < 6) return;
      let minha = ++passeio,
        i = 0,
        resto = 0,
        a = 0,
        ant = performance.now(),
        vel = Math.max(260, as.w * 0.75);
      requestAnimationFrame(function q(t) {
        if (!viva || minha !== passeio) return;
        resto += Math.min(0.05, (t - ant) / 1000) * vel;
        ant = t;
        let p = as.pts[i];
        while (i < as.pts.length - 1) {
          const n = as.pts[i + 1],
            d = n.n ? 0 : Math.hypot(n.x - p.x, n.y - p.y);
          if (d > resto) break;
          resto -= d;
          a += d / 11;
          i++;
          p = n;
        }
        if (i >= as.pts.length - 1) {
          pintarTraco();
          return;
        }
        const m = as.pts[i + 1],
          D = Math.hypot(m.x - p.x, m.y - p.y) || 1,
          k = Math.min(1, resto / D);
        pintarTraco({
          x: p.x + (m.x - p.x) * k,
          y: p.y + (m.y - p.y) * k,
          a: a + resto / 11
        });
        requestAnimationFrame(q);
      });
    }
    let depois = 0;
    function noPapel(e) {
      const r = papel.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    }
    papel.addEventListener(
      'pointerdown',
      (e) => {
        clearTimeout(depois);
        if (tocando) {
          tocando.para = true;
          tocando = null;
          novaAssinatura();
        } else if (as.exemplo) novaAssinatura();
        try {
          papel.setPointerCapture(e.pointerId);
        } catch {
          /* segue sem captura */
        }
        const p = noPapel(e);
        risco(p[0], p[1], true);
        papel.dataset.riscando = '1';
      },
      {signal: saida.signal}
    );
    papel.addEventListener(
      'pointermove',
      (e) => {
        if (papel.dataset.riscando) {
          const p = noPapel(e);
          risco(p[0], p[1], false);
        }
      },
      {signal: saida.signal}
    );
    ['pointerup', 'pointercancel'].forEach((n) => {
      papel.addEventListener(
        n,
        () => {
          if (!papel.dataset.riscando) return;
          delete papel.dataset.riscando;
          clearTimeout(depois);
          depois = setTimeout(passear, 900);
        },
        {signal: saida.signal}
      );
    });
    function limpar() {
      clearTimeout(depois);
      if (tocando) {
        tocando.para = true;
        tocando = null;
      }
      novaAssinatura();
    }

    async function exemplo() {
      if (tocando) return;
      clearTimeout(depois);
      novaAssinatura();
      as.exemplo = true;
      const minha = (tocando = {para: false}),
        e = Math.min(as.w / 372, as.h / 142),
        ox = (as.w - 348 * e) / 2,
        oy = (as.h - 122 * e) / 2;
      for (let i = 0; i < TRACOS.length; i++) {
        const p = document.createElementNS(
          'http://www.w3.org/2000/svg',
          'path'
        );
        p.setAttribute('d', TRACOS[i]);
        const L = p.getTotalLength();
        for (let s = 0; s <= L; s += 4) {
          if (minha.para) return;
          const q = p.getPointAtLength(s);
          risco(ox + q.x * e, oy + q.y * e, s === 0);
          if (Math.floor(s / 12) !== Math.floor((s + 4) / 12)) {
            await new Promise(requestAnimationFrame);
          }
        }
        await espera(110);
      }
      if (minha.para) return;
      tocando = null;
      passear();
    }
    novaAssinatura();
    let larguraPapel = papel.clientWidth;
    function aoRedimensionar() {
      if (papel.clientWidth !== larguraPapel) {
        larguraPapel = papel.clientWidth;
        if (tocando) {
          tocando.para = true;
          tocando = null;
        }
        novaAssinatura();
      }
    }

    window.addEventListener('resize', aoRedimensionar, {signal: saida.signal});
    controle.current = {
      exemplo,
      limpar,
      vazio() {
        return !as.riscos;
      }
    };
    return () => {
      viva = false;
      clearTimeout(depois);
      if (tocando) tocando.para = true;
      saida.abort();
    };
  }, []);

  /* mostra o exemplo sozinho uma vez, se a pessoa ainda não assinou */
  useAoAparecer(tela, () => {
    if (controle.current.vazio()) controle.current.exemplo();
  });

  const inteiro = (n) => `${formato.number(n, {maximumFractionDigits: 0})}%`;
  const linhas = [
    [
      'tempo',
      `${formato.number(medida.tempo, {minimumFractionDigits: 1, maximumFractionDigits: 1})} s`
    ],
    ['saidas', `${medida.saidas}x`],
    ['largura', inteiro(medida.largura)],
    ['altura', inteiro(medida.altura)],
    ['densidade', inteiro(medida.densidade)]
  ];

  return (
    <div className="assinatura">
      <div className="papel">
        <canvas ref={tela} aria-label={t('descricao')} role="img" />
        {dica && <p className="papel-dica">{t('dica')}</p>}
      </div>
      <dl className="medidas">
        {linhas.map(([k, v]) => (
          <div key={k}>
            <dt>{t(k)}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="acoes">
        <button
          className="botao vazado"
          onClick={() => controle.current.exemplo()}
          type="button"
        >
          {t('exemplo')}
        </button>
        <button
          className="botao vazado"
          onClick={() => controle.current.limpar()}
          type="button"
        >
          {t('limpar')}
        </button>
      </div>
    </div>
  );
}
