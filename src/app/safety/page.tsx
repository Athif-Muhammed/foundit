import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export default function SafetyPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <div className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto">
            <h1 className="font-heading text-2xl font-bold mb-6">Safety</h1>
            <div className="space-y-6 text-sm text-secondary-foreground leading-relaxed">
              <p>
                Your safety is important to us. Follow these guidelines when using FoundIt.
              </p>
              <h3 className="font-heading font-semibold mb-2">Meeting in person</h3>
              <p>
                Arrange handovers at public, well-lit locations on campus, such as security
                desks, student centers, or libraries. Avoid private residences or secluded areas.
              </p>
              <h3 className="font-heading font-semibold mb-2">Bring someone with you</h3>
              <p>
                If possible, bring a friend or classmate when meeting to exchange an item.
              </p>
              <h3 className="font-heading font-semibold mb-2">Verify before exchanging</h3>
              <p>
                Ask the other party to describe identifying details of the item before
                exchanging it. If something doesn&rsquo;t match, don&rsquo;t proceed.
              </p>
              <h3 className="font-heading font-semibold mb-2">Report suspicious activity</h3>
              <p>
                If a listing or user seems suspicious, use the &ldquo;Report inappropriate&rdquo;
                button on the listing or contact us directly. Our moderation team reviews all reports.
              </p>
              <h3 className="font-heading font-semibold mb-2">Protect your privacy</h3>
              <p>
                Never share your exact residential address, phone number, or email in public
                listings. Communicate through the platform until you&rsquo;re ready to meet.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
