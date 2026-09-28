import type { Metadata } from "next";
import "./globals.css";
import { Web3Provider } from "@/components/providers/web3-provider";

const siteUrl =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:3001"
    : "https://dngt.io");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "DNGT — The Meme IPO | DNGT Token",
    template: "%s | DNGT — The Meme IPO",
  },

  description:
    "DNGT — The Meme IPO. An independent digital asset project inspired by the cultural moment surrounding the Dangote Refinery IPO. Explore the DNGT token, presale, tokenomics and community. Trading opens October 13, 2026.",

  keywords: [
    "DNGT",
    "DNGT token",
    "DNGT crypto",
    "DNGT presale",
    "DNGT Meme IPO",
    "The Meme IPO",
    "DNGT Base",
    "DNGT cryptocurrency",
    "crypto token",
    "Base crypto",
  ],

  authors: [{ name: "DNGT — The Meme IPO" }],
  creator: "DNGT — The Meme IPO",
  publisher: "DNGT — The Meme IPO",

  applicationName: "DNGT — The Meme IPO",

  alternates: {
    canonical: "/",
  },

  icons: {
    icon: "/dngt-favicon-512.png",
    shortcut: "/dngt-favicon-512.png",
    apple: "/dngt-favicon-512.png",
  },

  openGraph: {
    type: "website",
    url: siteUrl,
    title: "DNGT — The Meme IPO | DNGT Token",
    description:
      "DNGT — The Meme IPO. An independent digital asset project inspired by the cultural moment surrounding the Dangote Refinery IPO. Explore the DNGT token, presale and tokenomics.",
    siteName: "DNGT — The Meme IPO",
    locale: "en_US",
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
    title: "DNGT — The Meme IPO | DNGT Token",
    description:
      "DNGT — The Meme IPO. Explore the DNGT token, presale and tokenomics. Trading opens October 13, 2026.",
    images: ["/dngt-og.png"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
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