import { Card, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { MagnifierIcon, WalletIcon, ChartIcon } from "./Icons";
import customerFirst from "../assets/customerFirst.webp";

interface ServiceProps {
  title: string;
  description: string;
  icon: JSX.Element;
}

const serviceList: ServiceProps[] = [
  {
    title: "Startups & Scale-ups",
    description:
      "Focus on rapid hiring, ESOPs/base bonuses, and workplace culture",
    icon: <ChartIcon />,
  },
  {
    title: "Multi-Location Companies",
    description:
      "Focus on shift management, cross-city attendance tracking, and SOP standardization",
    icon: <WalletIcon />,
  },
  {
    title: "Fractional HR Lead",
    description:
      "A senior, part-time HR consultant to support the CEO and Head of Operations",
    icon: <MagnifierIcon />,
  },
];

export const Services = () => {
  return (
    <section className="container py-24 sm:py-32">
      <div className="grid lg:grid-cols-[1fr,1fr] gap-8 place-items-center">
        <div>
          <div className="font-bold">
            <h2 className="text-3xl md:text-4xl">
              <span className="bg-gradient-to-b from-primary/60 to-primary text-transparent bg-clip-text">
                Client-Centric{" "}
              </span>
              Services
            </h2>
            <p className="text-muted-foreground text-[12px] md:text-[18px] mt-4 mb-8 ">
              Whether you are scaling fast or managing distributed teams, we adapt our HR stack to your workflow.
            </p>
          </div>

          <div className="flex flex-col gap-8">
            {serviceList.map(({ icon, title, description }: ServiceProps) => (
              <Card key={title}>
                <CardHeader className="space-y-1 flex md:flex-row justify-start items-start gap-4">
                  <div className="mt-1 bg-primary/20 p-1 rounded-2xl">
                    {icon}
                  </div>
                  <div>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription className="text-md mt-2">
                      {description}
                    </CardDescription>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
        <img
          src={customerFirst}
          loading="lazy"
          decoding="async"
          className="hidden ml-[50px] md:block md:w-[400px] lg:w-[450px] object-contain -hue-rotate-30 saturate-200 brightness-100"
          alt="About services"
        />
      </div>
    </section>
  );
};
