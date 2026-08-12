import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { ThemeProvider } from "next-themes";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Media Education Platform",
    template: "%s | Media Education Platform",
  },
  description:
    "Learn photography, videography, editing, journalism, and AI-powered content creation — from beginner to professional.",
  openGraph: {
    title: "Media Education Platform",
    description:
      "Learn photography, videography, editing, journalism, and AI-powered content creation.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body className="antialiased">
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            {children}
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
