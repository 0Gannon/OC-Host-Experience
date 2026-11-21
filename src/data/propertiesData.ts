import { Property } from '../types';

export const HOST_PROPERTIES: Property[] = [
  {
    id: 'sunrise-villa-804',
    name: 'Oceanfront Sunrise Villa #804',
    tagline: 'Direct Oceanfront Views & Private Sunrise Balcony on 112th St',
    location: '11200 Coastal Hwy, Ocean City, MD 21842',
    zone: 'North Ocean City (112th St)',
    bedrooms: 3,
    bathrooms: 2,
    sleeps: 8,
    pricePerNight: 285,
    rating: 4.96,
    reviewCount: 48,
    image: '/src/assets/images/coastal_condo_balcony_1794182282169.jpg',
    doorCode: '8249#',
    wifiSsid: 'SunriseVilla_Guest',
    wifiPassword: 'Seagull2026!',
    parkingInfo: 'Assigned Covered Space #42 on Level 2. Hang the yellow mirror tag located on the kitchen island.',
    trashInstructions: 'Trash chutes are located directly next to the elevator bank on the 8th floor. Please bag all items.',
    poolAccess: 'Olympic-size heated indoor pool & oceanfront outdoor sundeck. Key fob on entryway hook.',
    checkInTime: '4:00 PM',
    checkOutTime: '10:00 AM',
    amenities: [
      'Direct Oceanfront Balcony',
      'High-Speed Wi-Fi (300 Mbps)',
      'Smart Lock Keyless Entry',
      'Full Chef Kitchen & Dishwasher',
      'In-Unit Washer & Dryer',
      '4 Smart 4K TVs with Streaming',
      'Beach Chairs, Umbrella & Cart included',
      'Indoor & Outdoor Heated Pools'
    ],
    highlights: [
      'Zero booking fees when booking direct with the host',
      'Unobstructed sunrise views directly over the Atlantic',
      'Quiet family-friendly North OC beach section away from crowds'
    ]
  },
  {
    id: 'boardwalk-penthouse-502',
    name: 'Boardwalk Oceanfront Penthouse #502',
    tagline: 'Steps to Ocean City Boardwalk, Beaches & Endless Entertainment',
    location: '1401 Atlantic Ave, Ocean City, MD 21842',
    zone: 'Downtown Boardwalk (14th St)',
    bedrooms: 4,
    bathrooms: 3,
    sleeps: 10,
    pricePerNight: 395,
    rating: 4.93,
    reviewCount: 62,
    image: '/src/assets/images/hero_oc_sunrise_beach_1794182281624.jpg',
    doorCode: '1402#',
    wifiSsid: 'BoardwalkPenthouse',
    wifiPassword: 'OceanBreeze99!',
    parkingInfo: 'Two tandem reserved garage stalls (#18 & #19). Overhead clearance is 6ft 10in.',
    trashInstructions: 'Dumpster room located behind the lower parking garage bay on 14th street.',
    poolAccess: 'Rooftop plunge pool and ocean-view sun lounge.',
    checkInTime: '4:00 PM',
    checkOutTime: '10:00 AM',
    amenities: [
      'Expansive Boardwalk Overlook Balcony',
      '2 Dedicated Covered Garage Spaces',
      'Smart Keyless Keypad Entry',
      'Dual Master Suites with En-Suite Baths',
      'Commercial Ice Maker for Beach Coolers',
      'Sonos Multi-Room Sound System',
      'Complimentary Beach Cruisers (4 Bikes)'
    ],
    highlights: [
      'Walk right onto the famous boardwalk in 30 seconds',
      'Ideal for multi-family vacations and summer memories',
      'Double private garage parking—a rare downtown luxury'
    ]
  },
  {
    id: 'bayside-mariner-condo',
    name: 'Bayside Mariner & Private Boat Slip #12',
    tagline: 'Spectacular Sunset Waterway Views & Private 30ft Boat Dock',
    location: '202 45th St, Ocean City, MD 21842',
    zone: 'Midtown Bayside (45th St)',
    bedrooms: 2,
    bathrooms: 2,
    sleeps: 6,
    pricePerNight: 215,
    rating: 4.89,
    reviewCount: 35,
    image: '/src/assets/images/fagers_island_sunset_1794182281924.jpg',
    doorCode: '4500#',
    wifiSsid: 'MarinerBay',
    wifiPassword: 'SunsetCrab1!',
    parkingInfo: 'Space #12 directly in front of the unit + trailer parking permit available upon request.',
    trashInstructions: 'Dumpster enclosure located at the north corner of the parking lot.',
    poolAccess: 'Community bayside pool overlooking the canal.',
    checkInTime: '4:00 PM',
    checkOutTime: '10:00 AM',
    amenities: [
      'Private 30-foot Deepwater Boat Slip with Water/Electric',
      'Fish Cleaning Station & Crab Trap on Dock',
      'Bayside Sun Deck with Sunset Views',
      'Gas Grill on Private Patio',
      'Kayak & Paddleboard Storage',
      'Fast Wi-Fi & Work Desk'
    ],
    highlights: [
      'Bring your own boat or rent one locally right to your back door',
      '3-minute walk to 45th St beach and famous nightlife',
      'Sunset views directly across the Isle of Wight Bay'
    ]
  },
  {
    id: 'fenwick-dune-retreat',
    name: 'Fenwick Island Dune Sanctuary',
    tagline: 'Quiet Coastal Luxury 1 Block to the Beach on MD/DE Line',
    location: '104 Coastal Hwy, Fenwick Island, DE 19944',
    zone: 'Fenwick Island, DE (10m North of OC)',
    bedrooms: 3,
    bathrooms: 2.5,
    sleeps: 8,
    pricePerNight: 295,
    rating: 4.97,
    reviewCount: 41,
    image: '/src/assets/images/assateague_wild_ponies_1794182282589.jpg',
    doorCode: '7711#',
    wifiSsid: 'FenwickDune',
    wifiPassword: 'SaltyAir2026!',
    parkingInfo: 'Private driveway fits up to 3 cars. No parking pass needed.',
    trashInstructions: 'Green trash bin and blue recycling bin at roadside; collected Tuesday mornings.',
    poolAccess: 'Fenwick community tennis/pickleball courts pass included.',
    checkInTime: '4:00 PM',
    checkOutTime: '10:00 AM',
    amenities: [
      '1 Block Walk to Fenwick Lifeguarded Beach',
      'Private Outdoor Enclosed Cedar Shower',
      'Screened-in Back Dining Porch',
      'Outdoor Fire Pit & Weber Charcoal Grill',
      'Pickleball Paddles & Beach Gear',
      'Dog-Friendly (under 40 lbs with approval)'
    ],
    highlights: [
      'Pristine, uncrowded Delaware state beaches',
      'Walking distance to One Coastal and Harpoon Hanna’s',
      'Tax-free dining and shopping in Delaware'
    ]
  }
];

