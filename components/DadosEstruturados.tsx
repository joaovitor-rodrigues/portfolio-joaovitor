/** JSON-LD: descreve a página para o Google. O escape de "<" impede que um texto feche a tag. */
export default function DadosEstruturados({ dados }: { dados: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(dados).replace(/</g, "\\u003c") }}
    />
  );
}
