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
      <main className="flex-1">
        <section className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center text-primary-foreground text-sm font-heading font-semibold">
                F
              </div>
              <h1 className="font-heading font-bold text-2xl tracking-tight">FoundIt</h1>
            </div>
            <h2 className="font-heading text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Lost something? Let&rsquo;s find it.
            </h2>
            <p className="text-lg sm:text-xl text-secondary-foreground max-w-2xl mx-auto leading-relaxed mb-10">
              A community-powered lost-and-found platform for colleges and campuses.
              Report what you&rsquo;ve lost or found, get matched, and recover your belongings.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" className="w-full sm:w-auto" asChild>
                <Link href="/report/lost">I lost something <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button variant="outline" size="lg" className="w-full sm:w-auto" asChild>
                <Link href="/report/found">I found something</Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="px-4 py-12 sm:px-6 lg:px-8 bg-surface/50">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-end gap-4 mb-8">
              <div>
                <h3 className="font-heading text-2xl font-semibold">Recent listings</h3>
                <p className="text-sm text-secondary-foreground">
                  Active lost and found items across your community.
                </p>
              </div>
              <div className="hidden sm:block">
                <div className="flex gap-2">
                  {CATEGORIES.slice(0, 4).map((cat) => (
                    <Button key={cat} variant="outline" size="sm" className="px-3" asChild>
                      <Link href={`/browse?category=${encodeURIComponent(cat)}`}>{cat}</Link>
                    </Button>
                  ))}
                </div>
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
                <div className="col-span-3 flex flex-col items-center justify-center py-16 text-center">
                  <p className="text-secondary-foreground">{unavailable ? 'Listings are temporarily unavailable.' : 'No active listings yet.'}</p>
                </div>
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
