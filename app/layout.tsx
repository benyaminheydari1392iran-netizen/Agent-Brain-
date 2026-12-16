import type { Metadata, Viewport } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";
import Background from "@/components/Background";

const vazir = Vazirmatn({ subsets: ["arabic", "latin"], variable: "--font-vazir", display: "swap" });

export const metadata: Metadata = {
  title: "مغز ایجنت‌ها",
  description: "حافظه‌ی مشترک شما و همه‌ی ایجنت‌های هوش مصنوعی‌تان",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#7c5cff" };

// Applies the saved day/night theme before paint to avoid a flash.
const themeScript = `try{var t=localStorage.getItem('ab-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={vazir.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans">
        <Background />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
