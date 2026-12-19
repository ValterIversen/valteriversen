'use client';

import clsx from 'clsx';
import {useTranslations} from 'next-intl';
import {useRef, useState} from 'react';
import useAoAparecer from '@/lib/useAoAparecer';

export default function TestLanes() {
  const t = useTranslations('TestAutomation');
  const lista = useRef(null);
  const [rolou, setRolou] = useState(false);
  useAoAparecer(lista, () => setRolou(true));

  return (
    <ul ref={lista} className={clsx('pistas', rolou && 'rolou')}>
      {['web', 'celular', 'api'].map((k) => (
        <li key={k}>
          <b>{t(k)}</b>
          <span>{t(`${k}Texto`)}</span>
          <i className="raia">
            <i className="bolinha" />
          </i>
        </li>
      ))}
    </ul>
  );
}
