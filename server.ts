import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Curated places in Nepal if Gemini API key is missing or offline
const FALLBACK_PLACES = [
  {
    id: 'himalayan_java_thamel',
    name: 'Himalayan Java Coffee - Thamel',
    category: 'Artisan Coffee & Bakery',
    address: 'Tridevi Marg, Thamel, Kathmandu',
    coordinates: [27.7145, 85.3129] as [number, number],
    rating: 4.6,
    reviewCount: 3840,
    reviewHighlights: [
      'Iconic Nepali specialty coffee with fresh bakery treats',
      'Spacious indoor seating with reliable Wi-Fi and pleasant ambient music',
      'The iced caramel macchiato and apple pie are customer favorites'
    ],
    description: 'Pioneer of specialty coffee in Nepal, offering ethically sourced organic beans and a peaceful retreat from lively Thamel.',
    googleMapsQuery: 'Himalayan Java Coffee Thamel Kathmandu'
  },
  {
    id: 'patandurbarsquare',
    name: 'Patan Durbar Square',
    category: 'UNESCO World Heritage Site',
    address: 'Mangal Bazaar, Lalitpur 44700',
    coordinates: [27.6728, 85.3253] as [number, number],
    rating: 4.8,
    reviewCount: 12500,
    reviewHighlights: [
      'Stunning Newari stone & wood architecture, meticulously restored',
      'Evening vibe at the pagoda steps is unmatched with street tea vendors',
      'Patan Museum courtyard cafe is tranquil and highly recommended'
    ],
    description: 'Ancient royal square renowned for pagoda temples, stone baths, and vibrant cultural heritage in Lalitpur.',
    googleMapsQuery: 'Patan Durbar Square Lalitpur Nepal'
  },
  {
    id: 'boudhanath_stupa',
    name: 'Boudhanath Stupa',
    category: 'Sacred Buddhist Landmark',
    address: 'Boudha, Kathmandu 44600',
    coordinates: [27.7215, 85.3620] as [number, number],
    rating: 4.9,
    reviewCount: 18900,
    reviewHighlights: [
      'Mesmerizing kora walking circuit with butter lamps and chanting',
      'Surrounding rooftop restaurants offer breathtaking panoramic sunset views',
      'Peaceful early mornings and spiritual atmosphere'
    ],
    description: 'One of the largest spherical stupas in the world, the spiritual center of Tibetan Buddhism in Kathmandu.',
    googleMapsQuery: 'Boudhanath Stupa Kathmandu'
  },
  {
    id: 'garden_of_dreams',
    name: 'Garden of Dreams (Kaiser Mahal)',
    category: 'Historic Neoclassical Garden',
    address: 'Tridevi Sadak, Kathmandu 44600',
    coordinates: [27.7142, 85.3155] as [number, number],
    rating: 4.5,
    reviewCount: 5200,
    reviewHighlights: [
      'A hidden oasis of calm right next to bustling Thamel',
      'Lush green lawns, marble fountains, and beautiful pavilions',
      'Kaiser Cafe inside serves great coffee and European lunch dishes'
    ],
    description: 'Restored 1920s neoclassical sunken garden featuring amphitheaters, pergolas, and serene ponds.',
    googleMapsQuery: 'Garden of Dreams Kathmandu'
  },
  {
    id: 'swayambhunath_monkey_temple',
    name: 'Swayambhunath Stupa (Monkey Temple)',
    category: 'Historic Hilltop Stupa',
    address: 'Swayambhu, Kathmandu 44600',
    coordinates: [27.7149, 85.2904] as [number, number],
    rating: 4.7,
    reviewCount: 14200,
    reviewHighlights: [
      'Unobstructed 360-degree panoramic vista across the entire Kathmandu Valley',
      'Ancient shrine with playful monkeys and spinning prayer wheels',
      'Climbing the 365 eastern stone steps is worth every breath'
    ],
    description: 'Ancient religious complex atop a hill overlooking the valley, holy to both Buddhists and Hindus.',
    googleMapsQuery: 'Swayambhunath Stupa Kathmandu'
  }
];

