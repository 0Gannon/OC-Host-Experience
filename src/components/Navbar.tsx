import React from 'react';
import { Phone, MessageSquare, ShieldCheck, Sparkles, Calendar, BookOpen, Key, Wrench } from 'lucide-react';

interface NavbarProps {
  activeTab: 'guide' | 'booking' | 'reservations' | 'events' | 'stay' | 'workorder' | 'concierge';
  setActiveTab: (tab: 'guide' | 'booking' | 'reservations' | 'events' | 'stay' | 'workorder' | 'concierge') => void;
  onOpenPersonalizeQuiz: () => void;
  hostPhone: string;
  hasBooked: boolean;
  reservationCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenPersonalizeQuiz,
  hostPhone,
  hasBooked,
  reservationCount,
}) => {
  const homeTab: NavbarProps['activeTab'] = hasBooked ? 'reservations' : 'booking';

  const navItems: Array<{
    id: NavbarProps['activeTab'];
    label: string;
    mobileLabel: string;
  }> = hasBooked
    ? [
        { id: 'reservations', label: `My Reservations (${reservationCount})`, mobileLabel: `My Stays (${reservationCount})` },
        { id: 'booking', label: 'Book Direct', mobileLabel: 'Book Direct' },
        { id: 'guide', label: 'Local Guide & Map', mobileLabel: 'Local Guide' },
        { id: 'events', label: 'Festivals & Events', mobileLabel: 'Events' },
        { id: 'stay', label: 'Stay & Digital Key', mobileLabel: 'Digital Key' },
        { id: 'workorder', label: 'Work Orders', mobileLabel: 'Work Orders' },
      ]
    : [
        { id: 'booking', label: 'Book Direct', mobileLabel: 'Book Direct' },
        { id: 'reservations', label: 'My Reservations', mobileLabel: 'My Reservations' },
        { id: 'guide', label: 'Local Guide & Map', mobileLabel: 'Local Guide' },
        { id: 'events', label: 'Festivals & Events', mobileLabel: 'Events' },
        { id: 'stay', label: 'Stay & Digital Key', mobileLabel: 'Digital Key' },
        { id: 'workorder', label: 'Work Orders', mobileLabel: 'Work Orders' },
      ];

  return (
    <>
      {/* PERSISTENT NO-BOT GUARANTEE TOP BAR */}
      <div className="bg-slate-900 text-slate-100 text-xs border-b border-slate-800 print:hidden sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-2 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-slate-200">Host Direct Access</span>
            <span className="text-slate-400 hidden md:inline">· 100% Direct Human Support Available 24/7</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onOpenPersonalizeQuiz}
              className="inline-flex items-center space-x-1.5 px-3 py-1 bg-sky-700/80 hover:bg-sky-600 text-white rounded-full font-medium transition text-[11px] whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-300" />
              <span>Personalize My Experience</span>
            </button>
            <a
              href={`tel:${hostPhone}`}
              className="inline-flex items-center space-x-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full font-semibold transition shadow-sm whitespace-nowrap shrink-0"
              title="Call Host Cell Phone Directly"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Host Directly</span>
            </a>
            <a
              href={`sms:${hostPhone}?body=Hi Host, I am a guest staying at your Ocean City property:`}
              className="inline-flex items-center space-x-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-full font-medium transition whitespace-nowrap shrink-0"
              title="Text Host Directly"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Text Host</span>
            </a>
          </div>
        </div>
      </div>

      {/* TOP BAR CONTRACT: Zone 1 (Wordmark) — Zone 2 (Nav Links) — Zone 3 (1 Primary Action) */}
      <header className="bg-white border-b border-slate-200 sticky top-9 z-40 print:hidden shadow-xs">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark (Single text element) */}
          <button
            onClick={() => setActiveTab(homeTab)}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-sky-700 transition text-left"
          >
            Ocean City Host Experience
          </button>

          {/* Zone 2: Navigation Links (single-line, whitespace-nowrap) */}
          <nav className="hidden xl:flex items-center gap-5 text-sm font-medium text-slate-600">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  activeTab === item.id
                    ? 'border-sky-600 text-sky-600 font-semibold'
                    : 'border-transparent text-slate-600'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveTab('concierge')}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition shadow-xs whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              <span>Ask AI Host</span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Bar Header for smaller viewports */}
        <div className="flex xl:hidden overflow-x-auto border-t border-slate-100 px-3 py-2 gap-2 text-xs font-medium scrollbar-none bg-slate-50">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 ${
                activeTab === item.id ? 'bg-white shadow-xs text-sky-700 font-bold' : 'text-slate-600'
              }`}
            >
              {item.mobileLabel}
            </button>
          ))}
          <button
            onClick={() => setActiveTab('concierge')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 ${
              activeTab === 'concierge' ? 'bg-white shadow-xs text-sky-700 font-bold' : 'text-slate-600'
            }`}
          >
            AI Host
          </button>
        </div>
      </header>
    </>
  );
};
