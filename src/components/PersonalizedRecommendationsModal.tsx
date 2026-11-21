import React, { useState } from 'react';
import { Venue, LocalEvent, GuestInterest, GuestInterestProfile, Property } from '../types';
import { 
  Sparkles, Heart, Compass, Music, Flame, Utensils, Users, 
  Check, Calendar, MapPin, X, ArrowRight, Printer, Star, Clock 
} from 'lucide-react';

interface PersonalizedRecommendationsModalProps {
  venues: Venue[];
  events: LocalEvent[];
  property: Property;
  onClose: () => void;
  onOpenDirections: (venue: Venue) => void;
}

export const PersonalizedRecommendationsModal: React.FC<PersonalizedRecommendationsModalProps> = ({
  venues,
  events,
  property,
  onClose,
  onOpenDirections,
}) => {
  const [step, setStep] = useState<'quiz' | 'results'>('quiz');
  const [selectedInterests, setSelectedInterests] = useState<GuestInterest[]>(['foodie', 'relaxation']);
  const [groupType, setGroupType] = useState<GuestInterestProfile['groupType']>('couple');
  const [preferredPace, setPreferredPace] = useState<GuestInterestProfile['preferredPace']>('balanced');

  const interestOptions: Array<{
    id: GuestInterest;
    label: string;
    description: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'foodie',
      label: 'Foodie & Seafood Lovers',
      description: 'Heavy jumbo blue crabs, wine cellar lounges & fresh day-boat dock catches',
      icon: <Utensils className="w-4 h-4 text-amber-600" />,
    },
    {
      id: 'relaxation',
      label: 'Relaxation & Coastal Chill',
      description: 'Uncrowded dunes, sunrise coffee on the balcony & farm-to-table dinners',
      icon: <Heart className="w-4 h-4 text-rose-500" />,
    },
    {
      id: 'nightlife',
      label: 'Nightlife & Deck Parties',
      description: 'Floating bay raft bars, 1812 Overture deck parties & fresh Orange Crushes',
      icon: <Music className="w-4 h-4 text-purple-600" />,
    },
    {
      id: 'adventure',
      label: 'Adventure & Water Sports',
      description: 'Assateague wild pony dunes, kayak marsh trails & high-speed go-karts',
      icon: <Compass className="w-4 h-4 text-emerald-600" />,
    },
    {
      id: 'family',
      label: 'Family & Kids Fun',
      description: 'Sandy playground dining, indoor mini-golf, boardwalk treats & fireworks',
      icon: <Users className="w-4 h-4 text-sky-600" />,
    },
    {
      id: 'history',
      label: 'History & Small-Town Charm',
      description: 'Victorian Berlin brick sidewalks, antique shops & 1891 shipwreck museum',
      icon: <Flame className="w-4 h-4 text-amber-700" />,
    },
  ];

  const toggleInterest = (id: GuestInterest) => {
    setSelectedInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Generate Personalized Curated Matches
  const matchedVenues = venues.filter((v) => {
    if (selectedInterests.includes('foodie') && (v.category === 'pick_crabs' || v.category === 'best_overall' || v.category === 'carryout_crabs')) return true;
    if (selectedInterests.includes('relaxation') && (v.category === 'sunsets' || v.category === 'date_night')) return true;
    if (selectedInterests.includes('nightlife') && (v.category === 'bars' || v.category === 'happy_hour' || v.category === 'late_night' || v.category === 'live_music')) return true;
    if (selectedInterests.includes('family') && (v.category === 'kid_friendly' || v.category === 'kids_family' || v.category === 'mini_golf' || v.category === 'sweets')) return true;
    if (selectedInterests.includes('adventure') && (v.category === 'dog_friendly' || v.category === 'kids_family')) return true;
    if (selectedInterests.includes('history') && (v.category === 'rainy_day' || v.zoneType === 'berlin')) return true;
    return false;
  }).slice(0, 4);

  // Generate Matching Events
  const matchedEvents = events.filter((ev) => {
    if (selectedInterests.includes('nightlife') && ev.category === 'music') return true;
    if (selectedInterests.includes('family') && ev.category === 'family') return true;
    if (selectedInterests.includes('foodie') && (ev.category === 'food' || ev.category === 'festival')) return true;
    if (selectedInterests.includes('adventure') && ev.category === 'sports') return true;
    return ev.featured;
  }).slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl relative border border-slate-200 max-h-[94vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {step === 'quiz' ? (
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-700 uppercase tracking-wide">
                <Sparkles className="w-4 h-4" />
                <span>AI Host Personalization Engine</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                Customize Your Ocean City Experience
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Tell us your preferred vacation vibe and who you're traveling with. We'll cross-reference our insider guide and active local festival schedule to generate a tailored plan.
              </p>
            </div>

            {/* Interest Selection Grid */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wide block">
                1. What are your core vacation interests? (Select all that apply)
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {interestOptions.map((opt) => {
                  const isChecked = selectedInterests.includes(opt.id);

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleInterest(opt.id)}
                      className={`p-3 rounded-2xl border text-left transition flex items-start gap-3 ${
                        isChecked
                          ? 'border-sky-600 bg-sky-50/50 ring-2 ring-sky-500/20'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="p-2 rounded-xl bg-slate-50 shrink-0 mt-0.5">
                        {opt.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-slate-900">{opt.label}</span>
                          {isChecked && <Check className="w-3.5 h-3.5 text-sky-600 font-bold" />}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                          {opt.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Group Type & Travel Style */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1 border-t border-slate-100">
              <div>
                <label className="font-bold text-slate-800 uppercase tracking-wide block mb-1.5">
                  2. Who is in your travel party?
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['couple', 'family', 'friends', 'solo'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setGroupType(type)}
                      className={`py-2 px-3 rounded-xl border font-medium capitalize text-center transition ${
                        groupType === type
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {type === 'couple' ? 'Romantic Couple' : type === 'family' ? 'Family with Kids' : type === 'friends' ? 'Group of Friends' : 'Solo Explorer'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-800 uppercase tracking-wide block mb-1.5">
                  3. Preferred Vacation Pace
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['relaxed', 'balanced', 'action_packed'] as const).map((pace) => (
                    <button
                      key={pace}
                      type="button"
                      onClick={() => setPreferredPace(pace)}
                      className={`py-2 px-2 rounded-xl border font-medium text-center transition text-[11px] ${
                        preferredPace === pace
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {pace === 'relaxed' ? 'Leisurely' : pace === 'balanced' ? 'Balanced' : 'High Energy'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => setStep('results')}
              disabled={selectedInterests.length === 0}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white font-bold text-xs rounded-2xl transition shadow-sm flex items-center justify-center gap-2"
            >
              <span>Generate My Tailored Ocean City Experience</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          /* RESULTS STEP */
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 uppercase tracking-wide">
                <Sparkles className="w-4 h-4" />
                <span>Custom Host Itinerary & Recommendations</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mt-1">
                Your Personalized Ocean City Guide
              </h3>
              <p className="text-xs text-slate-500">
                Tailored for a <strong>{groupType === 'couple' ? 'Romantic Couple' : groupType === 'family' ? 'Family with Kids' : groupType === 'friends' ? 'Group of Friends' : 'Solo Traveler'}</strong> seeking{' '}
                {selectedInterests.join(' & ')}.
              </p>
            </div>

            {/* Custom 1-Day Host Plan */}
            <div className="p-4 bg-sky-50/70 border border-sky-100 rounded-2xl space-y-3 text-xs">
              <div className="font-bold text-sky-950 text-sm flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-sky-700" />
                <span>Host's Ideal Custom Day Flow:</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-white rounded-xl border border-sky-100">
                  <span className="font-bold text-sky-800 block text-[11px]">Morning:</span>
                  <p className="text-slate-700 text-[11px] mt-0.5 leading-snug">
                    {selectedInterests.includes('history')
                      ? "Start with vintage diner counter pancakes at Rayne's Reef on Main St in Berlin, then browse local art galleries."
                      : selectedInterests.includes('family')
                      ? "Fluffy Cap'n Crunch French toast at Barn 34 on 34th St, then beach stroll before midday sun."
                      : "Sip balcony coffee watching dolphins, then grab a loaded Eastern Shore scramble at Barn 34."}
                  </p>
                </div>

                <div className="p-3 bg-white rounded-xl border border-sky-100">
                  <span className="font-bold text-sky-800 block text-[11px]">Afternoon:</span>
                  <p className="text-slate-700 text-[11px] mt-0.5 leading-snug">
                    {selectedInterests.includes('adventure')
                      ? "Head 15 minutes south to Assateague Island National Seashore to hike the dunes and see grazing wild ponies."
                      : selectedInterests.includes('family')
                      ? "Play the indoor undersea course at Old Pro Golf (68th St), followed by warm peanut-oil fries at Thrasher's."
                      : "Rent paddleboards along the bay, or browse retail wine shelves at Liquid Assets."}
                  </p>
                </div>

                <div className="p-3 bg-white rounded-xl border border-sky-100">
                  <span className="font-bold text-sky-800 block text-[11px]">Sunset & Dinner:</span>
                  <p className="text-slate-700 text-[11px] mt-0.5 leading-snug">
                    {selectedInterests.includes('foodie')
                      ? "Feast on seasoned heavy jumbos and cold draft beer at The Crab Bag (130th St) or Hooper's Crab House."
                      : "Book outdoor deck seating at Fager's Island (60th St) to hear the 1812 Overture blast as the sun sinks below the bay."}
                  </p>
                </div>

                <div className="p-3 bg-white rounded-xl border border-sky-100">
                  <span className="font-bold text-sky-800 block text-[11px]">Nightcap / Entertainment:</span>
                  <p className="text-slate-700 text-[11px] mt-0.5 leading-snug">
                    {selectedInterests.includes('nightlife')
                      ? "Wade out to floating bay raft tables at Seacrets for an original Painkiller or sip Orange Crushes at Harborside."
                      : "Walk the historic boardwalk under Victorian lamps or watch fireworks at Northside Park."}
                  </p>
                </div>
              </div>
            </div>

            {/* Matched Local Events & Festivals */}
            {matchedEvents.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 uppercase tracking-wide">
                  <Calendar className="w-4 h-4 text-sky-600" />
                  <span>Matching Festivals & Local Events:</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {matchedEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-3 bg-white border border-slate-200 rounded-2xl text-xs space-y-1 hover:shadow-2xs transition"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{ev.title}</span>
                        <span className="text-[10px] font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full">
                          {ev.month}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-snug line-clamp-2">
                        {ev.description}
                      </p>
                      <div className="text-[10px] text-slate-500 pt-1 font-medium">
                        📍 {ev.location} · {ev.admission}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Matched Recommended Spots */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 uppercase tracking-wide">
                <MapPin className="w-4 h-4 text-amber-600" />
                <span>Your Top Hand-Picked Venues:</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {matchedVenues.map((v) => (
                  <div
                    key={v.id}
                    className="p-3.5 bg-white border border-slate-200 rounded-2xl text-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-slate-900">{v.name}</span>
                        <span className="font-bold text-amber-500 flex items-center gap-0.5 text-[11px]">
                          <Star className="w-3 h-3 fill-current" /> {v.rating}
                        </span>
                      </div>
                      <div className="text-[11px] text-sky-700 font-medium mb-1.5">
                        {v.zone} · {v.priceTier}
                      </div>
                      <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                        {v.insiderTip}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        onClose();
                        onOpenDirections(v);
                      }}
                      className="mt-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-sky-700 rounded-lg text-[11px] font-semibold transition text-center"
                    >
                      Get Directions & Info
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setStep('quiz')}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
              >
                Change Preferences
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition"
              >
                Explore Full Guide With These Recommendations
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
