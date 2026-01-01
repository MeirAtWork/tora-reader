import type { Metadata } from "next";
import { Frank_Ruhl_Libre, Heebo } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { EditorProvider } from "./EditorContext";

const frankRuhlLibre = Frank_Ruhl_Libre({
  variable: "--font-frank-ruhl",
  subsets: ["hebrew", "latin"],
  display: "swap",
});

const stamFont = localFont({
  src: "../assets/ShlomoStam.ttf",
  variable: "--font-stam",
  display: "swap",
});

const heebo = Heebo({
  variable: "--font-heebo",
  subsets: ["hebrew", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Minimalist Text Editor",
  description: "A distraction-free writing and reading experience",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl">
      <body
        className={`${frankRuhlLibre.variable} ${stamFont.variable} ${heebo.variable} antialiased`}
      >
        <EditorProvider>
          {children}
        </EditorProvider>
      </body>
    </html>
  );
}
