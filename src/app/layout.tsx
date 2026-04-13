import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#0b0b19",
};

export const metadata: Metadata = {
  title: "Ingressou — Sua Plataforma de Ingressos",
  description:
    "Compre ingressos para os melhores eventos da sua cidade. Festas, shows, teatro, esportes e muito mais com segurança e praticidade.",
  keywords: ["ingressos", "eventos", "festas", "shows", "comprar ingressos"],
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Ingressou",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
