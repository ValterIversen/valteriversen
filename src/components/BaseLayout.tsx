import {Figtree, Gabarito} from 'next/font/google';
import {NextIntlClientProvider} from 'next-intl';
import {getMessages} from 'next-intl/server';
import {ReactNode} from 'react';
import Navigation from '@/components/Navigation';

const gabarito = Gabarito({subsets: ['latin'], variable: '--font-gabarito'});
const figtree = Figtree({subsets: ['latin'], variable: '--font-figtree'});

type Props = {
  children: ReactNode;
  locale: string;
};

export default async function BaseLayout({children, locale}: Props) {
  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();

  return (
    <html className={`${gabarito.variable} ${figtree.variable}`} lang={locale}>
      <body>
        <noscript>
          <style>{'.maquina, .trilho, .viajante { display: none; }'}</style>
        </noscript>
        <NextIntlClientProvider messages={messages}>
          <Navigation />
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
