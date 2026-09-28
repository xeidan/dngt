import type { Metadata } from "next";
import "./globals.css";
import { Web3Provider } from "@/components/providers/web3-provider";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.NODE_ENV === "development"
        ? "http://localhost:3001"
        : "https://dngt.io"),
  ),

  title: "DNGT — The Meme IPO | Presale",

  description:
    "DNGT — The Meme IPO. An independent digital asset concept inspired by the Dangote Refinery IPO. The DNGT presale is now live at ₦5.25 per token. Trading opens October 13, 2026.",

  keywords: [
    "DNGT",
    "DNGT token",
    "DNGT presale",
    "The Meme IPO",
    "crypto presale",
    "Base",
    "Nigeria crypto",
    "Dangote",
  ],

  openGraph: {
    title: "DNGT — The Meme IPO | Presale",
    description:
      "The DNGT presale is live. Get DNGT at the presale price of $0.00375. Trading opens October 13, 2026.",
    type: "website",
    siteName: "DNGT — The Meme IPO",
    images: [
      {
        url: "/dngt-og.png",
        width: 1200,
        height: 630,
        alt: "DNGT — The Meme IPO",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "DNGT — The Meme IPO | Presale",
    description:
      "The DNGT presale is live at $0.00375. Trading opens October 13, 2026.",
    images: ["/logo-h.png"],
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Web3Provider>{children}</Web3Provider>
      </body>
    </html>
  );
}