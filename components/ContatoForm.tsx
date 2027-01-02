"use client";

import { useEffect, useState } from "react";
import type { ComponentProps, FormEvent } from "react";
import { useNavegacao } from "@/components/transicoes/Navegacao";
import { BOTAO_PRINCIPAL } from "@/components/estilos";

interface Props {
  formspreeId: string;
  email?: { label: string; url: string };
}

const CAMPO =
  "w-full border-[1.5px] border-[#75787E] px-4 py-3 text-lg bg-white focus:outline-none focus:border-destaque focus:ring-1 focus:ring-destaque transition";

export default function ContatoForm({ formspreeId, email }: Props) {
  const { preparar, navegar } = useNavegacao();
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(false);

  useEffect(() => preparar("/contato/obrigado"), [preparar]);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEnviando(true);
    setErro(false);

    try {
      const res = await fetch(`https://formspree.io/f/${formspreeId}`, {
        method: "POST",
        body: new FormData(e.currentTarget),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(String(res.status));
      navegar({ href: "/contato/obrigado" });
    } catch {
      setErro(true);
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-5">
        <Campo rotulo="Nome" name="nome" type="text" autoComplete="name" required />
        <Campo rotulo="E-mail" name="email" type="email" autoComplete="email" required />
      </div>
      <div>
        <label htmlFor="mensagem" className="block font-semibold mb-1.5">
          Mensagem
        </label>
        <textarea
          id="mensagem"
          name="mensagem"
          required
          rows={6}
          aria-describedby="dica-mensagem"
          className={`${CAMPO} resize-y`}
        />
        <p id="dica-mensagem" className="mt-2 text-suave">
          Ajuda saber o tipo de projeto, a cidade e a data prevista.
        </p>
      </div>

      <div role="alert">
        {erro && (
          <p className="font-medium text-[#A31515]">
            A mensagem não foi enviada. Confira sua conexão e tente de novo
            {email && (
              <>
                , ou escreva para{" "}
                <a href={email.url} className="underline">
                  {email.label}
                </a>
              </>
            )}
            .
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={enviando}
        className={`${BOTAO_PRINCIPAL} w-full sm:w-auto text-lg disabled:opacity-60 disabled:cursor-not-allowed`}
      >
        {enviando ? "Enviando…" : "Enviar mensagem"}
      </button>
    </form>
  );
}

function Campo({ rotulo, name, ...resto }: ComponentProps<"input"> & { rotulo: string; name: string }) {
  return (
    <div>
      <label htmlFor={name} className="block font-semibold mb-1.5">
        {rotulo}
      </label>
      <input id={name} name={name} className={CAMPO} {...resto} />
    </div>
  );
}
