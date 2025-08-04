import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/components/providers/auth-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Urban Assist - Connect with Local Runners",
  description: "Urban Assist connects users with local runners for shopping, relocation, travel help, airport pickups, and errands. Book trusted local assistants on demand.",
  keywords: ["Urban Assist", "local runners", "errands", "shopping help", "relocation", "travel assistance", "airport pickup"],
  authors: [{ name: "Urban Assist Team" }],
  openGraph: {
    title: "Urban Assist - Connect with Local Runners",
    description: "Book trusted local assistants for shopping, relocation, travel help, and more.",
    url: "https://urbanassist.com",
    siteName: "Urban Assist",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Urban Assist - Connect with Local Runners",
    description: "Book trusted local assistants for shopping, relocation, travel help, and more.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
