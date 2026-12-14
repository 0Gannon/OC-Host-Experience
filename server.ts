import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

app.use(express.json());

// Initialize Gemini SDK if API key is present
const geminiApiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

if (geminiApiKey) {
  aiClient = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// In-memory stores for runtime tickets and reviews (synced from client)
const inMemoryTickets: Array<{
  id: string;
  property: string;
  guestName: string;
  category: string;
  description: string;
  priority: string;
  status: string;
  createdAt: string;
}> = [];

// Public Google Maps browser key endpoint (supports runtime Cloud Run env injection)
app.get('/api/maps/config', (_req: Request, res: Response) => {
  res.json({
    apiKey: process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '',
  });
});

// Gemini Concierge Chat Endpoint
app.post('/api/concierge/chat', async (req: Request, res: Response) => {
  const { message, history, propertyContext } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  // System prompt acting as experienced, warm Ocean City, MD local host
  const systemInstruction = `
You are the personal, attentive, and local vacation rental host in Ocean City, Maryland.
Your goal is to provide warm, direct, insider-level advice to guests staying at your properties.

Properties you manage:
1. "Oceanfront Sunrise Villa #804" (112th St & Coastal Hwy, Ocean City MD, Keycode: 8249#, Wi-Fi: SunriseVilla_Guest / Seagull2026!, Parking space #42)
2. "Boardwalk Sunset Penthouse #502" (14th St & Boardwalk, Ocean City MD, Keycode: 1402#, Wi-Fi: BoardwalkPenthouse / OceanBreeze99!, Parking garage pass #18)
3. "Bayside Mariner Marina Condo" (45th St Bayside, Keycode: 4500#, Wi-Fi: MarinerBay / SunsetCrab1!, Slip #12)
4. "Fenwick Island Dune Retreat" (104 Coastal Hwy, Fenwick Island DE, Keycode: 7711#, Wi-Fi: FenwickDune / SaltyAir2026!)

Major Ocean City Events & Festivals Schedule:
- Oceans Calling Festival (Late September): 30+ top headline bands across 3 beach stages directly on the sand by the inlet boardwalk.
- White Marlin Open (First full week of August): World's largest billfish tournament; free weigh-in spectating at Harbor Island Marina & Sunset Marina.
- Sunfest (Mid-October): 4 days of arts, 250+ artisans, seafood feasts, and free live concerts at the inlet.
- OC Air Show (Mid-June): U.S. Navy Blue Angels or Air Force Thunderbirds roaring over the Atlantic surf; visible along the entire beach.
- Springfest (Early May): Season opener with crafts, food tents, and live music at the inlet.
- Winterfest of Lights (Late November - Jan 1): Northside Park transformed into 58 acres of holiday light trails with animated displays.
- Country Calling Festival (Early October): Headline country music festival on the beach.
- Endless Summer Cruisin' (October) & Cruisin' OC (May): 3,000+ classic muscle cars and hot rods along Coastal Hwy.
- Sundaes in the Park (Sundays in summer, 7-9 PM at Northside Park): Free family concerts, DIY ice cream sundaes, and fireworks over the bay.
- Historic Berlin Fiddlers Convention (Late September): Bluegrass street competitions in America's Coolest Small Town.

Personalized Recommendations & Guest Interests:
Proactively inquire or tailor answers to the guest's specific vibe:
- History & Heritage: Ocean City Life-Saving Station Museum at the Inlet, 1895 Atlantic Hotel in Berlin, and historic walking tours.
- Nightlife & Party: Seacrets ("Jamaica USA") floating bay tables, Fager's Island deck party, Harborside fresh-squeezed Orange Crushes.
- Relaxation & Wellness: Sunrise on the balcony, pristine uncrowded beaches in North OC or Fenwick, and organic farm-to-table dining at One Coastal.
- Adventure & Water Sports: Surfing Assateague dunes, parasailing over the bay, and speed karts at SpeedWorld.
- Foodie & Seafood Lovers: Heavy jumbo blue crabs at The Crab Bag, wine cellar bottles at Liquid Assets, fresh dockside catch at Martin Fish Co.
- Family with Kids: Ropewalk sandy playground tables, Old Pro indoor undersea mini-golf, Jolly Roger waterpark, and Dumser's waffle cones.

Tone: Warm, hospitable, local, concise, and helpful. Always remind the guest that if they have an urgent issue or prefer to speak directly with you, they can tap "Call Host Directly" or "Text Host" at any time.
`;

  if (aiClient && geminiApiKey && geminiApiKey !== 'MY_GEMINI_API_KEY') {
    try {
      const generatePromise = aiClient.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: [
          {
            role: 'user',
            parts: [{ text: `Guest message: "${message}". Context: Property is ${propertyContext || 'Oceanfront Sunrise Villa'}. Previous chat context: ${JSON.stringify(history?.slice(-4) || [])}` }],
          },
        ],
        config: {
          systemInstruction,
        },
      });

      // 6-second timeout race with local host fallback
      const timeoutPromise = new Promise<{ text?: string }>((_, reject) =>
        setTimeout(() => reject(new Error('Timeout')), 6000)
      );

      const response: any = await Promise.race([generatePromise, timeoutPromise]);
      return res.json({ reply: response.text });
    } catch (err: any) {
      console.warn('Gemini API call timed out or failed, using local host knowledge:', err?.message || err);
      return res.json({
        reply: getLocalHostFallback(message),
      });
    }
  } else {
    // Instant local host knowledge response
    return res.json({
      reply: getLocalHostFallback(message),
    });
  }
});

