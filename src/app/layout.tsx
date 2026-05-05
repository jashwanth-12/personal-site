import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jashwanth Pedapudi",
  description: "Software engineer. Building systems at scale.",
  openGraph: {
    title: "Jashwanth Pedapudi",
    description: "Software engineer. Building systems at scale.",
    url: "https://jashwanthpedapudi.com",
    type: "website",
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
        {children}
        <Script
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "149c7c0898c64315bdcb61d6acb12d75"}'
        />
      </body>
    </html>
  );
}
