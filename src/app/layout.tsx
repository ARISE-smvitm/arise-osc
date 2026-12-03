import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";
import CinematicLoader from "@/components/CinematicLoader";
import SakuraBackground from "@/components/SakuraBackground";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ARISE — Open Source Community | SMVITM",
  description:
    "The open source community at SMVITM. Learn Git, contribute to open source projects, and build software together across OSC, GDSC, IEEE CS, and ARC.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeInitScript = `
    (function() {
      try {
        var saved = localStorage.getItem("arise-theme");
        var meta = document.querySelector('meta[name="color-scheme"]');
        if (saved === "dark" || saved === "light") {
          document.documentElement.classList.toggle("dark", saved === "dark");
          if (meta) meta.setAttribute("content", saved);
        } else {
          var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
          document.documentElement.classList.toggle("dark", prefersDark);
          if (meta) meta.setAttribute("content", "light dark");
        }
      } catch (e) {}
    })();
  `;

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="relative min-h-full flex flex-col overflow-x-hidden bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans selection:bg-[#FF2A6D] selection:text-white">
        <CinematicLoader />
        <SakuraBackground />
        <CustomCursor />
        <Navbar />
        <main className="relative z-10 flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
