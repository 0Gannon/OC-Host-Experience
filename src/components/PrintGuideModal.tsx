import React, { useState } from 'react';
import { Venue, Property } from '../types';
import { Printer, X, CheckSquare, Square, FileText, Sparkles, MapPin, Phone } from 'lucide-react';

interface PrintGuideModalProps {
  venues: Venue[];
  properties: Property[];
  selectedProperty: Property;
  selectedVenueIds: string[];
  hostPhone: string;
  onClose: () => void;
  onSelectAllVenues: () => void;
  onClearVenueSelections: () => void;
}

export const PrintGuideModal: React.FC<PrintGuideModalProps> = ({
  venues,
  selectedProperty,
  selectedVenueIds,
  hostPhone,
  onClose,
  onSelectAllVenues,
  onClearVenueSelections,
}) => {
  const [includePropertyManual, setIncludePropertyManual] = useState(true);
  const [filterMode, setFilterMode] = useState<'all' | 'selected' | 'food' | 'entertainment'>('all');

  const venuesToPrint = venues.filter((v) => {
    if (filterMode === 'selected') {
      return selectedVenueIds.length > 0 ? selectedVenueIds.includes(v.id) : true;
    }
    if (filterMode === 'food') return v.type === 'food';
    if (filterMode === 'entertainment') return v.type === 'entertainment';
    return true;
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 print:hidden">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl relative border border-slate-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center">
            <Printer className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 leading-tight">
              Export Printable Guide to PDF
            </h3>
            <p className="text-xs text-slate-500">
              Generate a clean, high-contrast offline pocket guide to save or print.
            </p>
          </div>
        </div>

        {/* Print Filter Options */}
        <div className="my-4 space-y-3 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1.5">
              Select Guide Content to Include:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`py-2 px-3 rounded-lg border font-medium text-left transition ${
                  filterMode === 'all'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                All Curated Spots ({venues.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('selected')}
                className={`py-2 px-3 rounded-lg border font-medium text-left transition ${
                  filterMode === 'selected'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                My Selected Checkmarks ({selectedVenueIds.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('food')}
                className={`py-2 px-3 rounded-lg border font-medium text-left transition ${
                  filterMode === 'food'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Dining & Crabs Only
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('entertainment')}
                className={`py-2 px-3 rounded-lg border font-medium text-left transition ${
                  filterMode === 'entertainment'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Entertainment & Activities
              </button>
            </div>
          </div>

          {/* Quick selection helpers */}
          <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
            <span>Currently configured to print {venuesToPrint.length} establishments</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onSelectAllVenues}
                className="text-sky-600 hover:underline font-semibold"
              >
                Select All
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={onClearVenueSelections}
                className="text-slate-500 hover:underline"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Include house manual header */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 mt-2">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includePropertyManual}
                onChange={(e) => setIncludePropertyManual(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-sky-600 focus:ring-0"
              />
              <div>
                <span className="font-semibold text-slate-800">
                  Include Rental House Credentials on Cover Sheet
                </span>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Prints smart lock code ({selectedProperty.doorCode}), Wi-Fi ({selectedProperty.wifiSsid}), parking stall #{selectedProperty.parkingInfo.slice(0, 20)}, and emergency host phone ({hostPhone}).
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <button
            onClick={handlePrint}
            className="flex-1 py-3 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl transition shadow-xs flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>Open Print Dialog / Save as PDF</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
