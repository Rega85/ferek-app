import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Férek – bazar bez podvodníků",
  description: "Prodávejte a nakupujte z druhé ruky ve svém okolí. Chat a inzeráty hlídáme přes databázi podvodů Neklikni.cz.",
  applicationName: "Férek",
  appleWebApp: { capable: true, title: "Férek", statusBarStyle: "default" },
  keywords: "marketplace, bazar, inzeráty, prodej, nákup, bezpečný, ověřený, Česko",
  openGraph: {
    title: "Férek – bazar bez podvodníků",
    description: "Prodávejte a nakupujte z druhé ruky ve svém okolí. Chat hlídáme přes Neklikni.cz.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#00BFA6",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="cs">
      <body>
        {children}
      </body>
    </html>
  );
}
