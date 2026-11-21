import React, { useState } from 'react';
import { Venue } from '../types';
import { MapPin, Navigation, Phone, ExternalLink, Clock, Copy, Check, X } from 'lucide-react';

interface DirectionsModalProps {
  venue: Venue | null;
  onClose: () => void;
}

export const DirectionsModal: React.FC<DirectionsModalProps> = ({ venue, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!venue) return null;

  const encodedAddress = encodeURIComponent(venue.address);
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;
  const appleMapsUrl = `https://maps.apple.com/?daddr=${encodedAddress}`;
  const wazeUrl = `https://waze.com/ul?q=${encodedAddress}`;

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(venue.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl relative border border-slate-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition"
          aria-label="Close directions"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
            <Navigation className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-sky-700 uppercase tracking-wide">
              {venue.zone} · {venue.isRegional ? 'Within 15 mins of OC' : 'In Ocean City'}
            </span>
            <h3 className="text-xl font-bold text-slate-900 leading-snug">{venue.name}</h3>
          </div>
        </div>

        {/* Prompt question */}
        <div className="p-4 bg-sky-50/70 border border-sky-100 rounded-xl mb-5 text-sm text-sky-950">
          <p className="font-semibold mb-1">Would you like directions to this establishment?</p>
          <p className="text-xs text-sky-800">
            Choose your preferred navigation app below to start live turn-by-turn routing from your current location or property.
          </p>
        </div>

        {/* Address & details */}
        <div className="space-y-3 mb-6 text-sm">
          <div className="flex items-start justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs text-slate-500 font-medium">Physical Address</div>
                <div className="font-medium text-slate-900 text-xs sm:text-sm">{venue.address}</div>
              </div>
            </div>
            <button
              onClick={handleCopyAddress}
              className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition shrink-0 flex items-center gap-1"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 px-3 py-2 text-xs text-slate-600">
            <Clock className="w-4 h-4 text-slate-400 shrink-0" />
            <span><strong>Hours: </strong>{venue.hours}</span>
          </div>

          <div className="flex items-center gap-2.5 px-3 py-2 text-xs text-slate-600">
            <Phone className="w-4 h-4 text-slate-400 shrink-0" />
            <span><strong>Direct Phone: </strong><a href={`tel:${venue.phone}`} className="text-sky-700 font-semibold hover:underline">{venue.phone}</a></span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-semibold text-xs transition shadow-xs"
          >
            <Navigation className="w-4 h-4" />
            <span>Open in Google Maps</span>
          </a>

          <a
            href={appleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-xs transition shadow-xs"
          >
            <MapPin className="w-4 h-4" />
            <span>Open in Apple Maps</span>
          </a>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
          <a
            href={`tel:${venue.phone}`}
            className="text-slate-600 hover:text-slate-900 font-semibold flex items-center gap-1"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call Establishment ({venue.phone})</span>
          </a>

          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-800 font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
