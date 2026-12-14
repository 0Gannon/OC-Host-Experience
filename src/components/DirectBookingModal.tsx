import React, { useState } from 'react';
import { Property, BookingReservation, DateFlexibility } from '../types';
import { PACKAGE_DEALS } from '../data/packagesData';
import {
  Calendar,
  Check,
  X,
  ShieldCheck,
  Sparkles,
  Key,
  MapPin,
  Gift,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { useGoogleCalendar } from './GoogleCalendarProvider';
import { GoogleSignInButton } from './GoogleSignInButton';
import { CalendarConfirmModal } from './CalendarConfirmModal';

interface DirectBookingModalProps {
  properties: Property[];
  selectedProperty: Property;
  initialPackageId?: string | null;
  onClose: () => void;
  onBookingConfirmed: (reservation: BookingReservation) => void;
  onReservationUpdated?: (reservation: BookingReservation) => void;
}

export const DirectBookingModal: React.FC<DirectBookingModalProps> = ({
  properties,
  selectedProperty,
  initialPackageId = 'stay-and-dine',
  onClose,
  onBookingConfirmed,
  onReservationUpdated,
}) => {
  const {
    user,
    isConnected,
    isLoggingIn,
    authError,
    calendars,
    selectedCalendarId,
    selectedCalendarSummary,
    setSelectedCalendarId,
    signIn,
    sendBookingToCalendar,
  } = useGoogleCalendar();

  const [propId, setPropId] = useState(selectedProperty.id);
  const [guestName, setGuestName] = useState(user?.displayName || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [guestPhone, setGuestPhone] = useState('');
  const [checkIn, setCheckIn] = useState('2026-07-16');
  const [checkOut, setCheckOut] = useState('2026-07-20');
  const [flexibility, setFlexibility] = useState<DateFlexibility>('exact');
  const [guestsCount, setGuestsCount] = useState(4);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(initialPackageId);
  const [expandedPackageId, setExpandedPackageId] = useState<string | null>(initialPackageId);
  const [specialRequests, setSpecialRequests] = useState('');
  const [syncToCalendar, setSyncToCalendar] = useState(true);

  const [confirmedReservation, setConfirmedReservation] = useState<BookingReservation | null>(null);
  const [pendingReservationForCalendar, setPendingReservationForCalendar] =
    useState<BookingReservation | null>(null);
  const [isSyncingCalendar, setIsSyncingCalendar] = useState(false);
  const [calendarSyncError, setCalendarSyncError] = useState<string | null>(null);

  const currentProperty = properties.find((p) => p.id === propId) || selectedProperty;
  const chosenPackage = PACKAGE_DEALS.find((pkg) => pkg.id === selectedPackageId);

  // Calculate nights
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  const diffTime = Math.max(1, checkOutDate.getTime() - checkInDate.getTime());
  let nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

  // If user picks full week discount, default to 7 nights if fewer
  if (flexibility === 'full_week_discount' && nights < 7) {
    nights = 7;
  }

  let subtotal = currentProperty.pricePerNight * nights;

  // 10% extended stay direct discount for 7+ nights
  let weeklyDiscount = 0;
  if (flexibility === 'full_week_discount' || nights >= 7) {
    weeklyDiscount = Math.round(subtotal * 0.1);
    subtotal -= weeklyDiscount;
  }

  const cleaningFee = 160;
  const packagePrice = chosenPackage ? chosenPackage.price : 0;
  const tax = Math.round((subtotal + cleaningFee) * 0.105);
  const totalPrice = subtotal + cleaningFee + tax + packagePrice;
  const savingsVsAirbnb =
    Math.round(subtotal * 0.142) +
    (chosenPackage ? chosenPackage.savingsEstimate : 0) +
    weeklyDiscount;

  const buildReservationDraft = (): BookingReservation => {
    const generatedCode = `${Math.floor(1000 + Math.random() * 9000)}#`;
    return {
      id: `OC-DIR-${Math.floor(10000 + Math.random() * 90000)}`,
      propertyId: currentProperty.id,
      propertyName: currentProperty.name,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      guestPhone: guestPhone.trim(),
      checkIn,
      checkOut,
      nights,
      guestsCount,
      subtotal,
      cleaningFee,
      tax,
      selectedPackage: chosenPackage,
      packagePrice,
      flexibilityRange: flexibility,
      isFlexibleDates: flexibility !== 'exact',
      totalPrice,
      savingsVsAirbnb,
      doorCodeGenerated: generatedCode,
      status: 'confirmed',
      bookingType: 'upcoming',
      paymentStatus: 'paid_in_full',
      createdAt: new Date().toISOString(),
      specialRequests: specialRequests.trim() || undefined,
    };
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestEmail.trim() || !guestPhone.trim()) return;

    const reservation = buildReservationDraft();
    setCalendarSyncError(null);

    if (isConnected && syncToCalendar) {
      // Explicit user confirmation required before creating Google Calendar event
      setPendingReservationForCalendar(reservation);
      return;
    }

    setConfirmedReservation(reservation);
    onBookingConfirmed(reservation);
  };

  const handleConfirmSendToCalendar = async () => {
    const targetRes = pendingReservationForCalendar;
    if (!targetRes) return;

    const isPostConfirmSync = Boolean(confirmedReservation && confirmedReservation.id === targetRes.id);

    setIsSyncingCalendar(true);
    setCalendarSyncError(null);
    try {
      const created = await sendBookingToCalendar(targetRes, currentProperty, selectedCalendarId);
      const syncedReservation: BookingReservation = {
        ...targetRes,
        googleCalendarEventId: created.eventId,
        googleCalendarEventLink: created.htmlLink,
        googleCalendarId: created.calendarId,
        googleCalendarSyncedAt: new Date().toISOString(),
      };
      setPendingReservationForCalendar(null);
      setConfirmedReservation(syncedReservation);

      if (isPostConfirmSync) {
        onReservationUpdated?.(syncedReservation);
      } else {
        onBookingConfirmed(syncedReservation);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to send event to Google Calendar.';
      setCalendarSyncError(msg);
      setPendingReservationForCalendar(null);

      // Preserve the guest's confirmed direct booking even if calendar sync fails
      if (!isPostConfirmSync) {
        setConfirmedReservation(targetRes);
        onBookingConfirmed(targetRes);
      }
    } finally {
      setIsSyncingCalendar(false);
    }
  };

  const handleCancelCalendarConfirm = () => {
    setPendingReservationForCalendar(null);
  };

  const handleSignInAndAutoFill = async () => {
    const ok = await signIn();
    if (ok) {
      setCalendarSyncError(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl relative border border-slate-200 max-h-[94vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {!confirmedReservation ? (
          <form onSubmit={handleBookingSubmit} className="space-y-5">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 uppercase tracking-wide">
                <ShieldCheck className="w-4 h-4" />
                <span>Direct Host Booking Engine · Flexible Dates & VIP Packages</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mt-1 tracking-tight">
                Reserve Directly with Your Host
              </h3>
              <p className="text-xs text-slate-500">
                Guaranteed lowest rates, $0 OTA service commissions, exclusive custom packages, and Google Calendar booking sync.
              </p>
            </div>

            {/* Property Selector */}
            <div className="text-xs">
              <label className="font-semibold text-slate-700 block mb-1">Select Property</label>
              <select
                value={propId}
                onChange={(e) => setPropId(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white font-medium text-slate-900"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · ${p.pricePerNight}/night ({p.zone} · Sleeps {p.sleeps})
                  </option>
                ))}
              </select>
            </div>

            {/* Property Thumbnail strip */}
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center gap-3">
              <img
                src={currentProperty.image}
                alt={currentProperty.name}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-xl object-cover shrink-0"
              />
              <div className="flex-1 text-xs">
                <div className="font-bold text-slate-900">{currentProperty.name}</div>
                <div className="text-slate-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{currentProperty.location}</span>
                </div>
                <div className="text-slate-600 mt-1 font-medium">
                  {currentProperty.bedrooms} Bed · {currentProperty.bathrooms} Bath · Sleeps {currentProperty.sleeps} · Door Keycode & Wi-Fi Ready
                </div>
              </div>
            </div>

            {/* SECTION 1: DATES & FLEXIBILITY */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  1. Dates & Flexible Range
                </span>
                <span className="text-[11px] text-sky-700 font-semibold">
                  {nights} {nights === 1 ? 'Night' : 'Nights'} Selected
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Target Check-In</label>
                  <input
                    type="date"
                    required
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Target Check-Out</label>
                  <input
                    type="date"
                    required
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Number of Guests</label>
                  <select
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none bg-white font-medium"
                  >
                    {Array.from({ length: currentProperty.sleeps }, (_, i) => i + 1).map((num) => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? 'Guest' : 'Guests'} (Max {currentProperty.sleeps})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Flexible Date Options Buttons */}
              <div className="pt-1">
                <label className="text-[11px] font-semibold text-slate-600 block mb-1.5">
                  Date Flexibility & Special Rates:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setFlexibility('exact')}
                    className={`py-2 px-2.5 rounded-xl border text-center transition font-medium cursor-pointer ${
                      flexibility === 'exact'
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Exact Dates
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlexibility('plus_minus_1')}
                    className={`py-2 px-2.5 rounded-xl border text-center transition font-medium cursor-pointer ${
                      flexibility === 'plus_minus_1'
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    ± 1 Day Flexible
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlexibility('weekend')}
                    className={`py-2 px-2.5 rounded-xl border text-center transition font-medium cursor-pointer ${
                      flexibility === 'weekend'
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Long Weekend
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlexibility('full_week_discount')}
                    className={`py-2 px-2.5 rounded-xl border text-center transition font-medium cursor-pointer ${
                      flexibility === 'full_week_discount'
                        ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
                        : 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100'
                    }`}
                  >
                    Full Week (-10%)
                  </button>
                </div>

                {flexibility === 'full_week_discount' && (
                  <p className="text-[11px] text-emerald-700 font-semibold mt-1.5 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Weekly Stay Deal: 10% Host Direct Extended Stay Discount applied!</span>
                  </p>
                )}
              </div>
            </div>

            {/* SECTION 2: CHOOSE FROM AVAILABLE PACKAGE DEALS */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                  <Gift className="w-4 h-4 text-sky-600" />
                  <span>2. Select an Experience Package Deal (Optional)</span>
                </span>
                {selectedPackageId && (
                  <button
                    type="button"
                    onClick={() => setSelectedPackageId(null)}
                    className="text-[11px] text-slate-500 hover:text-slate-800 underline cursor-pointer"
                  >
                    No Package (Room Only)
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {PACKAGE_DEALS.map((pkg) => {
                  const isSelected = selectedPackageId === pkg.id;
                  const isExpanded = expandedPackageId === pkg.id;

                  return (
                    <div
                      key={pkg.id}
                      className={`border rounded-2xl transition overflow-hidden ${
                        isSelected
                          ? 'border-sky-600 bg-sky-50/40 ring-2 ring-sky-500/20'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="p-3.5 flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5 flex-1">
                          <input
                            type="radio"
                            name="packageSelection"
                            checked={isSelected}
                            onChange={() => {
                              setSelectedPackageId(pkg.id);
                              setExpandedPackageId(pkg.id);
                            }}
                            className="mt-1 w-4 h-4 text-sky-600 focus:ring-0 cursor-pointer"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 text-xs sm:text-sm">
                                {pkg.name}
                              </span>
                              <span className="text-[10px] font-bold text-sky-800 bg-sky-100 px-2 py-0.5 rounded-full">
                                {pkg.badge}
                              </span>
                            </div>
                            <div className="text-xs text-slate-600 mt-0.5">{pkg.tagline}</div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-bold text-sm text-slate-900 font-mono tabular-nums">
                            +${pkg.price}
                          </div>
                          <button
                            type="button"
                            onClick={() => setExpandedPackageId(isExpanded ? null : pkg.id)}
                            className="text-[11px] text-sky-700 hover:text-sky-800 font-semibold flex items-center gap-0.5 justify-end mt-1 cursor-pointer"
                          >
                            <span>{isExpanded ? 'Less' : 'Inclusions'}</span>
                            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="px-4 pb-3.5 pt-1 text-xs border-t border-slate-100/80 bg-white/70">
                          <p className="text-slate-600 text-[11px] mb-2 leading-relaxed">
                            {pkg.description}
                          </p>
                          <div className="font-semibold text-slate-800 text-[11px] mb-1">
                            Everything Included in This Package:
                          </div>
                          <ul className="space-y-1 text-[11px] text-slate-700">
                            {pkg.inclusions.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                          <div className="mt-2 text-[10px] text-emerald-800 font-medium">
                            Estimated package retail value savings: approx. ${pkg.savingsEstimate}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* SECTION 3: GUEST INFORMATION */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                3. Primary Guest Contact Details
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Full Legal Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lauren Davis"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Email (for confirmation)</label>
                  <input
                    type="email"
                    required
                    placeholder="lauren@example.com"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Cell Phone (for door code SMS)</label>
                  <input
                    type="tel"
                    required
                    placeholder="(410) 555-0182"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="font-semibold text-slate-700 block mb-1">
                  Special Occasion or Host Notes <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Celebrating 10th anniversary / Need high chair / Bringing small dog"
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none"
                />
              </div>
            </div>

            {/* SECTION 4: GOOGLE CALENDAR BOOKING SYNC */}
            <div className="p-4 bg-sky-50/70 border border-sky-200 rounded-2xl text-xs space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-slate-900">Google Calendar Booking Sync</div>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      {isConnected
                        ? `Connected as ${user?.email || 'Google account'}. Scheduled bookings will be sent directly to your calendar.`
                        : 'Sign in with Google so this booking is sent automatically to your Google Calendar upon confirmation.'}
                    </p>
                  </div>
                </div>

                {!isConnected && (
                  <div className="shrink-0">
                    <GoogleSignInButton
                      onClick={handleSignInAndAutoFill}
                      disabled={isLoggingIn}
                      label={isLoggingIn ? 'Connecting…' : 'Sign in with Google'}
                      compact
                    />
                  </div>
                )}
              </div>

              {isConnected && (
                <div className="pt-2 border-t border-sky-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={syncToCalendar}
                      onChange={(e) => setSyncToCalendar(e.target.checked)}
                      className="w-4 h-4 rounded text-sky-600 focus:ring-sky-500 cursor-pointer"
                    />
                    <span>Send booking to Google Calendar on confirmation</span>
                  </label>

                  {calendars.length > 0 && syncToCalendar && (
                    <select
                      value={selectedCalendarId}
                      onChange={(e) => setSelectedCalendarId(e.target.value)}
                      className="px-2.5 py-1.5 bg-white border border-sky-200 rounded-lg text-[11px] font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      {calendars.map((cal) => (
                        <option key={cal.id} value={cal.id}>
                          {cal.primary ? `${cal.summary} (Primary)` : cal.summary}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              {authError && (
                <div className="flex items-center gap-1.5 text-[11px] text-rose-700 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}
            </div>

            {/* SECTION 5: TRANSPARENT DIRECT PRICING LEDGER */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs space-y-2">
              <div className="flex justify-between text-slate-600">
                <span>
                  Base Rate: ${currentProperty.pricePerNight} × {nights} nights
                </span>
                <span className="font-mono tabular-nums font-semibold">
                  ${currentProperty.pricePerNight * nights}
                </span>
              </div>

              {weeklyDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Weekly Direct Booking Discount (10%)</span>
                  <span className="font-mono tabular-nums">-${weeklyDiscount}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-600">
                <span>Standard Departure Cleaning & Linen Service</span>
                <span className="font-mono tabular-nums font-semibold">${cleaningFee}</span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Maryland & Worcester County Lodging Tax (10.5%)</span>
                <span className="font-mono tabular-nums font-semibold">${tax}</span>
              </div>

              {chosenPackage && (
                <div className="flex justify-between text-sky-800 font-semibold pt-1 border-t border-slate-200">
                  <span className="flex items-center gap-1">
                    <Gift className="w-3.5 h-3.5 text-sky-600" />
                    <span>Added Package: {chosenPackage.name}</span>
                  </span>
                  <span className="font-mono tabular-nums">+${packagePrice}</span>
                </div>
              )}

              <div className="flex justify-between text-emerald-800 font-semibold pt-1 border-t border-slate-200">
                <span>Direct Host Booking Fee (OTA Commission Saved)</span>
                <span className="font-mono tabular-nums text-emerald-700">$0.00 Free</span>
              </div>

              <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-300">
                <span>Total Direct Reservation Price</span>
                <span className="font-mono tabular-nums text-lg text-emerald-900">${totalPrice}</span>
              </div>

              <div className="text-[11px] text-emerald-800 text-center font-medium bg-emerald-100/70 py-1.5 rounded-lg">
                Total Estimated Savings vs Airbnb / VRBO: <strong>${savingsVsAirbnb}</strong>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-2xl transition shadow-sm cursor-pointer"
            >
              {isConnected && syncToCalendar
                ? `Review & Send to Google Calendar · $${totalPrice}`
                : `Confirm Direct Reservation · $${totalPrice}`}
            </button>
          </form>
        ) : (
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-3">
              <Check className="w-8 h-8" />
            </div>
            <h4 className="text-2xl font-bold text-slate-900 tracking-tight">
              Direct Reservation Confirmed!
            </h4>
            <div className="text-xs font-mono font-bold text-sky-700 my-1">
              Reservation #{confirmedReservation.id}
            </div>

            <p className="text-xs text-slate-600 mt-2 max-w-md mx-auto">
              Welcome to <strong>{confirmedReservation.propertyName}</strong>! A detailed confirmation and receipt have been stored in your <strong>My Reservations</strong> section.
            </p>

            {/* Google Calendar Sync Status Card */}
            <div className="my-4 p-4 rounded-2xl border max-w-md mx-auto text-left text-xs bg-slate-50 border-slate-200">
              {confirmedReservation.googleCalendarEventId ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                      <Calendar className="w-4 h-4 text-emerald-600" />
                      <span>Scheduled on Google Calendar</span>
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Synced
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Check-in ({confirmedReservation.checkIn}, 4:00 PM) through check-out ({confirmedReservation.checkOut}, 10:00 AM) with door code & property details added to <strong>{selectedCalendarSummary}</strong>.
                  </p>
                  {confirmedReservation.googleCalendarEventLink && (
                    <a
                      href={confirmedReservation.googleCalendarEventLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 underline"
                    >
                      <span>Open Event in Google Calendar</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-1.5 font-bold text-slate-900">
                    <Calendar className="w-4 h-4 text-sky-600" />
                    <span>Send This Booking to Google Calendar</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Add your Ocean City stay, check-in details, and smart lock code directly to your Google Calendar.
                  </p>
                  {calendarSyncError && (
                    <p className="text-[11px] text-rose-600 font-medium">{calendarSyncError}</p>
                  )}
                  {isConnected ? (
                    <button
                      type="button"
                      onClick={() => setPendingReservationForCalendar(confirmedReservation)}
                      className="w-full py-2 px-3 bg-sky-600 hover:bg-sky-500 text-white font-semibold rounded-xl text-xs transition cursor-pointer"
                    >
                      Send Booking to {selectedCalendarSummary}
                    </button>
                  ) : (
                    <div className="pt-0.5">
                      <GoogleSignInButton
                        onClick={handleSignInAndAutoFill}
                        disabled={isLoggingIn}
                        label={isLoggingIn ? 'Connecting…' : 'Sign in with Google'}
                        compact
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {confirmedReservation.selectedPackage && (
              <div className="my-4 p-3 bg-sky-50 border border-sky-200 rounded-2xl text-xs text-sky-900 text-left max-w-md mx-auto">
                <div className="font-bold flex items-center gap-1.5 mb-1">
                  <Gift className="w-4 h-4 text-sky-700" />
                  <span>Package Active: {confirmedReservation.selectedPackage.name}</span>
                </div>
                <div className="text-[11px] text-sky-800">
                  {confirmedReservation.selectedPackage.tagline}
                </div>
              </div>
            )}

            <div className="my-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-left text-xs max-w-sm mx-auto space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Key className="w-4 h-4 text-sky-600" />
                <span>Smart Lock Door Code:</span>
                <span className="text-lg font-mono text-emerald-700 tracking-wider">
                  {confirmedReservation.doorCodeGenerated}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Active from check-in ({confirmedReservation.checkIn} at 4:00 PM) to check-out ({confirmedReservation.checkOut} at 10:00 AM).
              </p>
            </div>

            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800 transition cursor-pointer"
            >
              View in My Reservations
            </button>
          </div>
        )}
      </div>

      {/* Mandatory Explicit Confirmation Modal before creating Google Calendar event */}
      <CalendarConfirmModal
        isOpen={Boolean(pendingReservationForCalendar)}
        mode="create"
        title="Send Scheduled Booking to Google Calendar?"
        description={`Confirm adding this booking event to "${selectedCalendarSummary}" in your Google Calendar.`}
        details={
          pendingReservationForCalendar
            ? [
                `Event: OC Stay: ${currentProperty.name} — ${pendingReservationForCalendar.guestName} (#${pendingReservationForCalendar.id})`,
                `Schedule: ${pendingReservationForCalendar.checkIn} (4:00 PM) → ${pendingReservationForCalendar.checkOut} (10:00 AM) ET`,
                `Location: ${currentProperty.location}`,
                `Attendee: ${pendingReservationForCalendar.guestEmail}`,
              ]
            : []
        }
        confirmLabel="Confirm & Send to Calendar"
        isSubmitting={isSyncingCalendar}
        onConfirm={handleConfirmSendToCalendar}
        onCancel={handleCancelCalendarConfirm}
      />
    </div>
  );
};
