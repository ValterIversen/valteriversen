'use client';

import clsx from 'clsx';
import {useLocale, useTranslations} from 'next-intl';
import {useEffect, useRef, useState} from 'react';
import LocaleSwitcher from './LocaleSwitcher';
import Logo from './Logo';

export default function Navigation() {
  const t = useTranslations('Navigation');
  const locale = useLocale();
  const [aberto, setAberto] = useState(false);
  const topo = useRef<HTMLElement>(null);
  const botao = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!aberto) return;

    function aoTeclar(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setAberto(false);
      botao.current?.focus();
    }
    function aoClicar(event: MouseEvent) {
      if (!topo.current?.contains(event.target as Node)) setAberto(false);
    }

    document.addEventListener('keydown', aoTeclar);
    document.addEventListener('click', aoClicar);
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      document.removeEventListener('click', aoClicar);
    };
  }, [aberto]);

  /* O Next ignora o "voltar" para endereços com # (como /pt#projetos).
     Se o idioma do endereço mudou, recarrega para a página acompanhar. */
  useEffect(() => {
    function aoVoltar(event: PopStateEvent) {
      const doEndereco = window.location.pathname.split('/')[1];
      if (!event.state && doEndereco !== locale) window.location.reload();
    }
    window.addEventListener('popstate', aoVoltar);
    return () => window.removeEventListener('popstate', aoVoltar);
  }, [locale]);

  const fechar = () => setAberto(false);

  return (
    <>
      <a className="pular" href="#conteudo">
        {t('pular')}
      </a>
      <header ref={topo} className="topo" id="topo">
        <div className="faixa topo-linha">
          <a aria-label="Valter Iversen" className="marca" href="#inicio">
            <Logo />
          </a>
          <button
            ref={botao}
            aria-controls="menu"
            aria-expanded={aberto}
            className="menu-botao"
            onClick={() => setAberto(!aberto)}
            type="button"
          >
            {t('menu')}
          </button>
          <nav
            aria-label={t('principal')}
            className={clsx('menu', aberto && 'aberto')}
            id="menu"
          >
            <a href="#projetos" onClick={fechar}>
              {t('projetos')}
            </a>
            <a href="#experiencia" onClick={fechar}>
              {t('experiencia')}
            </a>
            <a href="#contato" onClick={fechar}>
              {t('contato')}
            </a>
          </nav>
          <LocaleSwitcher />
        </div>
      </header>
    </>
  );
}
