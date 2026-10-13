import type { Metadata, Viewport } from "next";
import { Archivo, Fraunces } from "next/font/google";
import { NameGate } from "@/components/name-gate";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "IRTH Coffee",
  description: "Order your coffee at the IRTH office",
};

export const viewport: Viewport = {
  themeColor: "#FBF5EA",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <NameGate>{children}</NameGate>
      </body>
    </html>
  );
}
