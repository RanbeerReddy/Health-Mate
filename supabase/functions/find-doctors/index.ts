import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

interface GooglePlace {
  id: string;
  displayName?: { text: string };
  formattedAddress: string;
  location?: { latitude: number; longitude: number };
  rating?: number;
  userRatingCount?: number;
  regularOpeningHours?: {
    periods: Array<{
      open: { day: number; hour: number; minute: number };
      close: { day: number; hour: number; minute: number };
    }>;
  };
  types?: string[];
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { latitude, longitude, specialization = 'doctor', query = '' } = await req.json();
    const GOOGLE_API_KEY = Deno.env.get('GOOGLE_API_KEY');

    if (!GOOGLE_API_KEY) {
      throw new Error('GOOGLE_API_KEY not configured');
    }

    // Map specializations to Google Places types
    const typeMapping: {[key: string]: string[]} = {
      'general': ['hospital', 'doctor', 'clinic'],
      'cardiology': ['hospital', 'doctor'],
      'dermatology': ['hospital', 'doctor'],
      'orthopedics': ['hospital', 'doctor'],
      'pediatrics': ['hospital', 'doctor'],
      'gynecology': ['hospital', 'doctor'],
      'dentist': ['dentist'],
      'doctor': ['hospital', 'doctor', 'clinic']
    };

    const includedTypes = typeMapping[specialization] || ['hospital', 'doctor', 'clinic'];

    // Call Google Places API (New) to find nearby doctors/hospitals
    const placesUrl = `https://places.googleapis.com/v1/places:searchNearby`;

    const searchQuery = query ? `${query} ${specialization}` : specialization;

    const response = await fetch(placesUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_API_KEY,
        'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.location,places.rating,places.priceLevel,places.userRatingCount,places.businessStatus,places.types,places.websiteUri,places.regularOpeningHours,places.internationalPhoneNumber,places.nationalPhoneNumber'
      },
      body: JSON.stringify({
        includedTypes: includedTypes,
        locationRestriction: {
          circle: {
            center: {
              latitude: latitude,
              longitude: longitude
            },
            radius: 10000.0 // 10km radius for doctors
          }
        },
        textQuery: searchQuery,
        maxResultCount: 20
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      throw new Error(`Google Places API error: ${response.status}`);
    }

    const data = await response.json();

    // Transform the response to match our expected format
    const results = data.places?.map((place: GooglePlace) => ({
      place_id: place.id,
      name: place.displayName?.text || 'Unknown Doctor/Clinic',
      formatted_address: place.formattedAddress,
      vicinity: place.formattedAddress,
      geometry: {
        location: {
          lat: place.location?.latitude,
          lng: place.location?.longitude
        }
      },
      rating: place.rating || 0,
      user_ratings_total: place.userRatingCount || 0,
      opening_hours: place.regularOpeningHours ? {
        open_now: isCurrentlyOpen(place.regularOpeningHours)
      } : null,
      formatted_phone_number: place.internationalPhoneNumber || place.nationalPhoneNumber,
      website: place.websiteUri,
      types: place.types || []
    })) || [];

    return new Response(
      JSON.stringify({ results }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// Helper function to check if currently open
function isCurrentlyOpen(openingHours: { periods?: Array<{ open?: { day: number; time: string }; close?: { day: number; time: string } }> }): boolean {
  if (!openingHours || !openingHours.periods) return false;

  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
  const currentTime = now.getHours() * 100 + now.getMinutes(); // Convert to HHMM format

  const todayPeriods = openingHours.periods.filter((period) =>
    period.open?.day === dayOfWeek
  );

  for (const period of todayPeriods) {
    if (period.open && period.close) {
      const openTime = parseTime(period.open.time);
      const closeTime = parseTime(period.close.time);

      if (currentTime >= openTime && currentTime <= closeTime) {
        return true;
      }
    }
  }

  return false;
}

function parseTime(timeString: string): number {
  // timeString is in format "HHMM"
  const hours = parseInt(timeString.substring(0, 2));
  const minutes = parseInt(timeString.substring(2, 4));
  return hours * 100 + minutes;
}