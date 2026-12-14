import React, { useState } from 'react';
import { BookingReservation, Property } from '../types';
import {
  Calendar,
  Key,
  MapPin,
  Gift,
  Check,
  Copy,
  Search,
  LogOut,
  Compass,
  ExternalLink,
  RefreshCw,
  Trash2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useGoogleCalendar } from './GoogleCalendarProvider';
import { GoogleSignInButton } from './GoogleSignInButton';
import { CalendarConfirmModal } from './CalendarConfirmModal';

interface MyReservationsViewProps {
  reservations: BookingReservation[];
  properties: Property[];
  onOpenCheckInForProperty: (property: Property) => void;
  onOpenWorkOrder: () => void;
  onNewBookingClick: () => void;
  onOpenGuide: () => void;
  onLookupReservation: (query: string) => boolean;
  onClearGuestSession: () => void;
  onReservationUpdated: (reservation: BookingReservation) => void;
  hostPhone: string;
}

type PendingCalendarAction =
  | { type: 'create_single'; reservation: BookingReservation; property: Property }
  | { type: 'bulk_create'; items: Array<{ reservation: BookingReservation; property: Property }> }
  | { type: 'delete_single'; reservation: BookingReservation }
  | null;

export const MyReservationsView: React.FC<MyReservationsViewProps> = ({
  reservations,
  properties,
  onOpenCheckInForProperty,
  onOpenWorkOrder,
  onNewBookingClick,
  onOpenGuide,
  onLookupReservation,
  onClearGuestSession,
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
    upcomingEvents,
    isLoadingEvents,
    signIn,
    signOut,
    refreshCalendarData,
    sendBookingToCalendar,
    removeBookingFromCalendar,
  } = useGoogleCalendar();

  const [activeFilter, setActiveFilter] = useState<'upcoming' | 'past' | 'all'>('upcoming');
  const [searchCode, setSearchCode] = useState('');
  const [lookupInput, setLookupInput] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  const [pendingAction, setPendingAction] = useState<PendingCalendarAction>(null);
  const [isCalendarWorking, setIsCalendarWorking] = useState(false);
  const [calendarFeedback, setCalendarFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [showCalendarEvents, setShowCalendarEvents] = useState(false);

  const unsyncedReservations = reservations.filter((r) => !r.googleCalendarEventId);

  const filteredReservations = reservations.filter((res) => {
    if (searchCode.trim()) {
      const q = searchCode.toLowerCase();
      const matchesId = res.id.toLowerCase().includes(q);
      const matchesName = res.guestName.toLowerCase().includes(q);
      const matchesProp = res.propertyName.toLowerCase().includes(q);
      if (!matchesId && !matchesName && !matchesProp) return false;
    }
    if (activeFilter === 'upcoming')
      return res.bookingType === 'current' || res.bookingType === 'upcoming';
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
      setLookupError(
        'No matching reservation found. Try confirmation # OC-DIR-89241 or email sarah.jenkins@example.com.'
      );
    }
  };

  const handleRequestSyncSingle = async (res: BookingReservation, prop: Property) => {
    setCalendarFeedback(null);
    if (!isConnected) {
      const ok = await signIn();
      if (!ok) return;
    }
    setPendingAction({ type: 'create_single', reservation: res, property: prop });
  };

  const handleRequestBulkSync = async () => {
    setCalendarFeedback(null);
    if (unsyncedReservations.length === 0) return;
    if (!isConnected) {
      const ok = await signIn();
      if (!ok) return;
    }
    const items = unsyncedReservations.map((res) => ({
      reservation: res,
      property: properties.find((p) => p.id === res.propertyId) || properties[0],
    }));
    setPendingAction({ type: 'bulk_create', items });
  };

  const handleRequestDeleteEvent = async (res: BookingReservation) => {
    setCalendarFeedback(null);
    if (!res.googleCalendarEventId) return;
    if (!isConnected) {
      const ok = await signIn();
      if (!ok) return;
    }
    setPendingAction({ type: 'delete_single', reservation: res });
  };

  const handleExecutePendingAction = async () => {
    if (!pendingAction) return;
    setIsCalendarWorking(true);
    setCalendarFeedback(null);

    try {
      if (pendingAction.type === 'create_single') {
        const { reservation, property } = pendingAction;
        const created = await sendBookingToCalendar(reservation, property, selectedCalendarId);
        onReservationUpdated({
          ...reservation,
          googleCalendarEventId: created.eventId,
          googleCalendarEventLink: created.htmlLink,
          googleCalendarId: created.calendarId,
          googleCalendarSyncedAt: new Date().toISOString(),
        });
        setCalendarFeedback({
          type: 'success',
          message: `Booking #${reservation.id} was sent to "${selectedCalendarSummary}".`,
        });
      } else if (pendingAction.type === 'bulk_create') {
        let syncedCount = 0;
        for (const { reservation, property } of pendingAction.items) {
          const created = await sendBookingToCalendar(reservation, property, selectedCalendarId);
          onReservationUpdated({
            ...reservation,
            googleCalendarEventId: created.eventId,
            googleCalendarEventLink: created.htmlLink,
            googleCalendarId: created.calendarId,
            googleCalendarSyncedAt: new Date().toISOString(),
          });
          syncedCount += 1;
        }
        setCalendarFeedback({
          type: 'success',
          message: `Sent ${syncedCount} scheduled booking${syncedCount === 1 ? '' : 's'} to "${selectedCalendarSummary}".`,
        });
      } else if (pendingAction.type === 'delete_single') {
        const { reservation } = pendingAction;
        if (reservation.googleCalendarEventId) {
          await removeBookingFromCalendar(
            reservation.googleCalendarEventId,
            reservation.googleCalendarId || selectedCalendarId
          );
          onReservationUpdated({
            ...reservation,
            googleCalendarEventId: undefined,
            googleCalendarEventLink: undefined,
            googleCalendarId: undefined,
            googleCalendarSyncedAt: undefined,
          });
          setCalendarFeedback({
            type: 'success',
            message: `Removed booking #${reservation.id} from Google Calendar.`,
          });
        }
      }
      setPendingAction(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google Calendar operation failed.';
      setCalendarFeedback({ type: 'error', message: msg });
      setPendingAction(null);
    } finally {
      setIsCalendarWorking(false);
    }
  };

  const formatCalendarEventDate = (iso?: string) => {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return iso;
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
            Review your direct bookings, sync stays to Google Calendar, and access active smart door codes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={onOpenGuide}
            className="px-4 py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-800 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Compass className="w-4 h-4 text-sky-700" />
            <span>Explore Local Guide</span>
          </button>
          <button
            onClick={onNewBookingClick}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-emerald-400" />
            <span>Book Another Stay</span>
          </button>
          {reservations.length > 0 && (
            <button
              onClick={onClearGuestSession}
              className="px-3 py-2.5 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-xl text-xs font-medium transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              title="Sign out of saved guest reservations and return to booking home"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </div>

      {/* Google Calendar Integration Bar */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm font-bold text-slate-900">
                  Google Calendar Scheduled Bookings
                </h2>
                {isConnected && (
                  <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    Connected · {user?.email}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {isConnected
                  ? 'Every new direct booking can be sent to your Google Calendar with check-in times, address, and door code.'
                  : 'Sign in with Google to send all scheduled bookings directly to your Google Calendar and view upcoming stays.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!isConnected ? (
              <GoogleSignInButton
                onClick={signIn}
                disabled={isLoggingIn}
                label={isLoggingIn ? 'Connecting…' : 'Sign in with Google'}
              />
            ) : (
              <>
                {calendars.length > 0 && (
                  <select
                    value={selectedCalendarId}
                    onChange={(e) => setSelectedCalendarId(e.target.value)}
                    aria-label="Select Google Calendar"
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    {calendars.map((cal) => (
                      <option key={cal.id} value={cal.id}>
                        {cal.primary ? `${cal.summary} (Primary)` : cal.summary}
                      </option>
                    ))}
                  </select>
                )}

                {unsyncedReservations.length > 0 && (
                  <button
                    type="button"
                    onClick={handleRequestBulkSync}
                    className="px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Sync All Bookings ({unsyncedReservations.length})</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => refreshCalendarData()}
                  disabled={isLoadingEvents}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  title="Refresh Google Calendar events"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingEvents ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>

                <button
                  type="button"
                  onClick={signOut}
                  className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-xl text-xs font-medium transition cursor-pointer"
                >
                  Disconnect
                </button>
              </>
            )}
          </div>
        </div>

        {(authError || calendarFeedback) && (
          <div
            className={`px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2 ${
              authError || calendarFeedback?.type === 'error'
                ? 'bg-rose-50 text-rose-800 border border-rose-200'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
            }`}
          >
            {authError || calendarFeedback?.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <Check className="w-4 h-4 shrink-0" />
            )}
            <span>{authError || calendarFeedback?.message}</span>
          </div>
        )}

        {/* Upcoming Google Calendar Events Preview */}
        {isConnected && (
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowCalendarEvents((prev) => !prev)}
              className="flex items-center justify-between w-full text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
            >
              <span>
                Upcoming Events on {selectedCalendarSummary} ({upcomingEvents.length})
              </span>
              {showCalendarEvents ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {showCalendarEvents && (
              <div className="mt-3 space-y-2">
                {isLoadingEvents ? (
                  <p className="text-xs text-slate-500">Loading Google Calendar events…</p>
                ) : upcomingEvents.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No upcoming events found on this calendar yet. Book a stay or click Sync All Bookings above to add your scheduled reservations.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {upcomingEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-start justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 truncate">
                            {ev.summary || '(Untitled Event)'}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {formatCalendarEventDate(ev.start?.dateTime || ev.start?.date)}
                            {ev.end?.dateTime || ev.end?.date
                              ? ` → ${formatCalendarEventDate(ev.end?.dateTime || ev.end?.date)}`
                              : ''}
                          </div>
                          {ev.location && (
                            <div className="text-[11px] text-slate-500 truncate mt-0.5">
                              {ev.location}
                            </div>
                          )}
                        </div>
                        {ev.htmlLink && (
                          <a
                            href={ev.htmlLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-sky-700 hover:bg-sky-100 rounded-lg transition shrink-0"
                            title="Open in Google Calendar"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setActiveFilter('upcoming')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              activeFilter === 'upcoming'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Current & Upcoming
          </button>
          <button
            onClick={() => setActiveFilter('past')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              activeFilter === 'past'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Past Stays
          </button>
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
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
                  {res.googleCalendarEventId && (
                    <span className="inline-flex items-center gap-1 font-semibold px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800 border border-sky-200">
                      <Calendar className="w-3 h-3 text-sky-600" />
                      <span>Synced to Google Calendar</span>
                    </span>
                  )}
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
                        <strong>{res.checkIn}</strong> to <strong>{res.checkOut}</strong> ({res.nights}{' '}
                        {res.nights === 1 ? 'night' : 'nights'})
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
                    className="mt-2.5 w-full py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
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
                      className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Key className="w-3.5 h-3.5 text-sky-400" />
                      <span>Open Digital Key & Stay Hub</span>
                    </button>

                    {res.googleCalendarEventId ? (
                      <div className="flex items-center gap-1.5">
                        <a
                          href={res.googleCalendarEventLink || 'https://calendar.google.com'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 py-1.5 px-2.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>View in Google Calendar</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleRequestDeleteEvent(res)}
                          className="p-1.5 bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 rounded-xl transition cursor-pointer"
                          title="Remove event from Google Calendar"
                          aria-label="Remove event from Google Calendar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRequestSyncSingle(res, matchedProperty)}
                        className="w-full py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Send to Google Calendar</span>
                      </button>
                    )}

                    <button
                      onClick={onOpenWorkOrder}
                      className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer"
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
                  className="px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer"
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
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Book a Direct Stay
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Explicit Confirmation Modal for all Google Calendar create/bulk/delete mutations */}
      <CalendarConfirmModal
        isOpen={Boolean(pendingAction)}
        mode={
          pendingAction?.type === 'delete_single'
            ? 'delete'
            : pendingAction?.type === 'bulk_create'
            ? 'bulk_create'
            : 'create'
        }
        title={
          pendingAction?.type === 'delete_single'
            ? 'Remove Booking Event from Google Calendar?'
            : pendingAction?.type === 'bulk_create'
            ? `Send ${pendingAction.items.length} Bookings to Google Calendar?`
            : 'Send Booking to Google Calendar?'
        }
        description={
          pendingAction?.type === 'delete_single'
            ? 'This permanently removes the scheduled stay event from your Google Calendar. Your direct reservation record in this app will remain intact.'
            : pendingAction?.type === 'bulk_create'
            ? `This will create ${pendingAction.items.length} scheduled booking event(s) in "${selectedCalendarSummary}".`
            : `This will create a scheduled stay event in "${selectedCalendarSummary}" with check-in details and door code.`
        }
        details={
          pendingAction?.type === 'create_single'
            ? [
                `${pendingAction.reservation.propertyName} — ${pendingAction.reservation.guestName} (#${pendingAction.reservation.id})`,
                `${pendingAction.reservation.checkIn} (4:00 PM) → ${pendingAction.reservation.checkOut} (10:00 AM) ET`,
                `Location: ${pendingAction.property.location}`,
              ]
            : pendingAction?.type === 'bulk_create'
            ? pendingAction.items.map(
                ({ reservation }) =>
                  `#${reservation.id} · ${reservation.propertyName} (${reservation.checkIn} → ${reservation.checkOut})`
              )
            : pendingAction?.type === 'delete_single'
            ? [
                `Event: OC Stay: ${pendingAction.reservation.propertyName} (#${pendingAction.reservation.id})`,
                `Dates: ${pendingAction.reservation.checkIn} → ${pendingAction.reservation.checkOut}`,
              ]
            : []
        }
        confirmLabel={
          pendingAction?.type === 'delete_single'
            ? 'Delete Calendar Event'
            : pendingAction?.type === 'bulk_create'
            ? `Send All (${pendingAction.items.length}) to Calendar`
            : 'Confirm & Send to Calendar'
        }
        isSubmitting={isCalendarWorking}
        onConfirm={handleExecutePendingAction}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
};
