import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "react-i18next";

export default function Terms() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-20 px-4 text-center bg-gradient-to-br from-primary/10 to-secondary/10">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {t("terms.title")}
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            {t("terms.lastUpdated")}
          </p>
        </div>
      </section>

      <div className="py-20 px-4">
        <div className="max-w-4xl mx-auto space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>1. Acceptance of Terms</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-slate max-w-none">
              <p>
                By accessing and using Jashn's platform, you accept and agree to be bound by the terms 
                and provision of this agreement. If you do not agree to abide by the above, please do 
                not use this service.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>2. Description of Service</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-slate max-w-none">
              <p>
                Jashn provides an online marketplace platform that connects event planners with venue 
                owners and service providers. We facilitate connections but are not party to any agreements 
                between users.
              </p>
              <ul>
                <li>Venue and service provider listings</li>
                <li>Direct communication tools</li>
                <li>Review and rating system</li>
                <li>Booking facilitation</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>3. User Responsibilities</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-slate max-w-none">
              <h4>For Event Planners:</h4>
              <ul>
                <li>Provide accurate event details when making inquiries</li>
                <li>Respect venue policies and guidelines</li>
                <li>Leave honest reviews based on actual experiences</li>
                <li>Make payments as agreed with service providers</li>
              </ul>
              
              <h4>For Venue Owners & Service Providers:</h4>
              <ul>
                <li>Provide accurate and up-to-date listing information</li>
                <li>Respond to inquiries in a timely manner</li>
                <li>Honor confirmed bookings and agreements</li>
                <li>Maintain quality standards described in listings</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>4. Booking and Payment Terms</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-slate max-w-none">
              <p>
                Jashn acts as a facilitator between customers and service providers. All bookings, 
                payments, and contractual agreements are made directly between users.
              </p>
              <ul>
                <li>Jashn does not process payments on behalf of users</li>
                <li>Users are responsible for their own payment arrangements</li>
                <li>Cancellation policies are set by individual service providers</li>
                <li>Disputes should be resolved directly between parties</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>5. Content and Intellectual Property</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-slate max-w-none">
              <p>
                Users retain ownership of content they upload but grant Jashn a license to use, 
                display, and promote such content on the platform.
              </p>
              <ul>
                <li>All uploaded content must be original or properly licensed</li>
                <li>Users must not infringe on third-party intellectual property</li>
                <li>Jashn reserves the right to remove inappropriate content</li>
                <li>The Jashn platform and branding are protected by intellectual property laws</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>6. Privacy and Data Protection</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-slate max-w-none">
              <p>
                We are committed to protecting user privacy and data. Please review our Privacy Policy 
                for detailed information about how we collect, use, and protect your personal information.
              </p>
              <ul>
                <li>Personal data is collected only for platform functionality</li>
                <li>Information is not sold to third parties</li>
                <li>Users can request data deletion</li>
                <li>Security measures protect against unauthorized access</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>7. Liability and Disclaimers</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-slate max-w-none">
              <p>
                Jashn provides the platform "as is" without warranties. We are not liable for disputes, 
                damages, or issues arising from transactions between users.
              </p>
              <ul>
                <li>No guarantee of venue or service quality</li>
                <li>Users assume risk for their transactions</li>
                <li>Platform availability may vary</li>
                <li>Limited liability for platform-related issues</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>8. Prohibited Activities</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-slate max-w-none">
              <p>The following activities are prohibited on our platform:</p>
              <ul>
                <li>Posting false or misleading information</li>
                <li>Harassment or inappropriate behavior</li>
                <li>Attempting to circumvent platform fees</li>
                <li>Spamming or unauthorized marketing</li>
                <li>Violating applicable laws or regulations</li>
                <li>Creating fake reviews or ratings</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>9. Account Termination</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-slate max-w-none">
              <p>
                Jashn reserves the right to suspend or terminate accounts that violate these terms. 
                Users may also close their accounts at any time.
              </p>
              <ul>
                <li>Immediate termination for severe violations</li>
                <li>Warning system for minor infractions</li>
                <li>Right to appeal termination decisions</li>
                <li>Data retention policies apply after termination</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>10. Changes to Terms</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-slate max-w-none">
              <p>
                These terms may be updated periodically. Users will be notified of significant changes 
                and continued use constitutes acceptance of modified terms.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>11. Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-slate max-w-none">
              <p>
                For questions about these terms or the platform, please contact us:
              </p>
              <ul>
                <li>Email: legal@jashn.com</li>
                <li>Phone: +91 98765 43210</li>
                <li>Address: 123 Event Plaza, Mumbai, Maharashtra 400001, India</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}