function getLocalHostFallback(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('event') || lower.includes('festival') || lower.includes('schedule') || lower.includes('what is happening') || lower.includes('happening')) {
    return "Ocean City has legendary festivals year-round! Major highlights include Oceans Calling Festival (late Sept on the beach), White Marlin Open (first week of August at Harbor Island), Sunfest (mid-October at the Inlet), and the OC Air Show (mid-June with the Blue Angels). You can also view our complete interactive 'Events & Festivals' calendar right in the guide!";
  }
  if (lower.includes('interest') || lower.includes('recommend') || lower.includes('vibe') || lower.includes('romantic') || lower.includes('family') || lower.includes('party') || lower.includes('nightlife')) {
    return "I love tailoring advice to your exact vibe! Whether you're craving authentic seafood (The Crab Bag), romantic sunset wine decks (Fager's Island), kid-friendly fun (Ropewalk sand playground & Old Pro mini-golf), or wild nature (Assateague wild ponies), check out our interactive 'Personalize My Experience' quiz in the header to get a custom day-by-day plan!";
  }
  if (lower.includes('crab') || lower.includes('crabs')) {
    return "For picking Maryland crabs at paper-lined tables with wooden mallets, head straight to The Crab Bag on 130th St! If you're picking up a bushel to feast on the balcony, call Higgins on 31st or 128th a couple of hours in advance.";
  }
  if (lower.includes('wifi') || lower.includes('wi-fi') || lower.includes('internet') || lower.includes('password')) {
    return "Your high-speed Wi-Fi network is 'SunriseVilla_Guest' with password 'Seagull2026!'. You can also copy it directly with one tap under the 'My Stay & Key' tab.";
  }
  if (lower.includes('door') || lower.includes('code') || lower.includes('lock') || lower.includes('check-in') || lower.includes('checkin')) {
    return "Your smart key code is 8249#. Enter the 4 digits and press the checkmark/lock icon. Check-in is at 4:00 PM and check-out is at 10:00 AM.";
  }
  if (lower.includes('breakfast') || lower.includes('brunch') || lower.includes('coffee')) {
    return "You have to try Barn 34 on 34th St! Their Captain Crunch French toast and Eastern Shore lump crab scramble are unbeatable. For vintage small-town charm, take a 12-minute drive to Rayne's Reef soda fountain on Main St in Berlin.";
  }
  if (lower.includes('sunset') || lower.includes('date')) {
    return "Book a bayside table at Fager's Island (60th St) 45 minutes before sunset. Every single evening, the entire deck silences as Tchaikovsky's 1812 Overture plays timed down to the second the sun sinks into the bay!";
  }
  if (lower.includes('dog') || lower.includes('pet')) {
    return "Ocean City beach and boardwalk only allow dogs from October 1 to April 30. During summer, take your pup to the 94th St Bayside Dog Playground or head 15 minutes south to Assateague Island National Seashore (dogs on 6-foot leashes are allowed year-round on the MD side).";
  }
  if (lower.includes('package') || lower.includes('deal') || lower.includes('special')) {
    return "We offer curated host packages when you book direct! Check out our 'Stay & Dine' package ($100 dining credit + chilled wine), 'Romantic Getaway' (sunset bay cruise + truffles + late checkout), and 'Authentic Crab Feast' (bushel of jumbos & mallets delivered). You can add any package during direct booking.";
  }
  if (lower.includes('parking')) {
    return "Your assigned parking spot is #42 on Level 2. Please display the yellow hang-tag located on the kitchen counter on your rearview mirror.";
  }
  return "Welcome to Ocean City! I'm your host assistant. Feel free to ask me for any restaurant recommendations, festival dates, secret beaches, or property questions. Remember, you can tap 'Call Host Directly' at any time to reach my cell phone!";
}

// Work order dispatch endpoint
app.post('/api/tickets', (req: Request, res: Response) => {
  const { property, guestName, category, description, priority } = req.body;
  const ticket = {
    id: `TICK-${Math.floor(1000 + Math.random() * 9000)}`,
    property: property || 'Oceanfront Sunrise Villa #804',
    guestName: guestName || 'Guest',
    category: category || 'General',
    description: description || '',
    priority: priority || 'normal',
    status: 'dispatched',
    createdAt: new Date().toISOString(),
  };
  inMemoryTickets.unshift(ticket);
  res.json({ success: true, ticket });
});

// Vite Middleware setup for full-stack SPA
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OCMD Host Experience Platform running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
