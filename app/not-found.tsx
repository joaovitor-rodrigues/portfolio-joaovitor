import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Aviso from "@/components/Aviso";
import { BOTAO_PRINCIPAL, BOTAO_SECUNDARIO } from "@/components/estilos";
import LinkSuave from "@/components/transicoes/LinkSuave";

export default function NotFound() {
  return (
    <>
      <Nav />
      <Aviso titulo="Esta página não existe" texto="O endereço pode ter mudado ou o projeto saiu do ar.">
        <LinkSuave href="/projetos" className={BOTAO_PRINCIPAL}>
          Ver projetos
        </LinkSuave>
        <LinkSuave href="/" className={BOTAO_SECUNDARIO}>
          Ir para o início
        </LinkSuave>
      </Aviso>
      <Footer convite={false} />
    </>
  );
}
