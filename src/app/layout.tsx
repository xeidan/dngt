import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DNGT — The Meme IPO",
  description:
    "DNGT is an independent digital asset concept inspired by Nigeria's IPO culture.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
