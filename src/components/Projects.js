import {useTranslations} from 'next-intl';
import AndroidDemo from './AndroidDemo';
import CopyCommand from './CopyCommand';
import LoadFunnel from './LoadFunnel';
import SignaturePad from './SignaturePad';
import TestLanes from './TestLanes';
import {GITHUB} from '@/lib/links';

function Link({children, href}) {
  return (
    <a
      className="botao vazado"
      href={href}
      rel="noopener noreferrer"
      target="_blank"
    >
      {children}
    </a>
  );
}

function Site({descricao, href, id, imagem, texto, titulo}) {
  return (
    <article aria-labelledby={id} className="site">
      <a
        aria-labelledby={id}
        className="vitrine"
        href={href}
        rel="noopener noreferrer"
        target="_blank"
      >
        <img
          alt={descricao}
          height="594"
          loading="lazy"
          src={imagem}
          width="1280"
        />
      </a>
      <div>
        <h3 id={id}>{titulo}</h3>
        <p>{texto}</p>
      </div>
    </article>
  );
}

export default function Projects() {
  const t = useTranslations();

  return (
    <section aria-labelledby="t-projetos" className="projetos" id="projetos">
      <div className="faixa">
        <div className="bloco" data-bloco="">
          <div className="cabeca">
            <h2 id="t-projetos">{t('Projects.titulo')}</h2>
            <p>{t('Projects.intro')}</p>
          </div>
          <article aria-labelledby="t-android" className="p-android">
            <div className="p-texto">
              <h3 id="t-android">{t('AndroidLibrary.titulo')}</h3>
              <p>{t('AndroidLibrary.texto')}</p>
              <p className="forte">{t('AndroidLibrary.resultado')}</p>
              <CopyCommand comando="pip install robotframework-androiduiautomation" />
              <Link href="https://pypi.org/project/robotframework-androiduiautomation/">
                {t('AndroidLibrary.link')}
              </Link>
            </div>
            <AndroidDemo />
          </article>
        </div>

        <div className="bloco dupla" data-bloco="">
          <article aria-labelledby="t-tres" className="p-tres">
            <h3 id="t-tres">{t('TestAutomation.titulo')}</h3>
            <p>{t('TestAutomation.texto')}</p>
            <TestLanes />
            <Link href={`${GITHUB}/TestAutomatation-Robotframework`}>
              {t('TestAutomation.link')}
            </Link>
          </article>
          <article aria-labelledby="t-carga" className="p-carga">
            <LoadFunnel />
            <h3 id="t-carga">{t('LoadTest.titulo')}</h3>
            <p>{t('LoadTest.texto')}</p>
            <Link href={`${GITHUB}/k6-grafana-influxdb`}>
              {t('LoadTest.link')}
            </Link>
          </article>
        </div>

        <article
          aria-labelledby="t-rede"
          className="bloco p-rede"
          data-bloco=""
        >
          <SignaturePad />
          <div className="p-texto">
            <h3 id="t-rede">{t('Signature.titulo')}</h3>
            <p>{t('Signature.texto')}</p>
            <p>{t('Signature.texto2')}</p>
            <p className="nota">{t('Signature.nota')}</p>
            <Link href={`${GITHUB}/Neural-Network-signature-classification`}>
              {t('Signature.link')}
            </Link>
          </div>
        </article>

        <div className="bloco" data-bloco="">
          <Site
            descricao={t('Websites.juliaImagem')}
            href="https://juliaxavier.vercel.app/"
            id="t-julia"
            imagem="/julia.webp"
            texto={t('Websites.juliaTexto')}
            titulo={t('Websites.juliaTitulo')}
          />
          <article aria-labelledby="t-testlink" className="p-linha">
            <h3 id="t-testlink">{t('TestLink.titulo')}</h3>
            <p>{t('TestLink.texto')}</p>
            <Link href={`${GITHUB}/testlink-docker`}>{t('TestLink.link')}</Link>
          </article>
        </div>
      </div>
    </section>
  );
}
