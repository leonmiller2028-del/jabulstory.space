import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { GameProvider } from "@/context/GameContext";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JabulStory - The Ultimate Jabul Token Casino",
  description: "Play Crash, Dice, Mines, Slots and more with Jabul tokens. The most exciting crypto casino experience.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <GameProvider>
          <Navbar />
          <Sidebar />
          <main className="ml-16 md:ml-60 mt-16 min-h-[calc(100vh-4rem)]">
            {children}
          </main>
        </GameProvider>
      </body>
    </html>
  );
}
