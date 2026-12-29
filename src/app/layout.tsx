import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#4f46e5" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0f19" },
  ],
};

export const metadata: Metadata = {
  title: "Livinova Sri Lanka — Everyday Home, Kitchen, Beauty & Tech Essentials",
  description:
    "Shop 378+ practical home organizers, kitchen tools, personal care, baby essentials & everyday electronics in Sri Lanka. Islandwide delivery & direct WhatsApp ordering.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Livinova",
  },
  keywords: [
    "Livinova",
    "Sri Lanka online store",
    "home and kitchen Sri Lanka",
    "beauty products Sri Lanka",
    "gadgets Sri Lanka",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Figtree:wght@400;500;600;700&family=Noto+Sans+Sinhala:wght@400;500;600;700;800&display=swap"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const t = localStorage.getItem('lv-theme');
                if (t === 'dark') {
                  document.documentElement.classList.add('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="font-sans selection:bg-indigo-600 selection:text-white min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
