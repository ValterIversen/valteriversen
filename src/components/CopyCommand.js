'use client';

import {useTranslations} from 'next-intl';
import {useEffect, useRef, useState} from 'react';

export default function CopyCommand({comando}) {
  const t = useTranslations('AndroidLibrary');
  const codigo = useRef(null);
  const [estado, setEstado] = useState('copiar');

  useEffect(() => {
    if (estado === 'copiar') return;
    const id = setTimeout(() => setEstado('copiar'), 1600);
    return () => clearTimeout(id);
  }, [estado]);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(comando);
      setEstado('copiado');
    } catch {
      /* navegador sem permissão: deixa o comando selecionado para copiar à mão */
      window.getSelection().selectAllChildren(codigo.current);
      setEstado('selecionado');
    }
  }

  return (
    <div className="comando">
      <code ref={codigo}>{comando}</code>
      <button onClick={copiar} type="button">
        {t(estado)}
      </button>
    </div>
  );
}
