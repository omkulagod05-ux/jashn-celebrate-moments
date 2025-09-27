import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";
import Home from "./pages/Home";
import Auth from "./pages/Auth";
import SmartMatch from "./pages/SmartMatch";
import FindVenues from "./pages/FindVenues";
import ServiceProviders from "./pages/ServiceProviders";
import ListVenue from "./pages/ListVenue";
import ListService from "./pages/ListService";
import Dashboard from "./pages/Dashboard";
import VenueDetail from "./pages/VenueDetail";
import ServiceDetail from "./pages/ServiceDetail";
import HowItWorks from "./pages/HowItWorks";
import ContactUs from "./pages/ContactUs";
import Terms from "./pages/Terms";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/smart-match" element={<SmartMatch />} />
                <Route path="/find-venues" element={<FindVenues />} />
                <Route path="/service-providers" element={<ServiceProviders />} />
                <Route path="/list-venue" element={<ListVenue />} />
                <Route path="/list-service" element={<ListService />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/venue/:slug" element={<VenueDetail />} />
                <Route path="/service/:slug" element={<ServiceDetail />} />
                <Route path="/how-it-works" element={<HowItWorks />} />
                <Route path="/contact-us" element={<ContactUs />} />
                <Route path="/terms" element={<Terms />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
