import React, { useState } from 'react';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'pass' | 'acoustics' | 'venues' | 'bookings';
}

const FAQ_DATA: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'pass',
    question: 'What is the Sequoia Pass and how does it save money?',
    answer: 'The Sequoia Pass is a collegiate study credential that gives students guaranteed carrel reservations at member rates (20% to 35% discount), free daily brews or specialty roastery concessions, and sustained focus reward points. For an average student studying 12 hours a week, the Pass saves over LKR 4,200 each month.'
  },
  {
    id: 'faq-2',
    category: 'acoustics',
    question: 'How are sanctuaries acoustically audited (<35 dB)?',
    answer: 'Every sanctuary undergoes hardware sound pressure metering using calibrated class-1 audio analyzers. Certified venues must maintain ambient noise below 38 dB in quiet areas and under 35 dB in solo deep-focus alcoves during study hours. Readings are periodically re-audited by student fellows.'
  },
  {
    id: 'faq-3',
    category: 'pass',
    question: 'What is the Quiet Hours Scholar Pledge?',
    answer: 'The Scholar Pledge is an honor agreement signed by every fellow: zero audio without headphones, quiet footfalls, calls taken strictly outside the perimeter, and mutual respect for fellow students deep in exam preparation.'
  },
  {
    id: 'faq-4',
    category: 'venues',
    question: 'Can I study in groups or conduct collaborative discussions?',
    answer: 'Yes! Venues offer designated zones: "Deep Silence" (<35dB) for solitary uninterrupted reading and research, and "Quiet Collab" (<45dB) for low-whisper pair study and shared academic projects.'
  },
  {
    id: 'faq-5',
    category: 'venues',
    question: 'How do partner roastery concessions work?',
    answer: 'When visiting a partner roastery or bookshop (e.g., Reid Avenue Roastery, Galle Face Coffee Guild), show your 3D Sequoia Pass or activate your digital perk ticket. The counter staff scans your token and applies your student discount immediately.'
  },
  {
    id: 'faq-6',
    category: 'bookings',
    question: 'How does contactless NFC entry work at my carrel?',
    answer: 'Once you book a desk, an encrypted digital key is assigned. When you arrive at the sanctuary, simply hold your phone near the tactile wooden beacon at your allocated carrel, or type in your short numeric passcode.'
  },
  {
    id: 'faq-7',
    category: 'bookings',
    question: 'What if I need to cancel or reschedule my reserved desk?',
    answer: 'You can reschedule or cancel up to 30 minutes before your slot start time directly from your Profile tab with 100% credit refunded to your student account balance.'
  }
];

interface FaqPageProps {
  onBack: () => void;
}

export const FaqPage: React.FC<FaqPageProps> = ({ onBack }) => {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({ 'faq-1': true });

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex flex-col w-full px-4 pt-2 pb-24 space-y-5">
      {/* Editorial Header */}
      <div className="text-center pt-2">
        <span className="text-[10px] uppercase tracking-widest text-primary font-semibold">
          Knowledge Base
        </span>
        <h1 className="font-serif text-3xl font-semibold text-on-surface tracking-tight mt-0.5">
          Frequently Asked Questions
        </h1>
        <p className="text-xs text-on-surface-variant max-w-[280px] mx-auto mt-1 leading-relaxed">
          Everything you need to know about the Sequoia sanctuary network.
        </p>
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {FAQ_DATA.map((item) => {
          const isOpen = !!openIds[item.id];
          return (
            <div
              key={item.id}
              className="rounded-2xl bg-surface-container overflow-hidden shadow-[0px_4px_16px_-2px_rgba(52,38,32,0.06),inset_0px_1px_0px_rgba(255,255,255,0.7)] border border-outline-variant/30 transition-all"
            >
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                className="w-full p-4 flex items-center justify-between text-left hover:bg-surface-container-high/40 transition-colors cursor-pointer"
              >
                <span className="font-serif text-sm font-semibold text-on-surface pr-3 leading-snug">
                  {item.question}
                </span>
                <span
                  className={`material-symbols-outlined text-primary text-[20px] transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                >
                  keyboard_arrow_down
                </span>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pt-1 border-t border-outline-variant/20">
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {item.answer}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Back CTA */}
      <button
        type="button"
        onClick={onBack}
        className="w-full py-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-semibold shadow-sm border border-outline-variant/40 active:scale-[0.98] transition-all cursor-pointer"
      >
        ← Return to Sanctuary
      </button>
    </div>
  );
};
