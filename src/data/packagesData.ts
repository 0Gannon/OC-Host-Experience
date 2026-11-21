import { PackageDeal } from '../types';

export const PACKAGE_DEALS: PackageDeal[] = [
  {
    id: 'stay-and-dine',
    name: 'Stay & Dine Culinary Package',
    tagline: 'VIP Dining Credit, Cellar Wine Selection & Priority Seating',
    description: 'Elevate your vacation with a curated culinary experience. Includes dining credit to top-rated local dining, a chilled bottle of French sparkling wine in your rental refrigerator upon arrival, and guaranteed early check-in.',
    price: 165,
    badge: 'Guest Favorite',
    popular: true,
    category: 'dining',
    savingsEstimate: 85,
    inclusions: [
      '$100 Dining Credit voucher valid at Liquid Assets, The Hobbit, or One Coastal',
      'Chilled French Sparkling Blanc de Blancs waiting in your rental wine fridge',
      'Guaranteed 1:30 PM Early Check-in priority (regular 4:00 PM)',
      'Complimentary artisanal charcuterie cheese board from local Ocean City purveyors',
      'VIP Host table reservation assistance for peak sunset hours'
    ]
  },
  {
    id: 'romantic-getaway',
    name: 'Romantic Sunset & Coast Getaway',
    tagline: 'Sunset Bayside Cruise, Champagne, Truffles & Late Check-out',
    description: 'Designed exclusively for couples seeking romance on the Eastern Shore. Experience the legendary Isle of Wight Bay sunset from the water, followed by gourmet treats and a stress-free lazy morning.',
    price: 195,
    badge: 'Couples Choice',
    popular: true,
    category: 'romance',
    savingsEstimate: 110,
    inclusions: [
      'Two tickets for a 90-minute Isle of Wight Bay Sunset Catamaran Cruise',
      'Bottle of Veuve Clicquot champagne or premium California Pinot Noir',
      'Hand-dipped dark chocolate sea-salt truffles from local chocolatier',
      'Fresh coastal flower arrangement on dining table at arrival',
      'Guaranteed 1:00 PM Late Check-out on departure day (regular 10:00 AM)'
    ]
  },
  {
    id: 'crab-feast-experience',
    name: 'Authentic Maryland Crab Feast Experience',
    tagline: 'Bushel of Heavy Jumbos, Wooden Mallets, Old Bay Aprons & Cold Natty Boh',
    description: 'The definitive Chesapeake tradition delivered straight to your vacation rental deck or balcony. Crack claws with authentic wooden mallets while watching waves without waiting in restaurant lines.',
    price: 175,
    badge: 'Iconic Maryland',
    popular: false,
    category: 'seafood',
    savingsEstimate: 65,
    inclusions: [
      '1 Dozen Heavy Steamed Jumbo Maryland Male Blue Crabs freshly cooked with Old Bay',
      '1 Pound Jumbo Spiced Steamed Peel-and-Eat Gulf Shrimp with cocktail sauce',
      '4 Ears of Sweet Local Silver Queen Corn on the Cob',
      'Host crab feast kit: 4 engraved wooden crab mallets, crab knives, paper roll & aprons',
      '6-Pack of ice-cold Maryland National Bohemian ("Natty Boh") in cooler with ice'
    ]
  },
  {
    id: 'family-beach-adventure',
    name: 'Family Boardwalk & Amusement Adventure',
    tagline: 'Jolly Roger All-Day Passes, Unlimited Mini-Golf & Boardwalk Treats',
    description: 'The ultimate vacation bundle for families with children. Save big on Ocean City’s premier amusements, water park, and iconic sweet boardwalk traditions.',
    price: 220,
    badge: 'Best Family Value',
    popular: false,
    category: 'family',
    savingsEstimate: 140,
    inclusions: [
      '4 All-Day Combo Passes to Jolly Roger Amusement Park & SpeedWorld Go-Karts',
      '4 Unlimited Rounds of Mini-Golf at Old Pro (Indoor Undersea & Dinosaur courses)',
      'Large Family Bucket of Thrasher’s French Fries + vinegar shaker gift',
      '$30 Gift Card to Dumser’s Dairyland for hand-dipped waffle cones',
      'Beach equipment upgrade: 2 premium boogie boards + sand castle mega kit'
    ]
  },
  {
    id: 'assateague-nature-safari',
    name: 'Assateague Wild Pony Eco Safari',
    tagline: 'Guided Dune Excursion, Park Pass, Kayak Rental & Beach Fire Kit',
    description: 'Immerse yourself in the wild nature of Delmarva. Explore Assateague Island National Seashore, spot the grazing wild horses, kayak pristine salt marshes, and enjoy a permitted sunset beach bonfire.',
    price: 180,
    badge: 'Adventure Pick',
    popular: false,
    category: 'adventure',
    savingsEstimate: 75,
    inclusions: [
      'Assateague Island National Seashore 7-Day Park Vehicle Pass',
      'Half-day tandem kayak or 2 stand-up paddleboard rentals at Sinepuxent Bay',
      'Official National Park wildlife spotting field guide & binoculars loaner set',
      'Legal beach campfire kit: seasoned oak firewood, fire starter, skewers & s’mores kit',
      'Assateague island state park vehicle permit coordination'
    ]
  }
];
