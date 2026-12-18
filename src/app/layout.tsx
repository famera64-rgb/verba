import type { Metadata } from "next";
import { JetBrains_Mono, Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import { VerbaTooltip } from "@/components/ui/VerbaTooltip";
import "./globals.css";
import "./study.css";
import "./controls.css";
import "./feedback.css";
import "./word-picker.css";
import "./dictionary.css";
import "./library.css";
import "./reading.css";
import "./qa.css";
import "./speaking.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Verba · 在语境中学英语",
  icons: { icon: { url: "/brand/v.svg", type: "image/svg+xml" } },
  description: "让同一批词贯穿记忆、阅读和口语练习，把读得懂的词变成自己说得出的话。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${plusJakarta.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        {children}
        <VerbaTooltip />
      </body>
    </html>
  );
}
