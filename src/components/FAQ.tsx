import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface FAQItem {
  question: string;
  answer: string;
  value: string;
}

interface FAQProps {
  onAskChatbot: () => void;
}

const FAQList: FAQItem[] = [
  {
    question: "Do we need to replace our current attendance system?",
    answer: "Not necessarily. We can adapt to the tools your team is already using or recommend the most efficient options.",
    value: "item-1",
  },
  {
    question: "How long does the initial setup process take?",
    answer:
      "Typically 1–2 weeks for the Foundation package, depending on the completeness of your employee data.",
    value: "item-2",
  },
  {
    question:
      "How is employee data secured during the consultation?",
    answer:
      "Please do not share national ID numbers (NIK), bank account numbers, actual payslips, or other confidential documents via the AI chat. For initial discussions, please use aggregated figures instead.",
    value: "item-3",
  },
  {
    question: "Can we consult on specific requirements outside of the standard packages?",
    answer: "Yes. The chatbot will summarize your needs and direct you to a WhatsApp admin for a tailored proposal.",
    value: "item-4",
  },
];

export const FAQ = ({ onAskChatbot }: FAQProps) => {
  return (
    <section
      id="faq"
      className="container py-24 sm:py-32"
    >
      <h2 className="text-3xl md:text-4xl font-bold mb-4">
        Frequently Asked{" "}
        <span className="bg-gradient-to-b from-primary/60 to-primary text-transparent bg-clip-text">
          Questions
        </span>
      </h2>

      <Accordion
        type="single"
        collapsible
        className="w-full AccordionRoot"
      >
        {FAQList.map(({ question, answer, value }: FAQItem) => (
          <AccordionItem
            key={value}
            value={value}
          >
            <AccordionTrigger className="text-left">
              {question}
            </AccordionTrigger>

            <AccordionContent>{answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <h3 className="font-medium mt-4">
        Still have questions?{" "}
        <button
          type="button"
          onClick={onAskChatbot}
          className="text-primary transition-all border-primary hover:border-b-2"
        >
          Ask Chatbot
        </button>
      </h3>
    </section>
  );
};
