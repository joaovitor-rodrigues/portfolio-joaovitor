"use client";

import Nav from "@/components/Nav";
import Aviso from "@/components/Aviso";
import { BOTAO_PRINCIPAL } from "@/components/estilos";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <>
      <Nav />
      <Aviso titulo="Não foi possível carregar a página" texto="O conteúdo não respondeu. Tente de novo em alguns segundos.">
        <button type="button" onClick={reset} className={BOTAO_PRINCIPAL}>
          Tentar de novo
        </button>
      </Aviso>
    </>
  );
}
