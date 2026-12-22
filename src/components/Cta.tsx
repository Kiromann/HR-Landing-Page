import { Button } from "./ui/button";
import { createWhatsAppUrl } from "@/lib/whatsapp";

const whatsappUrl = createWhatsAppUrl(
  "Halo, saya tertarik dengan layanan HR dan ingin berdiskusi lebih lanjut.",
);

export const Cta = () => {
  return (
    <section
      id="cta"
      className="bg-muted/50 py-16 my-24 sm:my-32"
    >
      <div className="container lg:grid lg:grid-cols-2 place-items-center">
        <div className="lg:col-start-1">
          <h2 className="text-3xl md:text-4xl font-bold ">
            Ready to Refine Your
            <span className="bg-gradient-to-b from-primary/60 to-primary text-transparent bg-clip-text">
              {" "}
              Company’s{" "}
            </span>
            HR Foundation?
          </h2>
          <p className="text-muted-foreground text-xl mt-4 mb-8 lg:mb-0">
            Receive package recommendations and an estimated turnaround time within 1 business day.
          </p>
        </div>

        <div className="space-y-4 lg:col-start-2">
          <Button asChild className="w-full md:mr-4 md:w-auto">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              Chat on WhatsApp
            </a>
          </Button>
          <Button
            variant="outline"
            className="w-full md:w-auto"
          >
            View all Services
          </Button>
        </div>
      </div>
    </section>
  );
};
