import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { siteConfig } from "@/config/site";
import { ThemeProvider } from "@/components/theme/ThemeContext";
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";

const outfitFont = localFont({
  src: "./fonts/Outfit-Variable.woff2",
  weight: "700 900",
  display: "swap",
  variable: "--font-outfit",
});

const plusJakartaFont = localFont({
  src: "./fonts/PlusJakartaSans-Variable.woff2",
  weight: "400 800",
  display: "swap",
  variable: "--font-plus-jakarta",
});

const jetbrainsMonoFont = localFont({
  src: "./fonts/JetBrainsMono-Variable.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: siteConfig.title,
  description: siteConfig.description,
  keywords: [
    "Saswat Ranjan Mohanty",
    "Software Engineer",
    "Full-Stack Developer",
    "Applied AI",
    "NetTantra Technologies",
    "AWS Bedrock",
    "Agentic AI",
    "RAG Pipelines",
    "pgvector",
    "Next.js",
    "React 19",
    "TypeScript",
    "Python FastAPI",
    "WebRTC",
    "FFmpeg",
  ],
  authors: [{ name: "Saswat Ranjan Mohanty" }],
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    locale: "en_US",
    type: "website",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

const themeInitScript = `
(function() {
  try {
    localStorage.removeItem('portfolio_aesthetic');
    document.documentElement.removeAttribute('data-aesthetic');
    var theme = localStorage.getItem('portfolio_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-theme="dark"
      className={`${outfitFont.variable} ${plusJakartaFont.variable} ${jetbrainsMonoFont.variable} dark antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen flex flex-col bg-theme-base text-theme-primary">
        <ThemeProvider>
          <SmoothScrollProvider>
            <Navbar />
            <div className="flex-1 flex flex-col">{children}</div>
            <Footer />
          </SmoothScrollProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
