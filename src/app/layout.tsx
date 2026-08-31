import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { ThemeProvider } from '@/components/ThemeProvider';
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "VocabVault - My Vocabulary Notebook",
  description: "Your personal vocabulary learning app with flashcards, quizzes, and spaced repetition.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={outfit.variable} suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}