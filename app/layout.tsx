export const dynamic = "force-dynamic";

import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import NavegacaoProvider from "@/components/transicoes/Navegacao";
import { NOME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${NOME} | Produtor e realizador audiovisual`,
  description: "Produtor e realizador audiovisual em Porto Alegre.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-sans antialiased bg-white text-[#111118]`}>
        {/* Fica fora das páginas: o Next leva o foco ao primeiro elemento da página nova */}
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-purple-600 focus:text-white"
        >
          Pular para o conteúdo
        </a>
        <NavegacaoProvider>{children}</NavegacaoProvider>
      </body>
    </html>
  );
}
