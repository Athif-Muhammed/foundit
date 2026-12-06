import { requireSession } from '@/lib/backend';
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ReportForm } from "@/components/report-form";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default async function ReportLostPage() {
  const { client, user } = await requireSession();
  const { data: communities, error } = await client.from('communities').select('id, name').order('name');
  if (error) throw error;
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <div className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto">
            <div className="flex flex-col lg:flex-row lg:items-start gap-8">
              <div className="lg:w-1/3">
                <Card>
                  <CardHeader>
                    <CardTitle className="font-heading text-xl">Report a lost item</CardTitle>
                    <CardDescription>
                      Tell us what you lost so we can help match it with found items.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="py-0 space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground text-sm font-heading font-semibold">
                        1
                      </div>
                      <div>
                        <p className="font-medium">Fill out the form</p>
                        <p className="text-sm text-secondary-foreground">
                          Provide title, category, description, colour, location, date, and optional images.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground text-sm font-heading font-semibold">
                        2
                      </div>
                      <div>
                        <p className="font-medium">Add private details</p>
                        <p className="text-sm text-secondary-foreground">
                          Share serial numbers or unique marks only you would know. These stay private.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground text-sm font-heading font-semibold">
                        3
                      </div>
                      <div>
                        <p className="font-medium">Submit and track</p>
                        <p className="text-sm text-secondary-foreground">
                          We&rsquo;ll notify you if a match is found. Check your dashboard for updates.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              <div className="lg:w-2/3">
                <Card>
                  <CardHeader>
                    <CardTitle className="font-heading text-lg">Lost item report form</CardTitle>
                  </CardHeader>
                  <CardContent className="py-0">
                    <ReportForm type="lost" communities={communities} reporterId={user.id} />
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
