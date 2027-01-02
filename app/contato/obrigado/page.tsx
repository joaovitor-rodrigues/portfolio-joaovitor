import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Aviso, { BOTAO_PRINCIPAL } from "@/components/Aviso";
import LinkSuave from "@/components/transicoes/LinkSuave";

export const metadata: Metadata = {
  title: "Mensagem enviada | João Vitor Rodrigues",
  robots: { index: false },
};

export default function ObrigadoPage() {
  return (
    <>
      <Nav />
      <Aviso titulo="Mensagem enviada" texto="Obrigado pelo contato! Respondo assim que possível, no e-mail que você informou.">
        <LinkSuave href="/projetos" className={BOTAO_PRINCIPAL}>
          Ver projetos
        </LinkSuave>
      </Aviso>
      <Footer convite={false} />
    </>
  );
}
