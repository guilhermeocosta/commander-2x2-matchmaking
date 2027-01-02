export interface FAQItem {
  question: string;
  answer: string;
}

interface AccordionFAQProps {
  /**
   * Unique in the site, not just in the page: Next keeps the previous page in the document,
   * hidden, and two lists with the same name would close each other's answers.
   */
  name: string;
  items: FAQItem[];
}

export function AccordionFAQ({ name, items }: AccordionFAQProps) {
  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={item.question} className="collapse collapse-arrow bg-base-200">
          <input type="radio" name={name} defaultChecked={index === 0} />
          <div className="collapse-title text-xl font-medium">{item.question}</div>
          <div className="collapse-content">
            <p>{item.answer}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
