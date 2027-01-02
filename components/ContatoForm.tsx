"use client";

import { useEffect, useState } from "react";
import type { ComponentProps, FormEvent } from "react";
import { useNavegacao } from "@/components/transicoes/Navegacao";

interface Props {
  formspreeId: string;
  email?: { label: string; url: string };
}

const CAMPO =
  "w-full border border-[#9CA3AF] rounded-lg px-4 py-3 text-base bg-white placeholder:text-[#6B7280] focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-300 transition";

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
        <label htmlFor="mensagem" className="block text-sm font-medium mb-1.5">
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
        <p id="dica-mensagem" className="mt-1.5 text-sm text-[#6B7280]">
          Ajuda saber o tipo de projeto, a cidade e a data prevista.
        </p>
      </div>

      <div role="alert">
        {erro && (
          <p className="text-sm text-[#B91C1C]">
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
        className="w-full sm:w-auto px-7 py-3.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
      >
        {enviando ? "Enviando…" : "Enviar mensagem"}
      </button>
    </form>
  );
}

function Campo({ rotulo, name, ...resto }: ComponentProps<"input"> & { rotulo: string; name: string }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium mb-1.5">
        {rotulo}
      </label>
      <input id={name} name={name} className={CAMPO} {...resto} />
    </div>
  );
}
