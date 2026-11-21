import React, { useState } from 'react';
import { LocalEvent } from '../types';
import { Calendar, MapPin, Tag, ExternalLink, Sparkles, Filter, Search } from 'lucide-react';

interface EventsViewProps {
  events: LocalEvent[];
  onAskConciergeAboutEvent: (eventName: string) => void;
}

export const EventsView: React.FC<EventsViewProps> = ({
  events,
  onAskConciergeAboutEvent,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = [
    { id: 'all', label: 'All Festivals & Events' },
    { id: 'music', label: 'Music Festivals' },
    { id: 'sports', label: 'Tournaments & Marinas' },
    { id: 'festival', label: 'Arts & Food Festivals' },
    { id: 'family', label: 'Family & Aerial Shows' },
    { id: 'seasonal', label: 'Holiday & Winterfest' },
  ];

  const filteredEvents = events.filter((ev) => {
    if (selectedCategory !== 'all' && ev.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesTitle = ev.title.toLowerCase().includes(q);
      const matchesDesc = ev.description.toLowerCase().includes(q);
      const matchesLoc = ev.location.toLowerCase().includes(q);
      if (!matchesTitle && !matchesDesc && !matchesLoc) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold text-sky-400 uppercase tracking-wide flex items-center gap-1.5 mb-2">
            <Sparkles className="w-4 h-4" />
            <span>Ocean City & Delmarva Event Schedule</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Major Festivals, Tournaments & Live Events
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
            From the world's richest billfish tournament to oceanfront beach music festivals and illuminated holiday wonderlands, plan your stay around Ocean City’s hallmark traditions.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0 text-xs font-semibold">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition ${
                selectedCategory === cat.id
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative shrink-0 sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search festivals or air shows..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredEvents.map((ev) => (
          <div
            key={ev.id}
            className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs hover:shadow-md transition flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full uppercase tracking-wide">
                    {ev.dateRange}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 mt-1.5">{ev.title}</h3>
                </div>

                <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg shrink-0">
                  {ev.categoryLabel}
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {ev.description}
              </p>

              {/* Highlights List */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                <div className="font-semibold text-slate-800 text-[11px] mb-1.5">
                  Event Highlights & Experience:
                </div>
                <ul className="space-y-1 text-slate-700 text-[11px]">
                  {ev.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-sky-600 font-bold">›</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Host Insider Tip */}
              <div className="p-3 bg-amber-50/80 border border-amber-200/80 rounded-2xl text-xs text-amber-950">
                <span className="font-bold text-amber-900">Host Insider Tip: </span>
                {ev.insiderTip}
              </div>

              <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-3 pt-1">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{ev.location}</span>
                </span>
                <span>·</span>
                <span className="font-medium text-slate-700">{ev.admission}</span>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                onClick={() => onAskConciergeAboutEvent(ev.title)}
                className="px-3.5 py-2 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ask AI Host About This Event</span>
              </button>

              {ev.websiteUrl && (
                <a
                  href={ev.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-medium transition flex items-center gap-1"
                >
                  <span>Official Info</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
