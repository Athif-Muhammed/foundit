import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export default function PrivacyPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <div className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto">
            <h1 className="font-heading text-2xl font-bold mb-6">Privacy</h1>
            <div className="space-y-6 text-sm text-secondary-foreground leading-relaxed">
              <p>
                FoundIt is a community-powered lost-and-found platform. We collect only the
                information you choose to provide when reporting items or submitting claims.
              </p>
              <h3 className="font-heading font-semibold mb-2">Public information</h3>
              <p>
                When you report a lost or found item, the following is visible to other users:
                item title, category, description, colour, brand (optional), approximate location,
                date, and status. Your name and contact details are not shown publicly.
              </p>
              <h3 className="font-heading font-semibold mb-2">Private information</h3>
              <p>
                Private identifying details (serial numbers, unique markings, etc.) are stored
                separately and are visible only to you, the item reporter, and authorized
                moderators. This information is never shown on public pages or APIs.
              </p>
              <h3 className="font-heading font-semibold mb-2">Images</h3>
              <p>
                Images you upload are stored securely and associated with your report. Only
                public images are shown on listing pages. We strip unnecessary metadata where
                supported.
              </p>
              <h3 className="font-heading font-semibold mb-2">Your rights</h3>
              <p>
                You can update your information, close your reports, and request deletion of
                your data subject to our retention policy. Contact us through the platform to
                exercise these rights.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
