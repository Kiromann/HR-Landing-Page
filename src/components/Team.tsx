import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Facebook, Instagram, Linkedin } from "lucide-react";

interface TeamProps {
  imageUrl: string;
  name: string;
  position: string;
  description: string;
  socialNetworks: SociaNetworkslProps[];
}

interface SociaNetworkslProps {
  name: string;
  url: string;
}

const teamList: TeamProps[] = [
  {
    imageUrl: "https://i.pravatar.cc/150?img=35",
    name: "Sarah Jenkins",
    position: "Principal HR Consultant",
    description:
      "Leads fractional HR strategy, organizational design, and OKR alignment for scaling teams.",
    socialNetworks: [
      {
        name: "Linkedin",
        url: "#Linkedin",
      },
      {
        name: "Facebook",
        url: "#Facebook",
      },
      {
        name: "Instagram",
        url: "#Instagram",
      },
    ],
  },
  {
    imageUrl: "https://i.pravatar.cc/150?img=60",
    name: "John Doe",
    position: "Talent Acquisition Lead",
    description:
      "Drives end-to-end hiring pipelines and employer branding using data-backed ATS workflows.",
    socialNetworks: [
      {
        name: "Linkedin",
        url: "#Linkedin",
      },
      {
        name: "Facebook",
        url: "#Facebook",
      },
      {
        name: "Instagram",
        url: "#Instagram",
      },
    ],
  },
  {
    imageUrl: "https://i.pravatar.cc/150?img=36",
    name: "Ashley Ross",
    position: "Payroll & HRIS Specialist",
    description:
      "Manages automated payroll, PPh 21 tax compliance, BPJS, and cloud attendance setups.",
    socialNetworks: [
      {
        name: "Linkedin",
        url: "#Linkedin",
      },
      {
        name: "Instagram",
        url: "#Instagram",
      },
    ],
  },
  {
    imageUrl: "https://i.pravatar.cc/150?img=17",
    name: "Bruce Rogers",
    position: "Labor Compliance Advisor",
    description:
      "Ensures audit-ready employment contracts, company regulations, and labor law compliance.",
    socialNetworks: [
      {
        name: "Linkedin",
        url: "#Linkedin",
      },
      {
        name: "Facebook",
        url: "#Facebook",
      },
    ],
  },
];

export const Team = () => {
  const socialIcon = (iconName: string) => {
    switch (iconName) {
      case "Linkedin":
        return <Linkedin size="20" />;

      case "Facebook":
        return <Facebook size="20" />;

      case "Instagram":
        return <Instagram size="20" />;
    }
  };

  return (
    <section
      id="team"
      className="container py-24 sm:py-32"
    >
      <div className="font-bold">
        <h2 className="text-3xl md:text-4xl">
          <span className="bg-gradient-to-b from-primary/60 to-primary text-transparent bg-clip-text">
            Our Dedicated{" "}
          </span>
          Crew
        </h2>

        <p className="mt-4 mb-10 text-[12px] md:text-[20px] text-muted-foreground">
          Experienced HR practitioners and labor specialists dedicated to streamlining your people operations.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 gap-y-10">
        {teamList.map(
          ({ imageUrl, name, position, description, socialNetworks }: TeamProps) => (
            <Card
              key={name}
              className="bg-muted/50 relative mt-8 flex flex-col justify-center items-center"
            >
              <CardHeader className="mt-8 flex justify-center items-center pb-2">
                <img
                  src={imageUrl}
                  alt={`${name} ${position}`}
                  className="absolute -top-12 rounded-full w-24 h-24 aspect-square object-cover"
                />
                <CardTitle className="text-center">{name}</CardTitle>
                <CardDescription className="text-primary">
                  {position}
                </CardDescription>
              </CardHeader>

              <CardContent className="text-center pb-2">
                <p>{description}</p>
              </CardContent>

              <CardFooter>
                {socialNetworks.map(({ name, url }: SociaNetworkslProps) => (
                  <div key={name}>
                    <a
                      rel="noreferrer noopener"
                      href={url}
                      target=""
                      className={buttonVariants({
                        variant: "ghost",
                        size: "sm",
                      })}
                    >
                      <span className="sr-only">{name} icon</span>
                      {socialIcon(name)}
                    </a>
                  </div>
                ))}
              </CardFooter>
            </Card>
          )
        )}
      </div>
    </section>
  );
};
