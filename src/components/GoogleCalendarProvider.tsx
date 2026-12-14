import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  initAuth,
  googleSignIn,
  logoutGoogle,
  listWritableCalendars,
  listUpcomingCalendarEvents,
  createBookingCalendarEvent,
  deleteBookingCalendarEvent,
  GoogleCalendarListItem,
  GoogleCalendarEventItem,
} from '../services/googleCalendarService';
import { BookingReservation, Property } from '../types';
import { GoogleSignInButton } from './GoogleSignInButton';

interface GoogleCalendarContextValue {
  user: User | null;
  isConnected: boolean;
  needsAuth: boolean;
  isLoggingIn: boolean;
  authError: string | null;
  calendars: GoogleCalendarListItem[];
  selectedCalendarId: string;
  selectedCalendarSummary: string;
  setSelectedCalendarId: (id: string) => void;
  upcomingEvents: GoogleCalendarEventItem[];
  isLoadingEvents: boolean;
  signIn: () => Promise<boolean>;
  signOut: () => Promise<void>;
  refreshCalendarData: (calendarIdOverride?: string) => Promise<void>;
  sendBookingToCalendar: (
    reservation: BookingReservation,
    property: Property,
    calendarIdOverride?: string
  ) => Promise<{ eventId: string; htmlLink: string; calendarId: string }>;
  removeBookingFromCalendar: (eventId: string, calendarId?: string) => Promise<void>;
}

const GoogleCalendarContext = createContext<GoogleCalendarContextValue | null>(null);

export function useGoogleCalendar(): GoogleCalendarContextValue {
  const ctx = useContext(GoogleCalendarContext);
  if (!ctx) {
    throw new Error('useGoogleCalendar must be used inside GoogleCalendarProvider');
  }
  return ctx;
}