export const INITIAL_REVIEWS = [
  {
    id: 'rev-1',
    targetId: 'sunrise-villa-804',
    targetName: 'Oceanfront Sunrise Villa #804',
    targetType: 'property' as const,
    author: 'Sarah M. (Richmond, VA)',
    rating: 5,
    date: 'October 2026',
    comment: 'The sunrise from this 8th-floor balcony is genuinely breathtaking. The keyless code worked seamlessly at 4 PM, and having the beach cart and chairs saved us hundreds. Will book direct every single year!',
    insiderTip: 'Drink your morning coffee out on the balcony around 6:15 AM to watch the dolphins swim north.',
    verifiedGuest: true
  },
  {
    id: 'rev-2',
    targetId: 'liquid-assets',
    targetName: 'Liquid Assets',
    targetType: 'venue' as const,
    author: 'David & Lisa T.',
    rating: 5,
    date: 'September 2026',
    comment: 'Host tip was 100% on point! We bought a $45 Napa cabernet off the shelf, paid the $15 corkage, and had an unbelievable crab dip and wagyu steak dinner. Best meal in Ocean City.',
    insiderTip: 'Get there by 5:30 PM if you want to avoid a 45-minute wait on weekends.',
    verifiedGuest: true
  },
  {
    id: 'rev-3',
    targetId: 'crab-bag',
    targetName: 'The Crab Bag',
    targetType: 'venue' as const,
    author: 'Mark K. (Philadelphia, PA)',
    rating: 5,
    date: 'August 2026',
    comment: 'The colossals were packed with sweet meat. Our server taught our teenage sons how to crack open the claws without smashing the meat. Truly authentic Maryland experience.',
    insiderTip: 'Ask for extra seasoning on the side so you can dip your melted butter in it.',
    verifiedGuest: true
  },
  {
    id: 'rev-4',
    targetId: 'fagers-island',
    targetName: "Fager's Island",
    targetType: 'venue' as const,
    author: 'Amanda R.',
    rating: 5,
    date: 'July 2026',
    comment: 'Hearing the 1812 Overture blast while the sun vanished into the bay was emotional and unforgettable. Prime rib was exceptional.',
    insiderTip: 'Sunset in mid-summer is around 8:20 PM; book table for 7:30 PM.',
    verifiedGuest: true
  }
];

