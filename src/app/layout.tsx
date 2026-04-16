import type { Metadata } from "next";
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
      <body>{children}</body>
    </html>
  );
}
