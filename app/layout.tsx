import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Smart To-Do App",
  description: "AI-powered task management with smart scheduling and priority suggestions",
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