export const INITIAL_RESERVATIONS = [
  {
    id: 'OC-DIR-89241',
    propertyId: 'sunrise-villa-804',
    propertyName: 'Oceanfront Sunrise Villa #804',
    guestName: 'Sarah Jenkins',
    guestEmail: 'sarah.jenkins@example.com',
    guestPhone: '(410) 555-0182',
    checkIn: '2026-07-16',
    checkOut: '2026-07-20',
    nights: 4,
    guestsCount: 4,
    subtotal: 1140,
    cleaningFee: 160,
    tax: 136,
    packagePrice: 165,
    selectedPackage: {
      id: 'stay-and-dine',
      name: 'Stay & Dine Culinary Package',
      tagline: 'VIP Dining Credit, Cellar Wine Selection & Priority Seating',
      description: 'Includes $100 dining voucher, chilled champagne, and early check-in.',
      price: 165,
      badge: 'Guest Favorite',
      category: 'dining' as const,
      savingsEstimate: 85,
      inclusions: [
        '$100 Dining Credit voucher for Liquid Assets or The Hobbit',
        'Chilled French Sparkling Blanc de Blancs in wine fridge',
        'Guaranteed 1:30 PM Early Check-in priority'
      ]
    },
    totalPrice: 1601,
    savingsVsAirbnb: 247,
    doorCodeGenerated: '8249#',
    status: 'confirmed' as const,
    bookingType: 'current' as const,
    paymentStatus: 'paid_in_full' as const,
    createdAt: '2026-06-10T14:22:00Z',
    specialRequests: 'Celebrating 10th wedding anniversary!'
  },
  {
    id: 'OC-DIR-41029',
    propertyId: 'boardwalk-penthouse-502',
    propertyName: 'Boardwalk Oceanfront Penthouse #502',
    guestName: 'Sarah Jenkins',
    guestEmail: 'sarah.jenkins@example.com',
    guestPhone: '(410) 555-0182',
    checkIn: '2025-09-18',
    checkOut: '2025-09-22',
    nights: 4,
    guestsCount: 6,
    subtotal: 1580,
    cleaningFee: 160,
    tax: 182,
    packagePrice: 175,
    selectedPackage: {
      id: 'crab-feast-experience',
      name: 'Authentic Maryland Crab Feast Experience',
      tagline: 'Bushel of Heavy Jumbos, Wooden Mallets & Cold Natty Boh',
      description: 'Delivered straight to balcony with mallets and cold beer.',
      price: 175,
      badge: 'Iconic Maryland',
      category: 'seafood' as const,
      savingsEstimate: 65,
      inclusions: [
        '1 Dozen Heavy Steamed Jumbos with Old Bay',
        'Steamed spiced gulf shrimp & local sweet corn',
        'Crab feast tool kit with mallets and aprons'
      ]
    },
    totalPrice: 2097,
    savingsVsAirbnb: 320,
    doorCodeGenerated: '1402#',
    status: 'confirmed' as const,
    bookingType: 'past' as const,
    paymentStatus: 'paid_in_full' as const,
    createdAt: '2025-08-12T09:15:00Z',
    specialRequests: 'Need late checkout if available'
  }
];

