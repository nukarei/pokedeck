import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { Header } from "@/components/header";
import { QueryProvider } from "@/components/query-provider";
import { auth } from "@/auth";
import { Footer } from "@/components/footer";
import { Toaster } from "sonner";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PokeDeck",
  description: "ポケモンカードゲームに関することを投稿できるサイトです",
};

export default async function RootLayout({
  children,
}: LayoutProps<"/">) {

  const session = await auth();
  const userId = session?.user?.id;

  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <QueryProvider key={userId ?? "guest"}>
          <Header />
          <div className="flex-1">{children}</div>
          
          <Footer />
          <Toaster richColors position="bottom-right" closeButton />
        </QueryProvider>
      </body>
    </html>
  );
}