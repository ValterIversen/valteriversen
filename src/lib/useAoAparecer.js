import {useEffect, useRef} from 'react';

/* Chama a função uma única vez, quando metade do elemento aparece na tela. */
export default function useAoAparecer(elemento, funcao) {
  const atual = useRef(funcao);
  atual.current = funcao;

  useEffect(() => {
    const vista = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        vista.disconnect();
        atual.current();
      },
      {threshold: 0.5}
    );
    vista.observe(elemento.current);
    return () => vista.disconnect();
  }, [elemento]);
}
