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
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
