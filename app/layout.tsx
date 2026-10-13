import type { Metadata, Viewport } from "next";
import { Archivo, Fraunces } from "next/font/google";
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
  // Lets iPhones open the app full-screen from the home screen (needed for notifications).
  appleWebApp: {
    capable: true,
    title: "IRTH Coffee",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#F3E9D7",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
