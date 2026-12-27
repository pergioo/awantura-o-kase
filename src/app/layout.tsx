import type { Metadata } from "next";
import { Montserrat, Geist_Mono } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "latin-ext"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const metadata: Metadata = {
  title: "Awantura o kasę",
  description: "Gra Awantura o kasę.",
};

const RootLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => (
  <html lang="pl" className="dark">
    <body
      className={`${montserrat.variable} ${geistMono.variable} antialiased`}
    >
      {children}
    </body>
  </html>
);

export { metadata };
export default RootLayout;
