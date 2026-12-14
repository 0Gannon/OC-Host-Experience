import React, { useState, useMemo, useEffect } from 'react';
import { INITIAL_VENUES } from './data/venuesData';
import { HOST_PROPERTIES, INITIAL_REVIEWS, INITIAL_RESERVATIONS } from './data/propertiesData';
import { LOCAL_EVENTS } from './data/eventsData';
import { PACKAGE_DEALS } from './data/packagesData';
import { 
  Venue, Property, Review, WorkOrderTicket, BookingReservation, 
  LocalEvent, PackageDeal 
} from './types';
import { Navbar } from './components/Navbar';
import { VenueCard } from './components/VenueCard';
import { InteractiveMap } from './components/InteractiveMap';
import { DirectionsModal } from './components/DirectionsModal';
import { DirectBookingModal } from './components/DirectBookingModal';
import { ReviewModal } from './components/ReviewModal';
import { WorkOrderModal } from './components/WorkOrderModal';
import { PrintGuideModal } from './components/PrintGuideModal';
import { CheckInView } from './components/CheckInView';
import { AiConciergeDrawer } from './components/AiConciergeDrawer';
import { MyReservationsView } from './components/MyReservationsView';
import { EventsView } from './components/EventsView';
import { PersonalizedRecommendationsModal } from './components/PersonalizedRecommendationsModal';
import { GoogleMapsProvider } from './components/GoogleMapsProvider';
import { GoogleCalendarProvider, GoogleCalendarConnectBanner } from './components/GoogleCalendarProvider';
import { 
  Utensils, Music, MapPin, Search, Printer, Calendar, Key, Wrench, 
  Sparkles, Star, Phone, MessageSquare, ChevronRight, SlidersHorizontal, 
  Map as MapIcon, List as ListIcon, ShieldCheck, HeartHandshake, Check, 
  Gift, Compass, Tag
} from 'lucide-react';

const RESERVATIONS_STORAGE_KEY = 'ocmd_guest_reservations';

