import type { Metadata } from "next";
import "./globals.css";
import "./reading.css";
export const metadata: Metadata = {
  title:"Westword — английский каждый день",
  description:"Пять новых слов в день, аудирование и диалоги из жизни в США. Книги с переводом и американской озвучкой для A1, A2, B1 и B2.",
  icons:{icon:"/favicon.svg"},
};
export default function RootLayout({children}: {children: React.ReactNode}) {
  return <html lang="ru"><body>{children}</body></html>;
}
