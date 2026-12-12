import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FoundIt — Lost something? Let's find it.",
  description: "A community-powered lost-and-found platform for colleges and campuses.",
  openGraph: {
    title: "FoundIt — Lost something? Let's find it.",
    description: "A community-powered lost-and-found platform for colleges and campuses.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-md"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
