"use client";

import Link from "next/link";
import { useRef } from "react";
import type { ComponentProps, MouseEvent } from "react";
import type { TipoTransicao } from "@/lib/transicoes";
import { useNavegacao } from "./Navegacao";

type Props = Omit<ComponentProps<typeof Link>, "href" | "prefetch" | "onClick"> & {
  href: string;
  tipo?: TipoTransicao;
  /** Slug do projeto: o still dentro deste link se transforma na capa da página. */
  capa?: string;
};

/** Link interno com transição. Pré-carrega a página quando o mouse, o dedo ou o foco chega nele. */
export default function LinkSuave({ href, tipo, capa, ...resto }: Props) {
  const { preparar, navegar } = useNavegacao();
  // Só pré-carrega se o mouse parar no link, não quando passa por cima a caminho de outro
  const espera = useRef<ReturnType<typeof setTimeout>>();

  function aoClicar(e: MouseEvent<HTMLAnchorElement>) {
    // Nova aba, nova janela e download seguem o comportamento normal do navegador
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navegar({
      href,
      tipo: tipo ?? (capa ? "capa" : "pagina"),
      capa,
      // O still pode estar fora deste link, como no título do filme de abertura
      capaSrc: (
        e.currentTarget.querySelector("img") ??
        (capa ? document.querySelector<HTMLImageElement>(`[data-capa="${CSS.escape(capa)}"] img`) : null)
      )?.currentSrc,
    });
  }

  return (
    <Link
      {...resto}
      href={href}
      prefetch={false}
      onClick={aoClicar}
      onPointerEnter={() => {
        espera.current = setTimeout(() => preparar(href), 60);
      }}
      onPointerLeave={() => clearTimeout(espera.current)}
      onTouchStart={() => preparar(href)}
      onFocus={() => preparar(href)}
    />
  );
}
