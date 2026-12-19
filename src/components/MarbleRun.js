'use client';

import {useTranslations} from 'next-intl';
import {useEffect, useRef, useState} from 'react';
import {TOTAL, carregarThree, criar, temWebGL} from '@/lib/pista';

/* Pista 3D da abertura: com testes todas chegam; sem testes faltam peças e elas caem. */
export default function MarbleRun() {
  const t = useTranslations('MarbleRun');
  const cena = useRef(null);
  const tela = useRef(null);
  const codigo = useRef(null);
  const cliente = useRef(null);
  const controle = useRef(null);
  const [comTestes, setComTestes] = useState(true);
  const [placar, setPlacar] = useState(null);
  const [imagem, setImagem] = useState(null);

  useEffect(() => {
    const quadro = cena.current,
      palco = tela.current,
      placaCodigo = codigo.current,
      placaCliente = cliente.current;
    const calma = window.matchMedia('(prefers-reduced-motion: reduce)');
    const saida = new AbortController();
    const relogios = [];
    const observadores = [];
    let viva = true,
      pista = null,
      usandoImagem = false,
      rodada = 0,
      ultimo = true,
      aoTerminar = null;

    function depois(f, ms) {
      const id = setTimeout(() => viva && f(), ms);
      relogios.push(id);
      return id;
    }
    function marcar(sim) {
      ultimo = sim;
      setComTestes(sim);
    }
    function placas() {
      if (!pista) return;
      const r = pista.rotulos(),
        W = quadro.clientWidth;
      [
        [placaCodigo, r.codigo],
        [placaCliente, r.cliente]
      ].forEach(([e, p]) => {
        const w = e.offsetWidth,
          x = Math.max(4, Math.min(W - w - 4, p.x - w * 0.5));
        e.style.transform = `translate(${x}px,${Math.max(2, p.y - e.offsetHeight)}px)`;
        e.classList.add('ativa');
      });
    }
    function tamanho() {
      if (!pista || !quadro.clientWidth) return;
      pista.tamanho(quadro.clientWidth, quadro.clientHeight);
      placas();
    }
    function rodar(sim) {
      const minha = ++rodada;
      marcar(sim);
      if (!pista) {
        /* sem 3D: a imagem mostra o mesmo resultado */
        usandoImagem = true;
        setImagem(sim ? '/pista-com.webp' : '/pista-sem.webp');
        setPlacar({tipo: 'fim', c: sim ? TOTAL : 2});
        return;
      }
      if (calma.matches) {
        setPlacar({tipo: 'fim', c: pista.parado(sim)});
        return;
      }
      pista.limpar();
      pista.testes(sim);
      setPlacar({tipo: 'conta', c: 0});
      depois(
        () => {
          if (minha !== rodada) return;
          aoTerminar = (c) => setPlacar({tipo: 'fim', c});
          pista.soltar(TOTAL, sim ? 1 : 0);
        },
        sim ? 780 : 520
      );
    }
    /* abertura: a pista se monta, a primeira bolinha cai no buraco, a peça entra e as outras chegam */
    function primeira() {
      if (rodada) return;
      marcar(false);
      pista.soltar(1, 0.9);
    }
    function mostrarImagem() {
      if (usandoImagem) return;
      rodar(true);
      rodada = 0;
    }

    controle.current = rodar;
    if (!temWebGL()) mostrarImagem();
    else {
      const socorro = depois(mostrarImagem, 3500);
      carregarThree(15000)
        .then((THREE) => {
          if (!viva) return;
          clearTimeout(socorro);
          const canvas = document.createElement('canvas');
          palco.append(canvas);
          pista = criar(THREE, canvas, {
            meio: primeira,
            placar(c, caidas) {
              if (!viva) return;
              if (rodada) setPlacar({tipo: 'conta', c});
              else if (caidas) {
                setPlacar({tipo: 'vao'});
                depois(() => {
                  if (!rodada) rodar(true);
                }, 1000);
              }
            },
            terminou(c) {
              if (viva && aoTerminar) {
                const f = aoTerminar;
                aoTerminar = null;
                f(c);
              }
            }
          });
          tamanho();
          if (usandoImagem || calma.matches) {
            setImagem(null);
            rodada++;
            marcar(ultimo);
            setPlacar({tipo: 'fim', c: pista.parado(ultimo)});
          }
          const vista = new IntersectionObserver((es) =>
            pista.ligar(es[es.length - 1].isIntersecting)
          );
          const medida = new ResizeObserver(tamanho);
          vista.observe(quadro);
          medida.observe(quadro);
          observadores.push(vista, medida);
          if (window.matchMedia('(hover: hover)').matches && !calma.matches) {
            quadro.closest('section').addEventListener(
              'pointermove',
              (e) => {
                pista.olharPara(
                  (e.clientX / innerWidth) * 2 - 1,
                  (e.clientY / innerHeight) * 2 - 1
                );
              },
              {signal: saida.signal}
            );
          }
        })
        .catch(() => {
          if (!viva) return;
          clearTimeout(socorro);
          mostrarImagem();
        });
    }
    return () => {
      viva = false;
      relogios.forEach(clearTimeout);
      observadores.forEach((o) => o.disconnect());
      saida.abort();
      if (pista) pista.desligar();
      palco.replaceChildren();
    };
  }, []);

  let titulo = '\u00a0',
    texto = '',
    estado;
  if (placar?.tipo === 'vao') {
    titulo = t('vao');
    texto = t('vaoTexto');
    estado = 'falha';
  } else if (placar) {
    const {c, tipo} = placar;
    titulo = t('conta', {c, n: TOTAL});
    texto =
      tipo === 'conta'
        ? t('chegando')
        : t(
            c === TOTAL
              ? 'todas'
              : c === 0
                ? 'nenhuma'
                : c === 1
                  ? 'uma'
                  : 'algumas'
          );
    if (tipo === 'fim') estado = c === TOTAL ? 'ok' : 'falha';
  }

  return (
    <div className="maquina">
      <div ref={cena} className="maquina-cena">
        <div ref={tela} aria-label={t('descricao')} role="img">
          {null}
        </div>
        {imagem && (
          <img
            alt=""
            className="reserva"
            height="960"
            src={imagem}
            width="1100"
          />
        )}
        <span ref={codigo} className="placa placa-codigo">
          {t('codigo')}
        </span>
        <span ref={cliente} className="placa placa-cliente">
          {t('cliente')}
        </span>
      </div>
      <div className="painel">
        <div aria-label={t('chave')} className="chave" role="group">
          <button
            aria-pressed={!comTestes}
            onClick={() => controle.current(false)}
            type="button"
          >
            {t('sem')}
          </button>
          <button
            aria-pressed={comTestes}
            onClick={() => controle.current(true)}
            type="button"
          >
            {t('com')}
          </button>
        </div>
        <p className="placar" data-estado={estado}>
          <b>{titulo}</b>
          <span>{texto}</span>
        </p>
        <p className="so-leitor" role="status">
          {estado ? `${titulo} ${texto}` : ''}
        </p>
      </div>
    </div>
  );
}
