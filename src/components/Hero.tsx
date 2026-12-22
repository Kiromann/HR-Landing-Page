import { Button } from "./ui/button";
import { HeroCards } from "./HeroCards";
import { createWhatsAppUrl } from "@/lib/whatsapp";

const whatsappUrl = createWhatsAppUrl(
  "Halo, saya tertarik dengan layanan HR dan ingin berdiskusi lebih lanjut.",
);

export const Hero = () => {
  return (
    <section className="container grid lg:grid-cols-2 items-start py-20 md:py-32 gap-10">
      <div className="md:ml-10 flex flex-col items-center text-center md:items-start md:text-left space-y-6">
        <main className="font-bold">
          <div className="inline-flex w-fit flex-col items-center text-center md:items-start md:text-left md:text-9xl">
            <span className="-ml-[0.06em] text-6xl md:text-9xl leading-none bg-gradient-to-r from-[#F596D3]  to-[#D247BF] text-transparent bg-clip-text">
              Human
            </span>
            <span className="w-full flex justify-between text-3xl md:text-6xl leading-tight">
              {"Resources".split("").map((char, index) => (
                <span key={index}>{char}</span>
              ))}
            </span>
            <span className="w-full flex justify-between text-1xl md:text-4xl tracking-[0.09em] md:tracking-[0.06em] leading-tight">
              <span>for</span> 
              <span>modern</span>
              <span className="md:-mr-[0.04em] bg-gradient-to-r from-[#61DAFB] via-[#1fc0f1] to-[#03a3d7] text-transparent bg-clip-text">
                companies
              </span>
            </span>
            <p className="w-0 min-w-full text-[13px] mt-3 md:text-xl text-justify tracking-[0.09em] text-muted-foreground">
              We help human resources leaders nurture, empower, and support the people who drive their business forward.
            </p>
          </div>
        </main>

        <div className="w-fit flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
          <Button asChild className="w-full md:w-3/3">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              Chat on WhatsApp
            </a>
          </Button>
        </div>
      </div>

      {/* Hero cards sections */}
      <div className="z-10">
        <HeroCards />
      </div>

      {/* Shadow effect */}
      <div className="shadow"></div>
    </section>
  );
};