function loadSavedReservations(): BookingReservation[] {
  try {
    const raw = localStorage.getItem(RESERVATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  // Directory Data States (Persists guest bookings across visits)
  const [reservations, setReservations] = useState<BookingReservation[]>(() => loadSavedReservations());
  const hasBooked = reservations.length > 0;

  // Navigation & Active Tabs: Default to Direct Booking home page unless guest has already booked
  const [activeTab, setActiveTab] = useState<'guide' | 'booking' | 'reservations' | 'events' | 'stay' | 'workorder' | 'concierge'>(
    () => (loadSavedReservations().length > 0 ? 'reservations' : 'booking')
  );
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  const [venues, setVenues] = useState<Venue[]>(INITIAL_VENUES);
  const [properties] = useState<Property[]>(HOST_PROPERTIES);
  const [events] = useState<LocalEvent[]>(LOCAL_EVENTS);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [tickets, setTickets] = useState<WorkOrderTicket[]>([]);

  // Active Selected Contexts
  const [selectedProperty, setSelectedProperty] = useState<Property>(() => {
    const saved = loadSavedReservations();
    if (saved.length > 0) {
      const match = HOST_PROPERTIES.find((p) => p.id === saved[0].propertyId);
      if (match) return match;
    }
    return HOST_PROPERTIES[0];
  });
  const [selectedVenueForDirections, setSelectedVenueForDirections] = useState<Venue | null>(null);
  const [selectedTargetForReview, setSelectedTargetForReview] = useState<{ target: Venue | Property; type: 'venue' | 'property' } | null>(null);
  const [selectedMapVenueId, setSelectedMapVenueId] = useState<string | null>(null);

  // Modals & Booking Prefills
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingInitialPackageId, setBookingInitialPackageId] = useState<string | null>('stay-and-dine');
  const [showWorkOrderModal, setShowWorkOrderModal] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showPersonalizeModal, setShowPersonalizeModal] = useState(false);

  // Existing Reservation Lookup (on Booking Home Page)
  const [homeLookupQuery, setHomeLookupQuery] = useState('');
  const [homeLookupError, setHomeLookupError] = useState<string | null>(null);

  // Sync reservations to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(RESERVATIONS_STORAGE_KEY, JSON.stringify(reservations));
    } catch {
      // Ignore storage quota errors
    }
  }, [reservations]);

  // Top-level Google Maps Platform quota warning state
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  // Guide Filtering States
  const [guideSection, setGuideSection] = useState<'all' | 'food' | 'entertainment'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [regionalOnly, setRegionalOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVenueIdsForPrint, setSelectedVenueIdsForPrint] = useState<string[]>(venues.map(v => v.id));

  // Host Direct Contact Details
  const HOST_PHONE = '410-555-0144';

  // Filter Categories
  const foodCategoryOptions = [
    { id: 'All', label: 'All Categories' },
    { id: 'best_overall', label: 'Best Overall Dining' },
    { id: 'date_night', label: 'Date Night & Romance' },
    { id: 'pick_crabs', label: 'Pick MD Blue Crabs' },
    { id: 'carryout_crabs', label: 'Carry-Out Steamed Crabs' },
    { id: 'sunsets', label: 'Best Sunset Views' },
    { id: 'happy_hour', label: 'Best Happy Hours' },
    { id: 'late_night', label: 'Late Night Eats & Drinks' },
    { id: 'steakhouse', label: 'Steak Houses' },
    { id: 'breakfast', label: 'Breakfast & Brunch' },
    { id: 'kid_friendly', label: 'Kid-Friendly Dining' },
    { id: 'sweets', label: 'Sweets & Treats' },
    { id: 'bars', label: 'Best Bars & Waterfront Hangouts' },
  ];

  const entertainmentCategoryOptions = [
    { id: 'All', label: 'All Categories' },
    { id: 'live_music', label: 'Live Music Venues' },
    { id: 'kids_family', label: 'Kids & Family Fun' },
    { id: 'mini_golf', label: 'Mini-Golf (OC Classic)' },
    { id: 'rainy_day', label: 'Rainy Day Activities' },
    { id: 'dog_friendly', label: 'Dog-Friendly Spots' },
    { id: 'free_fun', label: 'Free Family Entertainment' },
  ];

  const activeCategoryList = guideSection === 'entertainment' ? entertainmentCategoryOptions : foodCategoryOptions;

  // Filtered Venues
  const filteredVenues = useMemo(() => {
    return venues.filter((venue) => {
      // Type filter
      if (guideSection !== 'all' && venue.type !== guideSection) return false;
      
      // Category filter
      if (selectedCategory !== 'All' && venue.category !== selectedCategory) {
        // Also check subcategories
        if (!venue.subcategories.some(sub => sub.toLowerCase().includes(selectedCategory.replace('_', ' ').toLowerCase()))) {
          return false;
        }
      }

      // Regional toggle (West OC, Berlin, Fenwick)
      if (regionalOnly && !venue.isRegional) return false;

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = venue.name.toLowerCase().includes(query);
        const matchesTip = venue.insiderTip.toLowerCase().includes(query);
        const matchesItems = venue.signatureItems?.some(item => item.toLowerCase().includes(query));
        const matchesZone = venue.zone.toLowerCase().includes(query);
        if (!matchesName && !matchesTip && !matchesItems && !matchesZone) return false;
      }

      return true;
    });
  }, [venues, guideSection, selectedCategory, regionalOnly, searchQuery]);

  // Handle Review Submission (Dynamically updates rating and grows guide)
  const handleReviewSubmitted = (newReview: Review) => {
    setReviews((prev) => [newReview, ...prev]);

    // Recalculate venue rating if venue review
    if (newReview.targetType === 'venue') {
      setVenues((prevVenues) =>
        prevVenues.map((v) => {
          if (v.id === newReview.targetId) {
            const newCount = v.reviewCount + 1;
            const newRating = Number(((v.rating * v.reviewCount + newReview.rating) / newCount).toFixed(2));
            return {
              ...v,
              reviewCount: newCount,
              rating: newRating,
            };
          }
          return v;
        })
      );
    }
  };

  // Toggle selection for PDF print
  const handleTogglePrintSelection = (id: string) => {
    setSelectedVenueIdsForPrint((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Look up an existing reservation by confirmation # or email
  const handleLookupReservation = (query: string): boolean => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return false;

    const matchingExisting = INITIAL_RESERVATIONS.filter(
      (r) =>
        r.id.toLowerCase() === normalized ||
        r.guestEmail.toLowerCase() === normalized ||
        r.guestName.toLowerCase().includes(normalized)
    );

    if (matchingExisting.length === 0) return false;

    // Load all reservations belonging to that guest email (current + past)
    const guestEmail = matchingExisting[0].guestEmail.toLowerCase();
    const guestBookings = INITIAL_RESERVATIONS.filter(
      (r) => r.guestEmail.toLowerCase() === guestEmail
    );

    setReservations((prev) => {
      const existingIds = new Set(prev.map((r) => r.id));
      const merged = [...guestBookings.filter((r) => !existingIds.has(r.id)), ...prev];
      return merged;
    });

    const activeProp = properties.find((p) => p.id === guestBookings[0].propertyId);
    if (activeProp) setSelectedProperty(activeProp);
    setActiveTab('reservations');
    return true;
  };

  const handleHomeLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!homeLookupQuery.trim()) return;
    const found = handleLookupReservation(homeLookupQuery);
    if (found) {
      setHomeLookupQuery('');
      setHomeLookupError(null);
    } else {
      setHomeLookupError('Reservation not found. Try confirmation # OC-DIR-89241 or email sarah.jenkins@example.com.');
    }
  };

  const handleClearGuestSession = () => {
    setReservations([]);
    setActiveTab('booking');
  };

  const handleUpdateReservation = (updated: BookingReservation) => {
    setReservations((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  return (
    <GoogleMapsProvider>
    <GoogleCalendarProvider>
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm print:hidden">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* 1. TOP NAVBAR CONTRACT WITH PERSISTENT NO-BOT ACCESS */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenPersonalizeQuiz={() => setShowPersonalizeModal(true)}
        hostPhone={HOST_PHONE}
        hasBooked={hasBooked}
        reservationCount={reservations.length}
      />

      {/* 2. PRINT-ONLY HEADER FOR PDF EXPORTS */}
      <div className="hidden print:block p-8 border-b-2 border-slate-900 bg-white">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Ocean City, MD Curated Guest Guide
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Personal Host Recommendations, Insider Tips, Crab Houses & Hidden Gems
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <div className="font-bold text-slate-900">Host Direct Cell: {HOST_PHONE}</div>
            <div>{selectedProperty.name}</div>
            <div>Keycode: {selectedProperty.doorCode} | Wi-Fi: {selectedProperty.wifiSsid}</div>
          </div>
        </div>
      </div>

      {/* 3. HERO BANNER (When on Guide Tab) */}
      {activeTab === 'guide' && (
        <div className="relative bg-slate-900 text-white overflow-hidden print:hidden border-b border-slate-800">
          <div className="absolute inset-0 z-0 opacity-40">
            <img
              src="/src/assets/images/hero_oc_sunrise_beach_1794182281624.jpg"
              alt="Ocean City Sunrise"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/80 to-transparent"></div>
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 py-10 sm:py-14">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold text-sky-400 uppercase tracking-wider block mb-2">
                Curated by Your Vacation Rental Host
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white text-balance leading-tight">
                The Ultimate Ocean City & Beyond Experience Guide
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                Skip the tourist traps. Here is our personal handbook of authentic Maryland steamed crabs, sunset wine decks, secret small-town bakeries, and free family traditions—all within 15 minutes of your rental.
              </p>

              {/* Action buttons in Hero */}
              <div className="mt-6 flex flex-wrap gap-2.5">
                <button
                  onClick={() => setShowPersonalizeModal(true)}
                  className="px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Personalize My Experience (30-Sec Quiz)</span>
                </button>
                <button
                  onClick={() => setActiveTab('events')}
                  className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-900 rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4 text-sky-700" />
                  <span>View Festivals & Events</span>
                </button>
                <button
                  onClick={() => setShowBookingModal(true)}
                  className="px-4 py-2.5 bg-slate-800/90 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition flex items-center gap-2"
                >
                  <Gift className="w-4 h-4 text-emerald-400" />
                  <span>Stay & Dine Packages</span>
                </button>
                <button
                  onClick={() => setShowPrintModal(true)}
                  className="px-3 py-2.5 bg-slate-800/70 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-xl text-xs font-medium transition flex items-center gap-1.5"
                  title="Print Guide to PDF"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print to PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. MAIN WORKSPACE CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 pt-6">

        {/* ======================================================== */}
        {/* TAB 1: CURATED LOCAL GUIDE (FOOD & ENTERTAINMENT) */}
        {/* ======================================================== */}
        {activeTab === 'guide' && (
          <div className="space-y-6">
            {/* Guide Controls & Filters */}
            <div className="space-y-4 bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-2xs print:hidden">
              {/* Row 1: Search, Section Toggle, and View Switcher */}
              <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
                {/* Search Bar */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search crabs, live music, happy hours, ice cream, playgrounds..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-xs border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Guide Section Selector (All vs Dining vs Entertainment) */}
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0 text-xs font-semibold">
                  <button
                    onClick={() => {
                      setGuideSection('all');
                      setSelectedCategory('All');
                    }}
                    className={`px-3 py-1.5 rounded-lg transition ${
                      guideSection === 'all'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    All ({venues.length})
                  </button>
                  <button
                    onClick={() => {
                      setGuideSection('food');
                      setSelectedCategory('All');
                    }}
                    className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                      guideSection === 'food'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Utensils className="w-3.5 h-3.5 text-amber-600" />
                    <span>Food & Crabs</span>
                  </button>
                  <button
                    onClick={() => {
                      setGuideSection('entertainment');
                      setSelectedCategory('All');
                    }}
                    className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                      guideSection === 'entertainment'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Entertainment</span>
                  </button>
                </div>

                {/* View Switcher (List vs Map) and Print Trigger */}
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs font-semibold">
                    <button
                      onClick={() => setViewMode('list')}
                      className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                        viewMode === 'list'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <ListIcon className="w-3.5 h-3.5" />
                      <span>List</span>
                    </button>
                    <button
                      onClick={() => setViewMode('map')}
                      className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                        viewMode === 'map'
                          ? 'bg-white text-slate-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <MapIcon className="w-3.5 h-3.5" />
                      <span>Map View</span>
                    </button>
                  </div>

                  <button
                    onClick={() => setShowPrintModal(true)}
                    className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl transition"
                    title="Export printable PDF guide"
                  >
                    <Printer className="w-4 h-4 text-slate-600" />
                  </button>
                </div>
              </div>

              {/* Row 2: Regional 15-Minute Excursion Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={regionalOnly}
                    onChange={(e) => setRegionalOnly(e.target.checked)}
                    className="w-4 h-4 rounded text-sky-600 focus:ring-0"
                  />
                  <span>Show Spots Just Outside OC (West OC, Berlin, Fenwick Island within 15 mins)</span>
                </label>

                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <button
                    onClick={() => setShowPersonalizeModal(true)}
                    className="text-sky-700 font-semibold hover:underline flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Personalize Recommendations</span>
                  </button>
                  <span>·</span>
                  <span>Showing <strong className="text-slate-900">{filteredVenues.length}</strong> recommendations</span>
                </div>
              </div>

              {/* Row 3: Horizontal Category Filters Carousel */}
              <div className="flex gap-2 overflow-x-auto pb-1 text-xs scrollbar-none">
                {activeCategoryList.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl font-medium transition shrink-0 ${
                      selectedCategory === cat.id
                        ? 'bg-sky-600 text-white font-semibold shadow-2xs'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* VIEW MODE A: INTERACTIVE MAP */}
            {viewMode === 'map' && (
              <div className="space-y-4">
                <InteractiveMap
                  venues={filteredVenues}
                  properties={properties}
                  activeProperty={selectedProperty}
                  selectedVenueId={selectedMapVenueId}
                  onSelectVenue={(venue) => setSelectedMapVenueId(venue.id)}
                  onRequestDirections={(venue) => setSelectedVenueForDirections(venue)}
                />

                <div className="text-xs text-slate-500 text-center">
                  Click any pin on the map to view insider tips, inspect current specials, or get turn-by-turn directions.
                </div>
              </div>
            )}

            {/* VIEW MODE B: RICH VENUE CARDS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredVenues.map((venue) => (
                <VenueCard
                  key={venue.id}
                  venue={venue}
                  isSelectedForPrint={selectedVenueIdsForPrint.includes(venue.id)}
                  onTogglePrintSelection={handleTogglePrintSelection}
                  onOpenDirections={(v) => setSelectedVenueForDirections(v)}
                  onOpenReview={(v) => setSelectedTargetForReview({ target: v, type: 'venue' })}
                  onSelectOnMap={(v) => {
                    setSelectedMapVenueId(v.id);
                    setViewMode('map');
                  }}
                />
              ))}
            </div>

            {filteredVenues.length === 0 && (
              <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8">
                <Utensils className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">No Establishments Found</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Try clearing your search query or toggling off the regional filter to see all recommendations.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setRegionalOnly(false);
                    setGuideSection('all');
                  }}
                  className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold"
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: LOCAL EVENTS & FESTIVALS IN OCEAN CITY, MD */}
        {/* ======================================================== */}
        {activeTab === 'events' && (
          <EventsView
            events={events}
            onAskConciergeAboutEvent={(eventName) => {
              setActiveTab('concierge');
            }}
          />
        )}

        {/* ======================================================== */}
        {/* TAB 3: DIRECT BOOKING ENGINE & PACKAGE DEALS (DEFAULT HOME) */}
        {/* ======================================================== */}
        {activeTab === 'booking' && (
          <div className="space-y-6">
            {/* Flagship Home Hero Banner */}
            <div className="relative bg-slate-900 text-white rounded-3xl overflow-hidden shadow-sm border border-slate-800">
              <div className="absolute inset-0 z-0 opacity-40">
                <img
                  src="/src/assets/images/hero_oc_sunrise_beach_1794182281624.jpg"
                  alt="Ocean City Maryland beachfront at sunrise"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/85 to-slate-900/40" />
              </div>

              <div className="relative z-10 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7">
                  <span className="text-xs font-semibold text-emerald-400 tracking-wide inline-flex items-center gap-1.5 mb-2">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Book Direct with Your Host · Zero Platform Service Fees</span>
                  </span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-balance leading-tight">
                    Book Your Ocean City Stay Direct
                  </h1>
                  <p className="mt-3 text-sm text-slate-300 leading-relaxed max-w-xl">
                    Skip third-party booking commissions and save $150 to $350+ per stay. Enjoy flexible date pricing, curated Ocean City experience packages, keyless smart check-in, and 24/7 direct host access.
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2.5">
                    <button
                      onClick={() => {
                        setBookingInitialPackageId('stay-and-dine');
                        setShowBookingModal(true);
                      }}
                      className="px-5 py-2.5 bg-white text-slate-900 font-bold text-xs rounded-xl shadow-xs hover:bg-slate-100 transition"
                    >
                      Check Availability & Book Direct
                    </button>
                    <button
                      onClick={() => setActiveTab('guide')}
                      className="px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded-xl transition flex items-center gap-1.5"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>Preview Local Guide</span>
                    </button>
                    {hasBooked && (
                      <button
                        onClick={() => setActiveTab('reservations')}
                        className="px-4 py-2.5 bg-slate-800/90 text-slate-200 border border-slate-700 font-semibold text-xs rounded-xl hover:bg-slate-800 transition"
                      >
                        My Reservations ({reservations.length})
                      </button>
                    )}
                  </div>
                </div>

                {/* Returning Guest Lookup Card */}
                <div className="lg:col-span-5 bg-slate-950/75 backdrop-blur-md border border-slate-700/80 rounded-2xl p-5">
                  <div className="text-xs font-bold text-white mb-1">
                    Already Booked Your Stay?
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed mb-3">
                    Enter your confirmation number or email to jump straight to My Reservations, your digital door key, and stay hub.
                  </p>

                  <form onSubmit={handleHomeLookupSubmit} className="space-y-2.5">
                    <input
                      type="text"
                      value={homeLookupQuery}
                      onChange={(e) => {
                        setHomeLookupQuery(e.target.value);
                        if (homeLookupError) setHomeLookupError(null);
                      }}
                      placeholder="Confirmation # (e.g. OC-DIR-89241) or email"
                      className="w-full px-3.5 py-2 text-xs bg-slate-900 border border-slate-700 text-white placeholder:text-slate-400 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition"
                    >
                      Access My Reservations
                    </button>
                  </form>

                  {homeLookupError && (
                    <p className="text-[11px] text-rose-300 mt-2">{homeLookupError}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Google Calendar Sync Strip on Direct Booking Home */}
            <GoogleCalendarConnectBanner />

            {/* Showcase Available Packages */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-2xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <span className="text-xs font-semibold text-sky-700 tracking-wide">
                    Curated Add-Ons & Enhancements
                  </span>
                  <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                    Available Experience Packages
                  </h2>
                </div>
                <span className="text-xs text-slate-500">
                  Select during direct reservation checkout
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {PACKAGE_DEALS.slice(0, 3).map((pkg) => (
                  <div
                    key={pkg.id}
                    className="p-5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2 text-xs">
                        <span className="font-semibold text-sky-700">
                          {pkg.badge}
                        </span>
                        <span className="font-mono tabular-nums font-bold text-sm text-slate-900">+${pkg.price}</span>
                      </div>
                      <h3 className="font-bold text-sm text-slate-900">{pkg.name}</h3>
                      <p className="text-xs text-slate-600 mt-1">{pkg.tagline}</p>
                      
                      <div className="mt-3 pt-3 border-t border-slate-200/60 space-y-1 text-[11px] text-slate-600">
                        {pkg.inclusions.slice(0, 3).map((inc, i) => (
                          <div key={i} className="flex items-start gap-1.5">
                            <Check className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{inc}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setBookingInitialPackageId(pkg.id);
                        setShowBookingModal(true);
                      }}
                      className="mt-4 w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition"
                    >
                      Book with this Package
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Property Cards Showcase */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {properties.map((prop) => (
                <div
                  key={prop.id}
                  className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/9] bg-slate-100 overflow-hidden">
                      <img
                        src={prop.image}
                        alt={prop.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-semibold px-2.5 py-1 rounded-md">
                        {prop.zone}
                      </div>
                      <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-xs text-slate-900 text-xs font-bold px-3 py-1 rounded-md shadow-xs">
                        From ${prop.pricePerNight} <span className="font-normal text-slate-500">/ night</span>
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h3 className="text-lg font-bold text-slate-900">{prop.name}</h3>
                        <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>{prop.rating}</span>
                          <span className="text-slate-400 font-normal">({prop.reviewCount})</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 mb-3">{prop.tagline}</p>

                      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mb-3">
                        <span>{prop.bedrooms} Bedrooms</span>
                        <span aria-hidden="true">·</span>
                        <span>{prop.bathrooms} Bathrooms</span>
                        <span aria-hidden="true">·</span>
                        <span>Sleeps {prop.sleeps} Guests</span>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 mb-4 text-xs space-y-1">
                        <div className="font-semibold text-slate-800">Included Amenities:</div>
                        <div className="text-slate-600 text-[11px] leading-relaxed">
                          {prop.amenities.slice(0, 5).join(' · ')}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-0 flex gap-2">
                    <button
                      onClick={() => {
                        setSelectedProperty(prop);
                        setShowBookingModal(true);
                      }}
                      className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition shadow-xs"
                    >
                      Instant Quote & Direct Book
                    </button>
                    <button
                      onClick={() => {
                        setSelectedProperty(prop);
                        setActiveTab('stay');
                      }}
                      className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
                    >
                      View Stay Info
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: MY RESERVATIONS (CURRENT & PAST BOOKINGS) */}
        {/* ======================================================== */}
        {activeTab === 'reservations' && (
          <MyReservationsView
            reservations={reservations}
            properties={properties}
            onOpenCheckInForProperty={(prop) => {
              setSelectedProperty(prop);
              setActiveTab('stay');
            }}
            onOpenWorkOrder={() => setShowWorkOrderModal(true)}
            onNewBookingClick={() => {
              setBookingInitialPackageId('stay-and-dine');
              setShowBookingModal(true);
            }}
            onOpenGuide={() => setActiveTab('guide')}
            onLookupReservation={handleLookupReservation}
            onClearGuestSession={handleClearGuestSession}
            onReservationUpdated={handleUpdateReservation}
            hostPhone={HOST_PHONE}
          />
        )}

        {/* ======================================================== */}
        {/* TAB 5: MY STAY & SEAMLESS KEYLESS CHECK-IN */}
        {/* ======================================================== */}
        {activeTab === 'stay' && (
          <CheckInView
            property={selectedProperty}
            properties={properties}
            onSelectProperty={setSelectedProperty}
            onOpenWorkOrder={() => setShowWorkOrderModal(true)}
            hostPhone={HOST_PHONE}
          />
        )}

        {/* ======================================================== */}
        {/* TAB 6: WORK ORDERS & CONCIERGE REQUESTS */}
        {/* ======================================================== */}
        {activeTab === 'workorder' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-2xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <span className="text-xs font-semibold text-sky-700 uppercase tracking-wide">
                    Fast On-Island Operations Dispatch
                  </span>
                  <h2 className="text-xl font-bold text-slate-900 mt-0.5">
                    Maintenance & Guest Requests
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Air conditioning, lockouts, plumbing, extra linens, or beach equipment assistance.
                  </p>
                </div>

                <button
                  onClick={() => setShowWorkOrderModal(true)}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition shadow-xs flex items-center justify-center gap-2 shrink-0"
                >
                  <Wrench className="w-4 h-4 text-sky-400" />
                  <span>Submit New Request</span>
                </button>
              </div>

              {/* Host Human Access Banner */}
              <div className="my-5 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-emerald-950">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Need Immediate Human Assistance? </span>
                    You never have to navigate a phone tree or AI bot if you don't want to. Call or text the host directly:
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`tel:${HOST_PHONE}`}
                    className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg font-bold text-xs transition"
                  >
                    Call Host: {HOST_PHONE}
                  </a>
                  <a
                    href={`sms:${HOST_PHONE}?body=Hi Host, I need urgent maintenance help at my property:`}
                    className="px-3 py-1.5 bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 rounded-lg font-semibold text-xs transition"
                  >
                    Text Host
                  </a>
                </div>
              </div>

              {/* Ticket Dispatch History */}
              <div>
                <h3 className="font-bold text-sm text-slate-900 mb-3">
                  Recent Work Orders & Requests ({tickets.length})
                </h3>

                {tickets.length > 0 ? (
                  <div className="space-y-3">
                    {tickets.map((t) => (
                      <div
                        key={t.id}
                        className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono font-bold text-slate-900">{t.id}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-sky-700">{t.categoryLabel}</span>
                            {t.priority === 'urgent' && (
                              <span className="bg-rose-100 text-rose-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                                Urgent
                              </span>
                            )}
                          </div>
                          <p className="text-slate-700">{t.description}</p>
                          <div className="text-[11px] text-slate-400 mt-1">
                            Submitted by {t.guestName} · {t.createdAt} · {t.propertyName}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-2.5 py-1 bg-sky-100 text-sky-800 rounded-md font-semibold text-[11px]">
                            Dispatched to Crew
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center border border-dashed border-slate-200 rounded-2xl text-xs text-slate-500">
                    No active work orders right now. Click "Submit New Request" if you need anything!
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 7: INTERACTIVE AI HOST CONCIERGE */}
        {/* ======================================================== */}
        {activeTab === 'concierge' && (
          <div className="max-w-3xl mx-auto">
            <AiConciergeDrawer
              property={selectedProperty}
              hostPhone={HOST_PHONE}
              onOpenWorkOrder={() => setShowWorkOrderModal(true)}
              onOpenPersonalizedQuiz={() => setShowPersonalizeModal(true)}
              onOpenEventsView={() => setActiveTab('events')}
              onOpenDirectionsForVenueName={(name) => {
                const found = venues.find(v => v.name.toLowerCase().includes(name.toLowerCase()));
                if (found) setSelectedVenueForDirections(found);
              }}
            />
          </div>
        )}

        {/* ======================================================== */}
        {/* HONEST & VERIFIED GUEST REVIEWS SECTION */}
        {/* ======================================================== */}
        {activeTab === 'guide' && (
          <section className="mt-12 pt-10 border-t border-slate-200 print:hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-semibold text-sky-700 uppercase tracking-wide">
                  Community-Powered Guide
                </span>
                <h2 className="text-2xl font-bold text-slate-900 mt-0.5">
                  Honest Guest Reviews & Real Tips
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  We ask all guests for unfiltered feedback to make sure the best places rise to the top.
                </p>
              </div>

              <button
                onClick={() => setSelectedTargetForReview({ target: selectedProperty, type: 'property' })}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition shadow-xs shrink-0"
              >
                Leave Honest Stay Review
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 bg-white border border-slate-200 rounded-3xl shadow-2xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold text-sky-700 truncate max-w-[140px]">
                        {rev.targetName}
                      </span>
                      <div className="flex items-center text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-current" />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed italic mb-2">
                      "{rev.comment}"
                    </p>

                    {rev.insiderTip && (
                      <div className="p-2 bg-amber-50/80 rounded-lg border border-amber-200/60 text-[11px] text-amber-900">
                        <strong>Guest Tip: </strong>{rev.insiderTip}
                      </div>
                    )}
                  </div>

                  <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                    <span className="font-medium text-slate-600">{rev.author}</span>
                    <span>{rev.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* 5. MODALS */}
      {/* Directions Prompt Modal */}
      <DirectionsModal
        venue={selectedVenueForDirections}
        originProperty={selectedProperty}
        onClose={() => setSelectedVenueForDirections(null)}
      />

      {/* Direct Booking Modal with Flexible Dates & Experience Packages */}
      {showBookingModal && (
        <DirectBookingModal
          properties={properties}
          selectedProperty={selectedProperty}
          initialPackageId={bookingInitialPackageId}
          onClose={() => setShowBookingModal(false)}
          onBookingConfirmed={(res) => {
            setReservations((prev) => [res, ...prev]);
            const bookedProp = properties.find((p) => p.id === res.propertyId);
            if (bookedProp) setSelectedProperty(bookedProp);
            setActiveTab('reservations');
          }}
          onReservationUpdated={handleUpdateReservation}
        />
      )}

      {/* Work Order Modal */}
      {showWorkOrderModal && (
        <WorkOrderModal
          properties={properties}
          selectedProperty={selectedProperty}
          hostPhone={HOST_PHONE}
          onClose={() => setShowWorkOrderModal(false)}
          onSubmitTicket={(ticket) => {
            setTickets((prev) => [ticket, ...prev]);
          }}
        />
      )}

      {/* Review Modal */}
      {selectedTargetForReview && (
        <ReviewModal
          target={selectedTargetForReview.target}
          targetType={selectedTargetForReview.type}
          onClose={() => setSelectedTargetForReview(null)}
          onSubmitReview={handleReviewSubmitted}
        />
      )}

      {/* Print PDF Modal */}
      {showPrintModal && (
        <PrintGuideModal
          venues={venues}
          properties={properties}
          selectedProperty={selectedProperty}
          selectedVenueIds={selectedVenueIdsForPrint}
          hostPhone={HOST_PHONE}
          onClose={() => setShowPrintModal(false)}
          onSelectAllVenues={() => setSelectedVenueIdsForPrint(venues.map((v) => v.id))}
          onClearVenueSelections={() => setSelectedVenueIdsForPrint([])}
        />
      )}

      {/* Personalized Experience Quiz & Recommendations Modal */}
      {showPersonalizeModal && (
        <PersonalizedRecommendationsModal
          venues={venues}
          events={events}
          property={selectedProperty}
          onClose={() => setShowPersonalizeModal(false)}
          onOpenDirections={(v) => setSelectedVenueForDirections(v)}
        />
      )}
    </div>
    </GoogleCalendarProvider>
    </GoogleMapsProvider>
  );
}
