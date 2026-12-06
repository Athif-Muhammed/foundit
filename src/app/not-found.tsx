"use client";

import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Home, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="flex-1 flex items-center justify-center py-12">
        <div className="max-w-md w-full text-center px-4">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="font-heading text-3xl font-bold">404</CardTitle>
              <p className="text-secondary-foreground">Page not found</p>
            </CardHeader>
            <CardContent>
              <p className="text-sm mb-6">
                The page you&rsquo;re looking for doesn&rsquo;t exist or has been removed.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button asChild>
                  <Link href="/">Back home <Home className="ml-2 h-4 w-4" /></Link>
                </Button>
                <Button variant="outline" onClick={() => window.location.reload()}>
                  <RefreshCw className="ml-2 h-4 w-4" /> Refresh
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