// Endpoint: AI-grounded place search with live Google Search
app.post('/api/places/ai-search', async (req, res) => {
  const { query, userLocation } = req.body || {};
  const trimmedQuery = typeof query === 'string' ? query.trim() : '';

  if (!trimmedQuery) {
    return res.json({
      summary: 'Top recommended spots in Kathmandu Valley',
      places: FALLBACK_PLACES,
      groundingSources: []
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY is not set. Returning curated results matching query.');
    const filtered = FALLBACK_PLACES.filter(p => 
      p.name.toLowerCase().includes(trimmedQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(trimmedQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(trimmedQuery.toLowerCase())
    );
    return res.json({
      summary: `Found ${filtered.length > 0 ? filtered.length : FALLBACK_PLACES.length} popular places for "${trimmedQuery}"`,
      places: filtered.length > 0 ? filtered : FALLBACK_PLACES,
      groundingSources: []
    });
  }

  try {
    const ai = new GoogleGenAI({});
    const latLngContext = userLocation?.lat && userLocation?.lng 
      ? `User location: latitude ${userLocation.lat}, longitude ${userLocation.lng} (Nepal)`
      : 'User location: Kathmandu Valley, Nepal';

    const prompt = `You are an expert AI place & ride concierge for Nepal (Kathmandu, Lalitpur, Bhaktapur, Pokhara, etc.).
User Query: "${trimmedQuery}".
${latLngContext}.

Use Google Search to find 3 to 5 real, open places in Nepal matching this search.
For every place, extract live reviews, customer sentiment, real address, and approximate GPS coordinates.

Return a JSON object in exactly this structure (no surrounding text or code fence if possible):
{
  "summary": "1 sentence summarizing what was found and the vibe",
  "places": [
    {
      "id": "slug-name",
      "name": "Exact Place Name",
      "category": "E.g. Rooftop Cafe, Heritage Stupa, Boutique Bakery, Coworking Hub",
      "address": "Street / Locality, City, Nepal",
      "coordinates": [27.7123, 85.3123],
      "rating": 4.7,
      "reviewCount": 850,
      "reviewHighlights": [
        "First positive review highlight or quote",
        "Second review highlight about atmosphere or food/service"
      ],
      "description": "1 to 2 engaging sentences about why this place is worth visiting or booking a ride to.",
      "googleMapsQuery": "Search phrase for Google Maps"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    const rawText = response.text || '';
    
    // Extract grounding sources from candidate metadata
    const groundingSources: Array<{ title: string; uri: string }> = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (Array.isArray(chunks)) {
      chunks.forEach((chunk: any) => {
        if (chunk.web?.uri) {
          groundingSources.push({
            title: chunk.web.title || 'Web Source',
            uri: chunk.web.uri
          });
        }
      });
    }

    // Parse JSON safely
    let parsed: any = null;
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        parsed = JSON.parse(jsonMatch[0]);
      } catch (err) {
        console.error('Failed to parse matched JSON from Gemini response:', err);
      }
    }

    if (!parsed || !Array.isArray(parsed.places) || parsed.places.length === 0) {
      const filtered = FALLBACK_PLACES.filter(p => 
        p.name.toLowerCase().includes(trimmedQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(trimmedQuery.toLowerCase())
      );
      return res.json({
        summary: `Showing top places for "${trimmedQuery}"`,
        places: filtered.length > 0 ? filtered : FALLBACK_PLACES,
        groundingSources
      });
    }

    const sanitizedPlaces = parsed.places.map((place: any, index: number) => {
      const coords = Array.isArray(place.coordinates) && place.coordinates.length === 2
        ? [Number(place.coordinates[0]), Number(place.coordinates[1])]
        : [27.7172, 85.3240];
        
      return {
        id: place.id || `place_${index}_${Date.now()}`,
        name: place.name || 'Featured Place',
        category: place.category || 'Point of Interest',
        address: place.address || 'Kathmandu, Nepal',
        coordinates: coords,
        rating: typeof place.rating === 'number' ? place.rating : 4.6,
        reviewCount: typeof place.reviewCount === 'number' ? place.reviewCount : 250,
        reviewHighlights: Array.isArray(place.reviewHighlights) ? place.reviewHighlights : [],
        description: place.description || '',
        googleMapsQuery: place.googleMapsQuery || place.name || trimmedQuery,
        sources: groundingSources.slice(0, 3)
      };
    });

    return res.json({
      summary: parsed.summary || `Top recommendations for "${trimmedQuery}"`,
      places: sanitizedPlaces,
      groundingSources
    });
  } catch (error: any) {
    console.error('Error during Gemini place search with grounding:', error);
    return res.json({
      summary: `Popular recommendations for "${trimmedQuery}"`,
      places: FALLBACK_PLACES,
      groundingSources: []
    });
  }
});

// Endpoint to provide public map configuration to the browser
app.get('/api/config/map', (_req, res) => {
  const key = process.env.CARTO_BASEMAPS_API_KEY || process.env.VITE_CARTO_BASEMAPS_API_KEY || '';
  const isRealKey = key && key !== 'YOUR_CARTO_BASEMAPS_API_KEY';
  res.json({
    cartoApiKey: isRealKey ? key : '',
    isConfigured: Boolean(isRealKey)
  });
});

// In-memory cache for OpenStreetMap queries to respect rate limits
const osmPoiCache = new Map<string, { timestamp: number; data: any }>();
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes cache

// Endpoint to query real OpenStreetMap POIs (hospitals, hotels, restaurants, stores, etc.)
app.get('/api/places/osm-pois', async (req, res) => {
  const query = String(req.query.q || '').trim();
  const category = String(req.query.category || '').trim();
  const cacheKey = `${category}_${query}`.toLowerCase();

  const cached = osmPoiCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return res.json({ success: true, source: 'OpenStreetMap (cached)', places: cached.data });
  }

  try {
    const searchTerm = query ? `${query} Kathmandu` : `${category} Kathmandu Nepal`;
    const osmUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchTerm)}&viewbox=85.25,27.78,85.42,27.60&bounded=1&limit=15&addressdetails=1`;
    
    const response = await fetch(osmUrl, {
      headers: {
        'User-Agent': 'AR-Rides-Kathmandu/1.0 (https://ar-rides.com; contact: support@ar-rides.com)'
      }
    });

    if (!response.ok) {
      throw new Error(`Nominatim responded with status ${response.status}`);
    }

    const rawData = await response.json();
    const mappedPlaces = (rawData || []).map((item: any, idx: number) => ({
      id: `osm_${item.place_id || idx}`,
      name: item.name || item.display_name.split(',')[0],
      category: item.type || category || 'amenity',
      categoryLabel: (item.type || category).toUpperCase(),
      address: item.display_name,
      coordinates: [parseFloat(item.lat), parseFloat(item.lon)],
      source: 'OpenStreetMap Nominatim',
      importance: item.importance || 0
    }));

    osmPoiCache.set(cacheKey, { timestamp: Date.now(), data: mappedPlaces });
    return res.json({ success: true, source: 'OpenStreetMap', places: mappedPlaces });
  } catch (err: any) {
    console.warn('Failed to query OpenStreetMap Nominatim:', err?.message || err);
    return res.json({ success: false, error: err?.message || 'Failed to fetch', places: [] });
  }
});

// Configure Vite in dev or static serving in production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  // Serve public directory for static assets (workers, videos, textures)
  app.use(express.static(path.resolve(__dirname, 'public')));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
