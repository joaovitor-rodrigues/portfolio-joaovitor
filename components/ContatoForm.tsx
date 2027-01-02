"use client";

import { useEffect, useState } from "react";
import type { ComponentProps, FormEvent } from "react";
import { useNavegacao } from "@/components/transicoes/Navegacao";

interface Props {
  formspreeId: string;
  email?: { label: string; url: string };
}

const CAMPO =
  "w-full border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-400 transition";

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
    <form onSubmit={enviar} className="space-y-4">
      <Campo rotulo="Nome" name="nome" type="text" autoComplete="name" required placeholder="Seu nome" />
      <Campo rotulo="E-mail" name="email" type="email" autoComplete="email" required placeholder="seu@email.com" />
      <div>
        <label htmlFor="mensagem" className="block text-sm font-medium text-[#374151] mb-1">
          Mensagem
        </label>
        <textarea
          id="mensagem"
          name="mensagem"
          required
          rows={5}
          className={`${CAMPO} resize-none`}
          placeholder="Conte sobre seu projeto..."
        />
      </div>

      <div role="alert" className="!mt-0">
        {erro && (
          <p className="mt-4 text-sm text-red-600">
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
        className="px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
      >
        {enviando ? "Enviando…" : "Enviar mensagem"}
      </button>
    </form>
  );
}

function Campo({ rotulo, name, ...resto }: ComponentProps<"input"> & { rotulo: string; name: string }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-[#374151] mb-1">
        {rotulo}
      </label>
      <input id={name} name={name} className={CAMPO} {...resto} />
    </div>
  );
}
