import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "$BLACK — Black Market Trading Game",
  description: "Buy low. Sell high. Trust no one. Build your empire in 30 days.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
