import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
// import image from "../assets/ats.png";
// import image3 from "../assets/payroll.png";
// import image4 from "../assets/pkwt.png";
import { HiringIcon, PayrollIcon, PerformanceIcon } from "./Icons";

interface FeatureProps {
  title: string;
  description: string;
  // image: string;
  icon: JSX.Element;
}

const features: FeatureProps[] = [
  {
    title: "Talent Acquisition & Hiring",
    description:
      "Job descriptions, CV screening, interview scorecards, and onboarding kits",
    icon: <HiringIcon/>,
  },
  {
    title: "Payroll & Compensation",
    description:
      "Calculation of base salary, allowances, and deductions; digital payslips; and disbursement schedules",
    icon: <PayrollIcon/>,
  },
  {
    title: "Performance & OKR",
    description:
      "Quarterly review cycle, 1-on-1 templates, and promotion/PIP mapping",
    icon: <PerformanceIcon/>,
  },
];

export const Features = () => {
  return (
    <section
      id="features"
      className="container py-24 text-center sm:py-32 space-y-8"
    >
      <div className="font-bold">
        <h2 className="text-3xl lg:text-4xl md:text-center">
          Many{" "}
          <span className="bg-gradient-to-b from-primary/60 to-primary text-transparent bg-clip-text">
            Services
          </span>
        </h2>
        <p className="max-w-[25ch] md:max-w-[50ch] mx-auto mt-2 mb-8 text-[12px] md:text-[18px] text-muted-foreground">
            Core Services Adaptable to Business Stages
        </p>
      </div>

      <div className="flex flex-col grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {features.map(({ title, description, icon }: FeatureProps) => (
          <Card key={title} className="flex flex-col items-center">
            <CardHeader>
              <CardTitle>{title}</CardTitle>
            </CardHeader>

            <CardContent>{description}</CardContent>

            <CardFooter className="mt-auto">
              <div className="[&>svg]:w-12 [&svg]:h-12 md:[&>svg]:w-20 md:[&>svg]:h-20">
                {icon}
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
};
