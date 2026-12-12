import Link from "next/link";
import { MapPin, Mail, ShieldCheck, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ListingCard } from "@/components/listing-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { publicClient } from "@/lib/backend";
import { listItems } from "../../lib/items";

const HOW_IT_WORKS = [
  {
    step: 1,
    title: "Report your item",
    description: "Share what you lost or found with title, category, location, and optional images.",
  },
  {
    step: 2,
    title: "Get matched",
    description: "Our matching engine compares lost and found reports to find potential matches.",
  },
  {
    step: 3,
    title: "Claim and recover",
    description: "Submit a claim with private identifying details to verify ownership and arrange return.",
  },
];

const CATEGORIES = [
  "Electronics",
  "Accessories",
  "Bags",
  "Keys",
  "Clothing",
  "Books",
  "ID & Documents",
  "Other",
];

export default async function Home() {
  const client = await publicClient();
  const result = client ? await listItems(client, { pageSize: 6 }) : null;
  const activeItems = result?.data?.items ?? [];
  const unavailable = !result || result.error;

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Navbar />
      <main id="main-content" className="flex-1">
        <section className="px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-primary mb-5">
              Campus Lost &amp; Found
            </span>
            <h1 className="font-heading text-4xl sm:text-5xl font-bold tracking-tight mb-5">
              Lost something? Let&rsquo;s find it.
            </h1>
            <p className="text-lg sm:text-xl text-secondary-foreground max-w-2xl mx-auto leading-relaxed mb-9">
              A community-powered lost-and-found platform for colleges and campuses.
              Report what you&rsquo;ve lost or found, get matched, and recover your belongings.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" className="min-h-11 w-full sm:w-auto" asChild>
                <Link href="/report/lost">I lost something <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button variant="outline" size="lg" className="min-h-11 w-full sm:w-auto" asChild>
                <Link href="/report/found">I found something</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="px-4 py-12 sm:px-6 lg:px-8 bg-surface/60 border-y border-border/60">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-end gap-4 mb-8">
              <div>
                <h2 className="font-heading text-2xl font-semibold">Recent listings</h2>
                <p className="text-sm text-secondary-foreground mt-1">
                  Active lost and found items across your community.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <Button key={cat} variant="outline" size="sm" className="min-h-9 px-3" asChild>
                    <Link href={`/browse?category=${encodeURIComponent(cat)}`}>{cat}</Link>
                  </Button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeItems.slice(0, 6).map((item) => (
                <ListingCard
                  key={item.id}
                  id={item.id}
                  title={item.title}
                  type={item.type}
                  category={item.category}
                  location={item.approximate_location}
                  date={item.date_lost_or_found}
                  status={item.status}
                />
              ))}
              {activeItems.length === 0 && (
                <Card className="col-span-full">
                  <CardContent className="flex flex-col items-center justify-center py-12 text-center gap-4">
                    <p className="text-secondary-foreground max-w-md">
                      {unavailable
                        ? 'Listings are temporarily unavailable while the database is connecting or initializing.'
                        : 'No active listings yet. Be the first to report a lost or found item.'}
                    </p>
                    <div className="flex flex-wrap justify-center gap-3">
                      <Button asChild>
                        <Link href="/report/lost">Report lost item</Link>
                      </Button>
                      <Button variant="outline" asChild>
                        <Link href="/browse">Browse all</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </section>

        <section className="px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              {HOW_IT_WORKS.map((step) => (
                <div key={step.step} className="text-center">
                  <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-heading font-semibold mx-auto mb-4">
                    {step.step}
                  </div>
                  <h4 className="font-heading font-semibold mb-2">{step.title}</h4>
                  <p className="text-sm text-secondary-foreground leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5" />
                  Privacy &amp; safety
                </CardTitle>
                <CardDescription>
                  We protect your personal information. Private ownership details are never
                  shown publicly. All claims are reviewed before items are released.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-0">
                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 mt-0.5 text-secondary-foreground shrink-0" />
                  <div>
                    <p className="font-medium">Contact without sharing email</p>
                    <p className="text-sm text-secondary-foreground">
                      Share identifying details privately through an ownership claim.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 mt-0.5 text-secondary-foreground shrink-0" />
                  <div>
                    <p className="font-medium">Safe handover locations</p>
                    <p className="text-sm text-secondary-foreground">
                      Arrange pickup at public, well-lit campus locations.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
