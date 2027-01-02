export const dynamic = "force-dynamic";

import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import NavegacaoProvider from "@/components/transicoes/Navegacao";
import { NOME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${NOME} | Produtor e realizador audiovisual`,
  description: "Produtor e realizador audiovisual em Porto Alegre.",
};

export const viewport: Viewport = {
  themeColor: "#E7E8EA",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${archivo.variable} font-sans antialiased`}>
        {/* Fica fora das páginas: o Next leva o foco ao primeiro elemento da página nova */}
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:px-4 focus:py-2 focus:rounded-full focus:bg-destaque focus:text-sobre-destaque"
        >
          Pular para o conteúdo
        </a>
        <NavegacaoProvider>{children}</NavegacaoProvider>
      </body>
    </html>
  );
}
