import React from 'react';
import { Venue } from '../types';
import { Star, Phone, Navigation, ExternalLink, MessageSquarePlus, Clock, Check } from 'lucide-react';

interface VenueCardProps {
  venue: Venue;
  isSelectedForPrint: boolean;
  onTogglePrintSelection: (id: string) => void;
  onOpenDirections: (venue: Venue) => void;
  onOpenReview: (venue: Venue) => void;
  onSelectOnMap?: (venue: Venue) => void;
}

export const VenueCard: React.FC<VenueCardProps> = ({
  venue,
  isSelectedForPrint,
  onTogglePrintSelection,
  onOpenDirections,
  onOpenReview,
  onSelectOnMap,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between print-break-inside-avoid">
      <div>
        {/* Card Header & Metadata (Strict zero-pill discipline) */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mb-1">
              <span className="text-sky-700 font-semibold">{venue.zone}</span>
              <span aria-hidden="true">·</span>
              <span>{venue.isRegional ? '10-15m from OC' : 'In Ocean City'}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-slate-700">{venue.priceTier}</span>
            </div>

            <h3 className="text-xl font-bold text-slate-900 tracking-tight leading-snug">
              {venue.name}
            </h3>
          </div>

          <div className="flex flex-col items-end shrink-0">
            <div className="flex items-center gap-1 text-amber-500 font-bold text-sm">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="tabular-nums text-slate-900">{venue.rating.toFixed(1)}</span>
              <span className="text-xs font-normal text-slate-400">({venue.reviewCount})</span>
            </div>

            <label className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-2 cursor-pointer select-none print:hidden">
              <input
                type="checkbox"
                checked={isSelectedForPrint}
                onChange={() => onTogglePrintSelection(venue.id)}
                className="w-3.5 h-3.5 rounded text-sky-600 focus:ring-0"
              />
              <span>Include in PDF</span>
            </label>
          </div>
        </div>

        {/* Optional Image */}
        {venue.image && (
          <div className="my-3 rounded-xl overflow-hidden aspect-[16/9] max-h-48 bg-slate-100">
            <img
              src={venue.image}
              alt={venue.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Host Insider Tip */}
        <div className="my-3 p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl text-xs text-amber-950 leading-relaxed">
          <span className="font-bold text-amber-900">Host Insider Tip: </span>
          {venue.insiderTip}
        </div>

        {/* Signature Dishes / Highlights */}
        {venue.signatureItems && venue.signatureItems.length > 0 && (
          <div className="my-3">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Must-Try Highlights & Specials
            </div>
            <ul className="space-y-1 text-xs text-slate-700">
              {venue.signatureItems.slice(0, 3).map((item, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-sky-600 font-bold">›</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Specials Note */}
        {venue.currentSpecials && (
          <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 mb-3">
            <span className="font-semibold text-slate-800">Current Specials: </span>
            {venue.currentSpecials}
          </div>
        )}

        {/* Hours & Address */}
        <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100 mb-4">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{venue.hours}</span>
          </div>
          <div className="text-[11px] text-slate-400 truncate">
            {venue.address}
          </div>
        </div>
      </div>

      {/* Action Footer (Print hidden) */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 print:hidden">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onOpenDirections(venue)}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-lg text-xs font-semibold transition"
            title="Ask for turn-by-turn directions"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Directions</span>
          </button>

          <a
            href={`tel:${venue.phone}`}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium transition"
            title="Call venue"
          >
            <Phone className="w-3.5 h-3.5 text-slate-500" />
            <span>Call</span>
          </a>

          {venue.menuUrl && (
            <a
              href={venue.menuUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-medium transition"
              title="Open full menu"
            >
              <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
              <span>Menu</span>
            </a>
          )}
        </div>

        <button
          onClick={() => onOpenReview(venue)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-sky-700 transition"
        >
          <MessageSquarePlus className="w-3.5 h-3.5" />
          <span>Rate & Review</span>
        </button>
      </div>
    </div>
  );
};
