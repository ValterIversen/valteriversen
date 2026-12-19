import {useTranslations} from 'next-intl';
import MarbleRun from './MarbleRun';
import {WHATSAPP} from '@/lib/links';

export default function Hero() {
  const t = useTranslations('Hero');

  return (
    <section
      aria-labelledby="titulo"
      className="abertura"
      data-bloco=""
      id="inicio"
    >
      <div className="faixa abertura-grade">
        <div className="abertura-texto">
          <p className="quem">{t('quem')}</p>
          <h1 id="titulo">{t('titulo')}</h1>
          <p className="sub">{t('texto')}</p>
          <p className="usa">{t('ferramentas')}</p>
          <div className="acoes">
            <a
              className="botao cheio"
              href={WHATSAPP}
              rel="noopener noreferrer"
              target="_blank"
            >
              {t('whatsapp')}
            </a>
            <a className="botao vazado" href="#projetos">
              {t('projetos')}
            </a>
          </div>
        </div>
        <MarbleRun />
      </div>
    </section>
  );
}
