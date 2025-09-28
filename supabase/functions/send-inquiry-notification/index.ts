import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface InquiryNotificationRequest {
  inquiry_id: string;
  owner_email: string;
  owner_name: string;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  listing_title: string;
  listing_type: string;
  message?: string;
  occasion?: string;
  date_of_event?: string;
  guest_count?: number;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: InquiryNotificationRequest = await req.json();
    console.log("Processing inquiry notification:", data);

    console.log("Inquiry notification processed:", data);
    
    // For now, just log the notification - email integration can be added later
    // TODO: Implement email notifications using Resend when API key is configured

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Inquiry notification processed"
      }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-inquiry-notification function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);