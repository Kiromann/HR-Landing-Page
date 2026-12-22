import { Coffee, GraduationCap, HeartPulse, ShoppingBag, Truck, Wallet, type LucideIcon } from "lucide-react";

interface SponsorProps {
  icon: LucideIcon;
  name: string;
}

const sponsors: SponsorProps[] = [
  {
    icon: Wallet,
    name: "NusantaraPay",
  },
  {
    icon: Coffee,
    name: "KopiKarsa",
  },
  {
    icon: Truck,
    name: "LogistikJaya",
  },
  {
    icon: HeartPulse,
    name: "MedikaSehat",
  },
  {
    icon: GraduationCap,
    name: "EduCerdas",
  },
  {
    icon: ShoppingBag,
    name: "RitelMaju",
  },
];

export const Sponsors = () => {
  return (
    <section
      id="sponsors"
      className="container pt-10 sm:py-32"
    >
      <div className="flex flex-col font-bold items-center text-center mb-7">
        <h2 className="text-3xl md:text-4xl text-primary">
          Sponsor{" "}
          <span className="text-foreground">and</span>{" "}
          Client
        </h2>
        <p className="max-w-[30ch] md:max-w-[50ch] mt-2 text-[12px] md:text-[18px] text-muted-foreground">
          Has supported operational teams across various industries
        </p>
      </div>

      <div className="flex flex-wrap justify-center items-center gap-4 md:gap-8">
        {sponsors.map(({ icon: Icon, name }: SponsorProps) => (
          <div
            key={name}
            className="flex items-center gap-1 text-muted-foreground/60"
          >
            <Icon className="w-4 h-4 md:w-9 md:h-9 shrink-0"/>
            <h3 className="text-base md:text-xl font-bold">{name}</h3>
          </div>
        ))}
      </div>
    </section>
  );
};
