import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Number1Icon, Number2Icon, Number3Icon, Number4Icon } from "../components/Icons";

interface FeatureProps {
  icon: JSX.Element;
  title: string;
  description: string;
}

const features: FeatureProps[] = [
  {
    icon: <Number1Icon />,
    title: "HR Diagnostic",
    description:
      "Audit of employment contracts (fixed-term/permanent), salary structures, and existing recruitment workflows",
  },
  {
    icon: <Number2Icon />,
    title: "System & SOP Setup",
    description:
      "Development of an employee handbook, leave/overtime policies, and configuration of payroll and attendance systems",
  },
  {
    icon: <Number3Icon />,
    title: "Onboarding & Migration",
    description:
      "Briefing for line managers and migration of employee data, with no disruption to operations",
  },
  {
    icon: <Number4Icon />,
    title: "Periodic Monitoring",
    description:
      "Monthly reporting on turnover, regulatory compliance, and performance check-ins",
  },
];

export const HowItWorks = () => {
  return (
    <section
      id="howItWorks"
      className="container text-center py-24 sm:py-32"
    >
      <div className="font-bold">
        <h2 className="text-3xl md:text-4xl">
          How It{" "}
          <span className="bg-gradient-to-b from-primary/60 to-primary text-transparent bg-clip-text">
            Works{" "}
          </span>
        </h2>
        <p className="max-w-[30ch] md:max-w-[50ch] mx-auto mt-2 mb-8 text-[12px] md:text-[18px] text-muted-foreground">
          From Disorganized to Standardized in 14 Days
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {features.map(({ icon, title, description }: FeatureProps) => (
          <Card
            key={title}
            className="bg-muted/50"
          >
            <CardHeader>
              <CardTitle className="grid gap-4 place-items-center">
                {icon}
                {title}
              </CardTitle>
            </CardHeader>
            <CardContent>{description}</CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};
