import {useTranslations} from 'next-intl';

/* Para colocar a foto: salve o arquivo em /public e escreva o caminho aqui, por exemplo '/valter.jpg'. */
const FOTO = null;

const FERRAMENTAS = [
  ['sites', 'Robot Framework, Selenium, Playwright, JavaScript'],
  ['android', 'Robot Framework, uiautomator2, Python'],
  ['apis', 'Robot Framework'],
  ['carga', 'K6, JMeter, Grafana'],
  ['gestao', 'TestLink, Docker']
];

export default function Experience() {
  const t = useTranslations('Experience');

  return (
    <section aria-labelledby="t-exp" className="experiencia" id="experiencia">
      <div className="faixa bloco" data-bloco="">
        <div className="exp-grade">
          {FOTO ? (
            <img alt="Valter Iversen" className="foto" src={FOTO} />
          ) : (
            <div className="foto reservada">
              <span>{t('foto')}</span>
            </div>
          )}
          <h2 id="t-exp">{t('titulo')}</h2>
          <div className="exp-item antes">
            <p className="tempo">{t('antesTempo')}</p>
            <h3>{t('antesTitulo')}</h3>
            <p>{t('antesTexto')}</p>
          </div>
          <div className="exp-item startup">
            <p className="tempo">{t('startupTempo')}</p>
            <h3>{t('startupTitulo')}</h3>
            <p>{t('startupTexto')}</p>
            <ul>
              <li>{t('startupItem1')}</li>
              <li>{t('startupItem2')}</li>
              <li>{t('startupItem3')}</li>
            </ul>
          </div>
          <div className="exp-item hoje">
            <p className="tempo">{t('hojeTempo')}</p>
            <h3>{t('hojeTitulo')}</h3>
            <p>{t('hojeTexto')}</p>
            <ul>
              <li>{t('hojeItem1')}</li>
              <li>{t('hojeItem2')}</li>
            </ul>
          </div>
        </div>
        <div className="ferramentas">
          <h3>{t('ferramentas')}</h3>
          <dl>
            <div>
              <dt>{t('ia')}</dt>
              <dd>{t('iaNome')}</dd>
            </div>
            {FERRAMENTAS.map(([k, nomes]) => (
              <div key={k}>
                <dt>{t(k)}</dt>
                <dd>{nomes}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
