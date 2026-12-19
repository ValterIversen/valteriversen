'use client';

import clsx from 'clsx';
import {useTranslations} from 'next-intl';
import {useEffect, useRef, useState} from 'react';
import useAoAparecer from '@/lib/useAoAparecer';

const FRASES = [
  ['Open App', 'com.example.app', '.app'],
  ['Type Keys', 'INPUT', '.fone-campo'],
  ['Click By Text', 'Confirm', '.fone-ok']
];
const espera = (ms) =>
  new Promise((f) => {
    setTimeout(f, ms);
  });

/* Cada frase do Robot Framework joga uma bolinha no celular, que obedece. */
export default function AndroidDemo() {
  const t = useTranslations('AndroidLibrary');
  const caixa = useRef(null);
  const fone = useRef(null);
  const dedo = useRef(null);
  const salto = useRef(0);
  const passoAtual = useRef(0);
  const clicou = useRef(false);
  const [passo, setPasso] = useState(0);
  const [agora, setAgora] = useState(0);

  useEffect(
    () => () => {
      salto.current++;
    },
    []
  );

  function irPara(n) {
    passoAtual.current = n;
    setPasso(n);
  }

  async function mandar(n, botao) {
    const minha = ++salto.current;
    setAgora(n);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (n === 1) irPara(0);
      else if (passoAtual.current === 0) irPara(1);
      await espera(n === 1 ? 60 : 420);
      if (minha !== salto.current || !caixa.current) return false;
      const c = caixa.current.getBoundingClientRect(),
        o = botao.getBoundingClientRect(),
        a = fone.current
          .querySelector(FRASES[n - 1][2])
          .getBoundingClientRect();
      const x0 = o.right - c.left - 26,
        y0 = o.top - c.top + o.height / 2,
        x1 = a.left - c.left + a.width / 2,
        y1 = a.top - c.top + a.height / 2;
      const quadros = Array.from({length: 21}, (_, i) => {
        const k = i / 20;
        return {
          opacity: 1,
          transform: `translate(${x0 + (x1 - x0) * k}px,${y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 78}px) rotate(${k * 400}deg)`
        };
      });
      quadros.push({
        opacity: 0,
        transform: `translate(${x1}px,${y1}px) scale(1.7)`
      });
      const voo = dedo.current.animate(quadros, {
        duration: 640,
        easing: 'cubic-bezier(.35, 0, .7, 1)'
      });
      await espera(600);
      if (minha !== salto.current) {
        voo.cancel();
        return false;
      }
    }
    irPara(n);
    return true;
  }

  /* mostra sozinho uma vez, se a pessoa ainda não clicou */
  useAoAparecer(caixa, async () => {
    if (clicou.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      irPara(3);
      return;
    }
    const botoes = caixa.current.querySelectorAll('.frases button');
    for (let n = 1; n <= FRASES.length; n++) {
      if (!(await mandar(n, botoes[n - 1]))) return;
      const minha = salto.current;
      await espera(850);
      if (minha !== salto.current) return;
    }
    setAgora(0);
  });

  return (
    <div ref={caixa} className="brinquedo">
      <div className="frases">
        <p>{t('demo')}</p>
        {FRASES.map(([acao, valor], i) => (
          <button
            key={acao}
            className={clsx(agora === i + 1 && 'agora')}
            lang="en"
            onClick={(e) => {
              clicou.current = true;
              mandar(i + 1, e.currentTarget);
            }}
            type="button"
          >
            <b>{acao}</b>
            <span>{valor}</span>
          </button>
        ))}
      </div>
      <div ref={fone} aria-hidden="true" className="fone" data-passo={passo}>
        <div className="fone-inicio">
          <i />
          <i />
          <i />
          <i />
          <i className="app" />
          <i />
        </div>
        <div className="fone-app">
          <div className="fone-barra">App</div>
          <div className="fone-campo">
            <span />
          </div>
          <div className="fone-ok">Confirm</div>
          <svg
            className="fone-feito"
            height="76"
            viewBox="0 0 64 64"
            width="76"
          >
            <circle cx="32" cy="32" r="30" />
            <path d="M19 33l9 9 18-20" />
          </svg>
        </div>
      </div>
      <span ref={dedo} aria-hidden="true" className="bolinha solta" />
    </div>
  );
}
