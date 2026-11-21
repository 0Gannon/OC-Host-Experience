import React, { useState } from 'react';
import { BookingReservation, Property } from '../types';
import { 
  Calendar, Key, MapPin, Gift, Check, 
  Copy, Search, LogOut, Compass
} from 'lucide-react';

interface MyReservationsViewProps {
  reservations: BookingReservation[];
  properties: Property[];
  onOpenCheckInForProperty: (property: Property) => void;
  onOpenWorkOrder: () => void;
  onNewBookingClick: () => void;
  onOpenGuide: () => void;
  onLookupReservation: (query: string) => boolean;
  onClearGuestSession: () => void;
  hostPhone: string;
}

export const MyReservationsView: React.FC<MyReservationsViewProps> = ({
  reservations,
  properties,
  onOpenCheckInForProperty,
  onOpenWorkOrder,
  onNewBookingClick,
  onOpenGuide,
  onLookupReservation,
  onClearGuestSession,
  hostPhone,
}) => {
  const [activeFilter, setActiveFilter] = useState<'upcoming' | 'past' | 'all'>('upcoming');
  const [searchCode, setSearchCode] = useState('');
  const [lookupInput, setLookupInput] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  const filteredReservations = reservations.filter((res) => {
    if (searchCode.trim()) {
      const q = searchCode.toLowerCase();
      const matchesId = res.id.toLowerCase().includes(q);
      const matchesName = res.guestName.toLowerCase().includes(q);
      const matchesProp = res.propertyName.toLowerCase().includes(q);
      if (!matchesId && !matchesName && !matchesProp) return false;
    }
    if (activeFilter === 'upcoming') return res.bookingType === 'current' || res.bookingType === 'upcoming';
    if (activeFilter === 'past') return res.bookingType === 'past';
    return true;
  });

  const handleCopyCode = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupInput.trim()) return;
    const found = onLookupReservation(lookupInput.trim());
    if (found) {
      setLookupInput('');
      setLookupError(null);
    } else {
      setLookupError('No matching reservation found. Try confirmation # OC-DIR-89241 or email sarah.jenkins@example.com.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-sky-700 tracking-wide">
            Guest Portal · Direct Booking Home
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1 tracking-tight">
            My Reservations & Stays
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review your direct bookings, access active smart door codes, and explore your Ocean City guest guide.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={onOpenGuide}
            className="px-4 py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-800 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap"
          >
            <Compass className="w-4 h-4 text-sky-700" />
            <span>Explore Local Guide</span>
          </button>
          <button
            onClick={onNewBookingClick}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Calendar className="w-4 h-4 text-emerald-400" />
            <span>Book Another Stay</span>
          </button>
          {reservations.length > 0 && (
            <button
              onClick={onClearGuestSession}
              className="px-3 py-2.5 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-xl text-xs font-medium transition flex items-center gap-1.5 whitespace-nowrap"
              title="Sign out of saved guest reservations and return to booking home"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setActiveFilter('upcoming')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeFilter === 'upcoming'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Current & Upcoming
          </button>
          <button
            onClick={() => setActiveFilter('past')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeFilter === 'past'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Past Stays
          </button>
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeFilter === 'all'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Bookings ({reservations.length})
          </button>
        </div>

        <div className="relative flex-1 max-w-xs">
          <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search reservation # or guest name..."
            value={searchCode}
            onChange={(e) => setSearchCode(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Reservations List */}
      <div className="space-y-5">
        {filteredReservations.map((res) => {
          const matchedProperty = properties.find((p) => p.id === res.propertyId) || properties[0];
          const isCurrentOrUpcoming = res.bookingType !== 'past';

          return (
            <div
              key={res.id}
              className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs hover:shadow-md transition flex flex-col lg:flex-row justify-between gap-6"
            >
              {/* Left Column: Property & Dates Info */}
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                    #{res.id}
                  </span>
                  <span
                    className={`font-semibold px-2.5 py-1 rounded-lg ${
                      isCurrentOrUpcoming
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isCurrentOrUpcoming ? 'Confirmed · Direct Booking' : 'Completed Stay'}
                  </span>
                  {res.paymentStatus === 'paid_in_full' && (
                    <span className="text-slate-500 font-medium">· Paid in Full</span>
                  )}
                </div>

                <div className="flex items-start gap-4">
                  <img
                    src={matchedProperty.image}
                    alt={res.propertyName}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-2xl object-cover shrink-0 hidden sm:block border border-slate-100"
                  />
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{res.propertyName}</h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{matchedProperty.location}</span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-600 font-medium mt-2">
                      <Calendar className="w-3.5 h-3.5 text-sky-600" />
                      <span>
                        <strong>{res.checkIn}</strong> to <strong>{res.checkOut}</strong> ({res.nights} {res.nights === 1 ? 'night' : 'nights'})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{res.guestsCount} Guests</span>
                    </div>
                  </div>
                </div>

                {/* Active Package Banner if present */}
                {res.selectedPackage && (
                  <div className="p-3 bg-sky-50/80 border border-sky-100 rounded-2xl text-xs text-sky-950 flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Gift className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sky-900">
                          Package Included: {res.selectedPackage.name}
                        </span>
                        <span className="text-[10px] font-bold text-sky-800 bg-sky-100 px-2 py-0.5 rounded-full">
                          {res.selectedPackage.badge}
                        </span>
                      </div>
                      <div className="text-[11px] text-sky-800 mt-0.5">
                        {res.selectedPackage.tagline}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-600">
                        Inclusions: {res.selectedPackage.inclusions.slice(0, 2).join(' · ')}...
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Key Access & Direct Actions */}
              <div className="lg:w-80 flex flex-col justify-between pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-100 lg:pl-6 space-y-4">
                {/* Smart Door Code Box */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-center">
                  <div className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider mb-1">
                    Smart Door Keycode
                  </div>
                  <div className="text-2xl font-mono font-bold tracking-wider text-slate-900">
                    {res.doorCodeGenerated}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Key active: 4:00 PM Check-In to 10:00 AM Check-Out
                  </p>

                  <button
                    onClick={() => handleCopyCode(res.id, res.doorCodeGenerated)}
                    className="mt-2.5 w-full py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5"
                  >
                    {copiedCodeId === res.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Code Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                        <span>Copy Keycode</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Financial Summary & Direct Actions */}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center text-slate-600">
                    <span>Total Direct Price:</span>
                    <span className="font-bold text-slate-900 font-mono tabular-nums text-sm">
                      ${res.totalPrice}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-emerald-700 font-semibold text-[11px]">
                    <span>Saved vs Third-Party OTA:</span>
                    <span className="font-mono tabular-nums">-${res.savingsVsAirbnb}</span>
                  </div>

                  <div className="pt-2 flex flex-col gap-2">
                    <button
                      onClick={() => onOpenCheckInForProperty(matchedProperty)}
                      className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      <Key className="w-3.5 h-3.5 text-sky-400" />
                      <span>Open Digital Key & Stay Hub</span>
                    </button>

                    <button
                      onClick={onOpenWorkOrder}
                      className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
                    >
                      Concierge & Work Order Dispatch
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {filteredReservations.length === 0 && (
          <div className="text-center py-12 bg-white border border-slate-200 rounded-3xl p-8">
            <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">
              {reservations.length === 0 ? 'Already Booked Your Stay?' : 'No Matching Reservations'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              {reservations.length === 0
                ? 'Enter your confirmation number or booking email below to load your reservation, digital door code, and stay details.'
                : 'No reservations match your current filter. Try switching to All Bookings or clearing your search.'}
            </p>

            {reservations.length === 0 && (
              <form
                onSubmit={handleLookupSubmit}
                className="mt-5 max-w-md mx-auto flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="text"
                  value={lookupInput}
                  onChange={(e) => {
                    setLookupInput(e.target.value);
                    if (lookupError) setLookupError(null);
                  }}
                  placeholder="Confirmation # (e.g. OC-DIR-89241) or email"
                  className="flex-1 px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition whitespace-nowrap"
                >
                  Find Booking
                </button>
              </form>
            )}

            {lookupError && (
              <p className="text-xs text-rose-600 mt-2 font-medium">{lookupError}</p>
            )}

            <div className="mt-6 pt-5 border-t border-slate-100">
              <p className="text-xs text-slate-500 mb-3">
                Ready to plan your Ocean City getaway with zero platform fees?
              </p>
              <button
                onClick={onNewBookingClick}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition"
              >
                Book a Direct Stay
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
