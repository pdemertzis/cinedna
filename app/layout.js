import { Cormorant_Garamond, DM_Mono, EB_Garamond, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/lib/LanguageContext";
import AppNavbar from "@/components/AppNavbar";
import { Analytics } from "@vercel/analytics/react";
import AppFooter from "@/components/AppFooter";
import { SITE_URL } from "@/lib/siteUrl";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["400", "500", "600"],
});

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

// Neither of the two above has Greek letters. These are their closest matches
// that do, and only take over for the characters the first ones lack.
const greekSerif = EB_Garamond({
  variable: "--font-greek-serif",
  subsets: ["greek"],
  style: ["normal", "italic"],
});

const greekMono = JetBrains_Mono({
  variable: "--font-greek-mono",
  subsets: ["greek"],
});

export const metadata = {
  // Canonical URLs live on the pages: set here, every page would claim to be
  // the home page. Domain-agnostic base URL, sourced from NEXT_PUBLIC_SITE_URL.
  metadataBase: new URL(SITE_URL),
  title: "CineDNA — Ανακάλυψε το κινηματογραφικό σου DNA",
  description: "Βάλε 3 ταινίες που αγαπάς και ανακάλυψε το κινηματογραφικό σου DNA. Προσωποποιημένες προτάσεις ταινιών που δεν θα έβρισκες μόνος σου.",
  openGraph: {
    title: "CineDNA — Ανακάλυψε το κινηματογραφικό σου DNA",
    description: "Βάλε 3 ταινίες που αγαπάς και ανακάλυψε το κινηματογραφικό σου DNA.",
    url: SITE_URL,
    siteName: "CineDNA",
    locale: "el_GR",
    type: "website",
    images: [{ url: "/api/og/default", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CineDNA",
    description: "Βάλε 3 ταινίες που αγαπάς και ανακάλυψε το κινηματογραφικό σου DNA.",
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png" },
    ],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "CineDNA",
  url: SITE_URL,
  applicationCategory: "EntertainmentApplication",
  inLanguage: ["el", "en"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="el" className={`${cormorant.variable} ${dmMono.variable} ${greekSerif.variable} ${greekMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LanguageProvider>
          <AppNavbar />
          <div style={{ paddingTop: "56px", minHeight: "100vh" }}>{children}</div>
          <AppFooter />
          <Analytics />
        </LanguageProvider>
      </body>
    </html>
  );
}
