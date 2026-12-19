import {setRequestLocale} from 'next-intl/server';
import Contact from '@/components/Contact';
import Experience from '@/components/Experience';
import Hero from '@/components/Hero';
import PageRail from '@/components/PageRail';
import Projects from '@/components/Projects';

type Props = {
  params: {locale: string};
};

export default function IndexPage({params: {locale}}: Props) {
  // Enable static rendering
  setRequestLocale(locale);

  return (
    <main id="conteudo">
      <Hero />
      <Projects />
      <Experience />
      <Contact />
      <PageRail />
    </main>
  );
}
