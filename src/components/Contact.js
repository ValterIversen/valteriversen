import {useTranslations} from 'next-intl';
import {GITHUB, LINKEDIN, WHATSAPP} from '@/lib/links';

export default function Contact() {
  const t = useTranslations('Contact');

  return (
    <section aria-labelledby="t-contato" className="contato" id="contato">
      <div className="faixa contato-grade" data-bloco="">
        <div aria-hidden="true" className="chegada" id="chegada">
          <i />
        </div>
        <div>
          <h2 id="t-contato">{t('titulo')}</h2>
          <p className="contato-texto">{t('texto')}</p>
          <div className="acoes">
            <a
              className="botao cheio grande"
              href={WHATSAPP}
              rel="noopener noreferrer"
              target="_blank"
            >
              {t('whatsapp')}
            </a>
            <a
              className="botao vazado grande"
              href={LINKEDIN}
              rel="me noopener noreferrer"
              target="_blank"
            >
              LinkedIn
            </a>
            <a
              className="botao vazado grande"
              href={GITHUB}
              rel="me noopener noreferrer"
              target="_blank"
            >
              GitHub
            </a>
          </div>
          <p className="telefone">+55 17 99112-9720</p>
        </div>
      </div>
    </section>
  );
}
