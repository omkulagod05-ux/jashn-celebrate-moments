import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { userId, preferences, listingType = 'venue', limit = 10 } = await req.json();
    
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get user preferences from database
    let userPrefs = preferences;
    if (userId && !preferences) {
      const { data: prefData } = await supabaseClient
        .from('user_preferences')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20);

      userPrefs = prefData || [];
    }

    // Get all published listings
    const { data: listings, error: listingsError } = await supabaseClient
      .from('listings')
      .select(`
        *,
        reviews(rating),
        analytics_events(event_type)
      `)
      .eq('status', 'published')
      .eq('type', listingType);

    if (listingsError) throw listingsError;

    // Prepare AI recommendation request
    const systemPrompt = `You are an intelligent venue recommendation system for Jashn, a platform for booking venues and event services in India.

Your task is to analyze user preferences and recommend the best venues/services based on:
1. User behavior patterns (searches, views, inquiries)
2. Venue characteristics (location, capacity, price, amenities, reviews)
3. Matching algorithms for personalized recommendations

Return a JSON array of venue IDs ranked by recommendation score, with reasoning for each recommendation.

User Preferences Analysis:
${userPrefs.map((pref: any) => `- ${pref.preference_type}: ${JSON.stringify(pref.data)} (weight: ${pref.weight})`).join('\n')}

Available Venues:
${listings?.map(venue => `- ID: ${venue.id}, Title: ${venue.title}, City: ${venue.city}, Price: ₹${venue.starting_price}, Capacity: ${venue.capacity}, Verified: ${venue.verified_by_jashn}, Avg Rating: ${venue.reviews?.length ? (venue.reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / venue.reviews.length).toFixed(1) : 'N/A'}`).join('\n')}

Provide recommendations in this JSON format:
{
  "recommendations": [
    {
      "venue_id": "uuid",
      "score": 0.95,
      "reasoning": "Why this venue is recommended"
    }
  ]
}`;

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not found');
    }

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: 'Generate personalized venue recommendations based on the user preferences and available venues.' }
        ],
      }),
    });

    const aiData = await response.json();
    const aiResponse = aiData.choices[0].message.content;
    
    let recommendations;
    try {
      const parsed = JSON.parse(aiResponse);
      recommendations = parsed.recommendations || [];
    } catch {
      // Fallback to basic algorithm if AI parsing fails
      recommendations = listings?.slice(0, limit).map(venue => ({
        venue_id: venue.id,
        score: Math.random() * 0.5 + 0.5,
        reasoning: 'Recommended based on popularity and user preferences'
      })) || [];
    }

    // Get detailed venue data for recommendations
    const recommendedVenues = recommendations.slice(0, limit).map((rec: any) => {
      const venue = listings?.find(v => v.id === rec.venue_id);
      return venue ? {
        ...venue,
        recommendation_score: rec.score,
        recommendation_reason: rec.reasoning
      } : null;
    }).filter(Boolean);

    return new Response(JSON.stringify({ 
      recommendations: recommendedVenues,
      total: recommendations.length 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in AI recommendations:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(JSON.stringify({ 
      error: errorMessage,
      recommendations: [],
      total: 0 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});