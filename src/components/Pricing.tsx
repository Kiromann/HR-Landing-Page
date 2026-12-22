import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Check, X } from "lucide-react";
import { createWhatsAppUrl } from "@/lib/whatsapp";

enum PopularPlanType {
  NO = 0,
  YES = 1,
}

interface PricingProps {
  title: string;
  popular: PopularPlanType;
  price: number;
  perPrice: string;
  description: string;
  buttonText: string;
  benefitList: string[];
  limitationList: string[];
}

const pricingList: PricingProps[] = [
  {
    title: "Starter Package",
    popular: 0,
    price: 20,
    perPrice: "/project",
    description:
      "Basic HR audit, employment contract templates, core employee handbook, and 1 revision session.",
    buttonText: "Get Started",
    benefitList: [
      "Basic HR audit & document mapping",
      "Employment contract templates & core handbook",
      "1x document revision session",
    ],
    limitationList: [
      "Monthly payroll & social security (BPJS) coordination",
      "Ongoing recruitment support",
    ],
  },
  {
    title: "Growth Package",
    popular: 1,
    price: 200,
    perPrice: "/month",
    description:
      "Recruitment support (up to 3 positions/month), payroll & social security (BPJS) coordination, quarterly performance reviews, and priority chat support (SLA).",
    buttonText: "Start Free Trial",
    benefitList: [
      "All features of the Starter Package",
      "Recruitment for up to 3 positions/month",
      "Coordination of payroll, social security (BPJS), and payslips",
      "Quarterly performance reviews",
    ],
    limitationList: [
      "Multi-entity support & specialized industrial relations"
    ],
  },
  {
    title: "Enterprise Package",
    popular: 0,
    price: 400,
    perPrice: "/month",
    description:
      "Multi-entity support, organizational restructuring, industrial relations guidance, and customized SLAs.",
    buttonText: "Contact US",
    benefitList: [
      "All features of the Growth Package",
      "Multi-entity and branch support",
      "Industrial relations guidance",
      "Dedicated consulting SLA",
      "Executive reports & custom SOPs",
    ],
    limitationList: [],
  },
];

export const Pricing = () => {
  return (
    <section
      id="pricing"
      className="container py-24 sm:py-32"
    >
      <div className="font-bold">
        <h2 className="text-3xl md:text-4xl text-center">
          Get
          <span className="bg-gradient-to-b from-primary/60 to-primary text-transparent bg-clip-text">
            {" "}
            Unlimited{" "}
          </span>
          Access
        </h2>
        <h3 className="text-[12px] md:text-[20px] text-center text-muted-foreground pt-4 pb-8">
          Flexible HR packages tailored to your company's current stage and operational needs.
        </h3>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {pricingList.map((pricing: PricingProps) => (
          <Card
            key={pricing.title}
            className={`flex flex-col ${
              pricing.popular === PopularPlanType.YES
                ? "drop-shadow-xl shadow-black/10 dark:shadow-white/10"
                : ""
            }`}
          >
            <CardHeader>
              <CardTitle className="flex item-center justify-between">
                {pricing.title}
                {pricing.popular === PopularPlanType.YES ? (
                  <Badge
                    variant="secondary"
                    className="tex-sm text-center font-bold text-primary"
                  >
                    Most popular
                  </Badge>
                ) : null}
              </CardTitle>
              <div>
                <span className="text-3xl font-bold">${pricing.price}</span>
                <span className="text-muted-foreground"> {pricing.perPrice}</span>
              </div>

              <CardDescription className="min-h-[60px]">{pricing.description}</CardDescription>
            </CardHeader>

            <CardContent>
              <Button asChild className="w-full">
                <a
                  href={createWhatsAppUrl(
                    `Halo, saya tertarik memesan ${pricing.title.toLowerCase()} dan ingin berdiskusi lebih lanjut.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {pricing.buttonText}
                </a>
              </Button>
            </CardContent>

            <hr className="w-4/5 mx-auto mb-4" />

            <CardFooter className="text-[12px] md:text-[15px] flex-1 items-start">
              <div className="space-y-4">
                {pricing.benefitList.map((benefit: string) => (
                  <span
                    key={benefit}
                    className="flex"
                  >
                    <Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />{" "}
                    <h3 className="ml-2">{benefit}</h3>
                  </span>
                ))}

                {pricing.limitationList.map((limitation: string) => (
                  <span
                    key={limitation}
                    className="flex"
                  >
                    <X className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />{" "}
                    <h3 className="ml-2">{limitation}</h3>
                  </span>
                ))}
              </div>
            </CardFooter>
          </Card>
        ))}
    </div>
    </section>
  );
};
