import type { Metadata } from "next";
import { Dela_Gothic_One, Inter } from "next/font/google";
import localFont from "next/font/local";
import { ScrollToTop } from "@/components/ScrollToTop";
import "./globals.css";

const medeoSans = localFont({
  src: "../../public/fonts/MedeoSansVariable.woff2",
  variable: "--font-medeo",
  display: "swap",
  weight: "100 900",
});

const medeoMono = localFont({
  src: "../../public/fonts/MedeoMonoVariable.woff2",
  variable: "--font-medeo-mono",
  display: "swap",
  weight: "100 900",
});

const delaGothicOne = Dela_Gothic_One({
  subsets: ["latin", "cyrillic"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Svidanka — приглашения с убегающей кнопкой «Нет»",
  description:
    "Собери личное приглашение с убегающей кнопкой «Нет» за 30 секунд и отправь ссылку в чат.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className={`${medeoSans.variable} ${medeoMono.variable} ${delaGothicOne.variable} ${inter.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--bg)] text-[var(--ink)] font-sans selection:bg-[var(--accent-soft)] selection:text-[var(--accent)]">
        <ScrollToTop />
        {children}
      </body>
    </html>
  );
}
