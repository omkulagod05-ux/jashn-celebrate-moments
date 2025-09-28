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

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    
    if (!resendApiKey) {
      console.log("RESEND_API_KEY not configured, skipping email");
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "Inquiry notification processed (email not configured)"
        }), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      });
    }

    // Send email notification to owner
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Jashn <noreply@jashn.in>",
        to: [data.owner_email],
        subject: `New Inquiry for ${data.listing_title}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">New Inquiry Received!</h2>
            
            <p>Hello ${data.owner_name},</p>
            
            <p>You have received a new inquiry for your listing: <strong>${data.listing_title}</strong></p>
            
            <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #1e293b;">Customer Details:</h3>
              <p><strong>Name:</strong> ${data.customer_name}</p>
              <p><strong>Email:</strong> ${data.customer_email}</p>
              ${data.customer_phone ? `<p><strong>Phone:</strong> ${data.customer_phone}</p>` : ''}
              ${data.occasion ? `<p><strong>Occasion:</strong> ${data.occasion}</p>` : ''}
              ${data.date_of_event ? `<p><strong>Event Date:</strong> ${data.date_of_event}</p>` : ''}
              ${data.guest_count ? `<p><strong>Guest Count:</strong> ${data.guest_count}</p>` : ''}
            </div>
            
            ${data.message ? `
              <div style="background-color: #f1f5f9; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #334155;">Message:</h4>
                <p style="margin-bottom: 0;">${data.message}</p>
              </div>
            ` : ''}
            
            <p>Please respond to this inquiry as soon as possible to provide the best customer experience.</p>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
              <p style="color: #64748b; font-size: 14px;">
                This email was sent by Jashn platform. You can manage your listing and respond to inquiries in your dashboard.
              </p>
            </div>
          </div>
        `,
      }),
    });

    if (!emailResponse.ok) {
      const errorText = await emailResponse.text();
      console.error("Resend API error:", errorText);
      throw new Error(`Failed to send email: ${errorText}`);
    }

    const emailResult = await emailResponse.json();
    console.log("Email sent successfully:", emailResult);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Inquiry notification sent successfully",
        email_id: emailResult.id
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