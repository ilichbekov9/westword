import type { Metadata } from "next";
import "./globals.css";
import "./reading.css";
export const metadata: Metadata = {
  title:"Westword 6.0 — английский каждый день",
  description:"Английские уроки, книги с интерактивным переводом, Web Speech и ИИ-репетитор Gemini + Groq.",
  icons:{icon:"/favicon.svg"},
};
export default function RootLayout({children}: {children: React.ReactNode}) {
  return <html lang="ru"><body>{children}</body></html>;
}
