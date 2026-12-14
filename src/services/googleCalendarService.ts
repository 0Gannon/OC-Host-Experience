import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { BookingReservation, Property } from '../types';

export const SCOPES = [
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/calendar.acls',
  'https://www.googleapis.com/auth/calendar.acls.readonly',
  'https://www.googleapis.com/auth/calendar.app.created',
  'https://www.googleapis.com/auth/calendar.calendarlist',
  'https://www.googleapis.com/auth/calendar.calendarlist.readonly',
  'https://www.googleapis.com/auth/calendar.calendars',
  'https://www.googleapis.com/auth/calendar.calendars.readonly',
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/calendar.events.freebusy',
  'https://www.googleapis.com/auth/calendar.events.owned',
  'https://www.googleapis.com/auth/calendar.events.owned.readonly',
  'https://www.googleapis.com/auth/calendar.events.public.readonly',
  'https://www.googleapis.com/auth/calendar.events.readonly',
  'https://www.googleapis.com/auth/calendar.freebusy',
  'https://www.googleapis.com/auth/calendar.readonly',
  'https://www.googleapis.com/auth/calendar.settings.readonly',
];

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
SCOPES.forEach((scope) => provider.addScope(scope));
provider.setCustomParameters({ prompt: 'consent' });

let isSigningIn = false;
// Strictly in-memory access token cache (never stored in localStorage or sessionStorage)
let cachedAccessToken: string | null = null;

export interface GoogleCalendarListItem {
  id: string;
  summary: string;
  primary?: boolean;
  accessRole: string;
  backgroundColor?: string;
}

export interface GoogleCalendarEventItem {
  id: string;
  summary?: string;
  location?: string;
  description?: string;
  htmlLink?: string;
  start?: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
  end?: {
    dateTime?: string;
    date?: string;
    timeZone?: string;
  };
}

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string }> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Google Calendar access token was not returned. Please grant Calendar permission and try again.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const getCurrentGoogleUser = (): User | null => {
  return auth.currentUser;
};

export const logoutGoogle = async (): Promise<void> => {
  cachedAccessToken = null;
  await auth.signOut();
};

async function calendarFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('GOOGLE_AUTH_REQUIRED');
  }

  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (res.status === 401) {
    cachedAccessToken = null;
    throw new Error('GOOGLE_AUTH_EXPIRED');
  }

  if (res.status === 204) {
    return {} as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.error?.message || `Google Calendar request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export async function listWritableCalendars(): Promise<GoogleCalendarListItem[]> {
  const data = await calendarFetch<{ items?: GoogleCalendarListItem[] }>(
    'https://www.googleapis.com/calendar/v3/users/me/calendarList?minAccessRole=writer'
  );
  return data.items || [];
}

export async function listUpcomingCalendarEvents(
  calendarId = 'primary',
  maxResults = 12
): Promise<GoogleCalendarEventItem[]> {
  const timeMin = new Date().toISOString();
  const params = new URLSearchParams({
    timeMin,
    singleEvents: 'true',
    orderBy: 'startTime',
    maxResults: String(maxResults),
  });

  const data = await calendarFetch<{ items?: GoogleCalendarEventItem[] }>(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?${params.toString()}`
  );
  return data.items || [];
}

export function buildCalendarEventPayload(
  reservation: BookingReservation,
  property: Property
) {
  const checkInDateTime = `${reservation.checkIn}T16:00:00`;
  const checkOutDateTime = `${reservation.checkOut}T10:00:00`;

  const descriptionLines = [
    `Ocean City Direct Host Booking — Confirmation #${reservation.id}`,
    '',
    `Property: ${property.name}`,
    `Address: ${property.location}`,
    `Guest: ${reservation.guestName}`,
    `Email: ${reservation.guestEmail}`,
    `Phone: ${reservation.guestPhone}`,
    `Party Size: ${reservation.guestsCount} guest(s) · ${reservation.nights} night(s)`,
    `Check-In: ${reservation.checkIn} at ${property.checkInTime || '4:00 PM'}`,
    `Check-Out: ${reservation.checkOut} at ${property.checkOutTime || '10:00 AM'}`,
    `Smart Lock Door Code: ${reservation.doorCodeGenerated}`,
    `Wi-Fi Network: ${property.wifiSsid} / Password: ${property.wifiPassword}`,
    `Total Direct Price: $${reservation.totalPrice} (Saved $${reservation.savingsVsAirbnb} vs OTA)`,
  ];

  if (reservation.selectedPackage) {
    descriptionLines.push(
      `Experience Package: ${reservation.selectedPackage.name} (+$${reservation.selectedPackage.price})`
    );
  }

  if (reservation.specialRequests) {
    descriptionLines.push(`Special Requests: ${reservation.specialRequests}`);
  }

  const attendees =
    reservation.guestEmail && reservation.guestEmail.includes('@')
      ? [{ email: reservation.guestEmail, displayName: reservation.guestName }]
      : undefined;

  return {
    summary: `OC Stay: ${property.name} — ${reservation.guestName} (#${reservation.id})`,
    location: property.location,
    description: descriptionLines.join('\n'),
    start: {
      dateTime: checkInDateTime,
      timeZone: 'America/New_York',
    },
    end: {
      dateTime: checkOutDateTime,
      timeZone: 'America/New_York',
    },
    attendees,
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'email', minutes: 24 * 60 },
        { method: 'popup', minutes: 120 },
      ],
    },
  };
}

export async function createBookingCalendarEvent(
  reservation: BookingReservation,
  property: Property,
  calendarId = 'primary'
): Promise<{ eventId: string; htmlLink: string; calendarId: string }> {
  const payload = buildCalendarEventPayload(reservation, property);
  const created = await calendarFetch<GoogleCalendarEventItem>(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );

  return {
    eventId: created.id,
    htmlLink: created.htmlLink || 'https://calendar.google.com',
    calendarId,
  };
}

export async function deleteBookingCalendarEvent(
  eventId: string,
  calendarId = 'primary'
): Promise<void> {
  await calendarFetch<Record<string, never>>(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`,
    {
      method: 'DELETE',
    }
  );
}
