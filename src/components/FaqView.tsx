import { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { FAQS } from '../data';

export default function FaqView() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div id="faq-view-root" className="max-w-3xl mx-auto space-y-8 animate-fadeIn text-xs font-sans">
      
      {/* Intro Header */}
      <div className="space-y-2 text-center max-w-lg mx-auto">
        <div className="p-2.5 bg-purple-600/10 border border-purple-500/20 rounded-full max-w-fit mx-auto">
          <HelpCircle className="h-6 w-6 text-purple-400" />
        </div>
        <h2 className="text-3xl font-sans font-black text-white tracking-tight uppercase leading-tight">
          PORTAL FAQ SYSTEMS
        </h2>
        <p className="text-xs text-zinc-400 leading-relaxed">
          Need details regarding achievements, saved metrics, web canvas high performance, or our server-side Gemini integration? Read our detailed FAQ index below.
        </p>
      </div>

      {/* FAQ Accordions */}
      <div className="space-y-3">
        {FAQS.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div 
              key={index}
              className="bg-[#09090b] border border-zinc-800 hover:border-purple-500/20 rounded-xl overflow-hidden transition-all duration-200"
            >
              {/* Trigger header */}
              <button
                onClick={() => toggleFaq(index)}
                className="w-full flex justify-between items-center p-4 text-left font-sans font-bold text-sm text-zinc-200 hover:text-white transition-colors cursor-pointer"
              >
                <span>{faq.question}</span>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 text-purple-400 shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-zinc-500 shrink-0" />
                )}
              </button>

              {/* Accordion detail pane */}
              {isOpen && (
                <div className="px-4 pb-4 font-sans text-xs text-zinc-400 leading-relaxed border-t border-zinc-850 pt-3">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
