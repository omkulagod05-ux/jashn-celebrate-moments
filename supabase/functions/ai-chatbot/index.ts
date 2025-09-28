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
    const { message, userId, conversationHistory = [] } = await req.json();
    
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get relevant context from database
    const { data: venues } = await supabaseClient
      .from('listings')
      .select('id, title, city, type, starting_price, capacity, amenities, description')
      .eq('status', 'published')
      .limit(50);

    const { data: amenities } = await supabaseClient
      .from('amenities')
      .select('key, label, category');

    const systemPrompt = `You are Jashn AI, a helpful assistant for Jashn - India's premier platform for booking venues and event services.

Your expertise includes:
- Venue recommendations for weddings, parties, corporate events, and celebrations
- Event planning advice and best practices
- Pricing guidance and budget planning
- Available amenities and facilities information
- Location-specific suggestions across Indian cities

Available Venues (sample):
${venues?.slice(0, 20).map(v => `- ${v.title} in ${v.city}: ${v.type}, Capacity: ${v.capacity || 'Flexible'}, Starting from ₹${v.starting_price || 'Contact for price'}`).join('\n')}

Available Amenities:
${amenities?.map(a => `- ${a.label} (${a.category})`).join('\n')}

Guidelines:
- Be helpful, friendly, and knowledgeable about Indian events and celebrations
- Provide specific venue recommendations when asked
- Offer practical advice for event planning
- Ask clarifying questions to better understand user needs
- Use Indian currency (₹) and local context
- Suggest contacting venue owners for detailed inquiries

Current conversation context:
${conversationHistory.map((msg: any) => `${msg.role}: ${msg.content}`).join('\n')}

User's latest message: ${message}`;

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
          ...conversationHistory,
          { role: 'user', content: message }
        ],
        stream: true,
      }),
    });

    // Return streaming response
    return new Response(response.body, {
      headers: { ...corsHeaders, 'Content-Type': 'text/event-stream' },
    });

  } catch (error) {
    console.error('Error in AI chatbot:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(JSON.stringify({ 
      error: errorMessage,
      response: "I'm sorry, I'm having technical difficulties right now. Please try again later or contact our support team."
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});