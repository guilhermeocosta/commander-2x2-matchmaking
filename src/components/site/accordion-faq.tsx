export interface FAQItem {
  question: string;
  answer: string;
}

interface AccordionFAQProps {
  items: FAQItem[];
}

export function AccordionFAQ({ items }: AccordionFAQProps) {
  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={item.question} className="collapse collapse-arrow bg-base-200">
          <input type="radio" name="faq-accordion" defaultChecked={index === 0} />
          <div className="collapse-title text-xl font-medium">{item.question}</div>
          <div className="collapse-content">
            <p>{item.answer}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