export const GoogleCalendarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [calendars, setCalendars] = useState<GoogleCalendarListItem[]>([]);
  const [selectedCalendarId, setSelectedCalendarId] = useState<string>('primary');
  const [upcomingEvents, setUpcomingEvents] = useState<GoogleCalendarEventItem[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState<boolean>(false);

  const isConnected = !needsAuth && Boolean(user);

  const handleAuthError = useCallback((err: unknown): never => {
    const message = err instanceof Error ? err.message : 'Google Calendar request failed.';
    if (message === 'GOOGLE_AUTH_REQUIRED' || message === 'GOOGLE_AUTH_EXPIRED') {
      setNeedsAuth(true);
      setAuthError('Your Google Calendar session expired. Please sign in with Google again.');
    }
    throw err;
  }, []);

  const refreshCalendarData = useCallback(
    async (calendarIdOverride?: string) => {
      const targetCalendarId = calendarIdOverride || selectedCalendarId || 'primary';
      setIsLoadingEvents(true);
      try {
        const [calList, events] = await Promise.all([
          listWritableCalendars(),
          listUpcomingCalendarEvents(targetCalendarId, 12),
        ]);
        setCalendars(calList);
        setUpcomingEvents(events);
        setAuthError(null);
      } catch (err) {
        try {
          handleAuthError(err);
        } catch (e) {
          const msg = e instanceof Error ? e.message : 'Could not load Google Calendar events.';
          if (msg !== 'GOOGLE_AUTH_REQUIRED' && msg !== 'GOOGLE_AUTH_EXPIRED') {
            setAuthError(msg);
          }
        }
      } finally {
        setIsLoadingEvents(false);
      }
    },
    [selectedCalendarId, handleAuthError]
  );

  useEffect(() => {
    const unsubscribe = initAuth(
      (authenticatedUser) => {
        setUser(authenticatedUser);
        setNeedsAuth(false);
      },
      () => {
        setUser(null);
        setNeedsAuth(true);
        setCalendars([]);
        setUpcomingEvents([]);
      }
    );
    return unsubscribe;
  }, []);

  // Reload upcoming events whenever the selected calendar changes while connected
  useEffect(() => {
    if (!isConnected) return;
    listUpcomingCalendarEvents(selectedCalendarId, 12)
      .then((events) => setUpcomingEvents(events))
      .catch((err) => {
        const msg = err instanceof Error ? err.message : '';
        if (msg === 'GOOGLE_AUTH_REQUIRED' || msg === 'GOOGLE_AUTH_EXPIRED') {
          setNeedsAuth(true);
        }
      });
  }, [isConnected, selectedCalendarId]);

  const signIn = useCallback(async (): Promise<boolean> => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setNeedsAuth(false);
      await refreshCalendarData('primary');
      return true;
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Google sign-in was canceled or failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
      return false;
    } finally {
      setIsLoggingIn(false);
    }
  }, [refreshCalendarData]);

  const signOut = useCallback(async (): Promise<void> => {
    await logoutGoogle();
    setUser(null);
    setNeedsAuth(true);
    setCalendars([]);
    setUpcomingEvents([]);
    setSelectedCalendarId('primary');
    setAuthError(null);
  }, []);

  const sendBookingToCalendar = useCallback(
    async (
      reservation: BookingReservation,
      property: Property,
      calendarIdOverride?: string
    ) => {
      const targetCalendarId = calendarIdOverride || selectedCalendarId || 'primary';
      try {
        const created = await createBookingCalendarEvent(
          reservation,
          property,
          targetCalendarId
        );
        // Refresh calendar event feed in background
        listUpcomingCalendarEvents(targetCalendarId, 12)
          .then((events) => setUpcomingEvents(events))
          .catch(() => {});
        return created;
      } catch (err) {
        return handleAuthError(err);
      }
    },
    [selectedCalendarId, handleAuthError]
  );

  const removeBookingFromCalendar = useCallback(
    async (eventId: string, calendarId?: string) => {
      const targetCalendarId = calendarId || selectedCalendarId || 'primary';
      try {
        await deleteBookingCalendarEvent(eventId, targetCalendarId);
        listUpcomingCalendarEvents(targetCalendarId, 12)
          .then((events) => setUpcomingEvents(events))
          .catch(() => {});
      } catch (err) {
        return handleAuthError(err);
      }
    },
    [selectedCalendarId, handleAuthError]
  );

  const selectedCalendarSummary =
    calendars.find((c) => c.id === selectedCalendarId)?.summary ||
    (selectedCalendarId === 'primary' ? 'Primary Google Calendar' : selectedCalendarId);

  return (
    <GoogleCalendarContext.Provider
      value={{
        user,
        isConnected,
        needsAuth,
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
      }}
    >
      {children}
    </GoogleCalendarContext.Provider>
  );
};

export const GoogleCalendarConnectBanner: React.FC = () => {
  const {
    user,
    isConnected,
    isLoggingIn,
    authError,
    calendars,
    selectedCalendarId,
    setSelectedCalendarId,
    signIn,
    signOut,
  } = useGoogleCalendar();

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5"
          >
            <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
            <line x1="16" x2="16" y1="2" y2="6" />
            <line x1="8" x2="8" y1="2" y2="6" />
            <line x1="3" x2="21" y1="10" y2="10" />
          </svg>
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold text-slate-900">
              Google Calendar Sync for Scheduled Bookings
            </span>
            {isConnected && (
              <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                Connected · {user?.email}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {isConnected
              ? 'All confirmed direct bookings will be ready to send directly to your selected Google Calendar with check-in times and door codes.'
              : 'Connect your Google Calendar before booking so every scheduled reservation is sent directly to your calendar.'}
          </p>
          {authError && (
            <p className="text-xs text-rose-600 font-medium mt-1">{authError}</p>
          )}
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
                aria-label="Select destination Google Calendar"
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {calendars.map((cal) => (
                  <option key={cal.id} value={cal.id}>
                    {cal.primary ? `${cal.summary} (Primary)` : cal.summary}
                  </option>
                ))}
              </select>
            )}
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
  );
};
