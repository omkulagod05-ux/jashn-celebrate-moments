import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { LazyLoadingSuspense } from "@/components/LazyLoadingSuspense";
import Navbar from "@/components/Navbar";
import { InstallPrompt } from "@/components/InstallPrompt";
import { OfflineIndicator } from "@/components/OfflineIndicator";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { lazy, useEffect, Suspense } from "react";
import { I18nextProvider } from "react-i18next";
import { I18nWrapper } from "@/components/I18nWrapper";
import i18n from "@/i18n/index";

// Lazy load pages for better performance
const Home = lazy(() => import("./pages/Home"));
const Auth = lazy(() => import("./pages/Auth"));
const SmartMatch = lazy(() => import("./pages/SmartMatch"));
const FindVenues = lazy(() => import("./pages/FindVenues"));
const ServiceProviders = lazy(() => import("./pages/ServiceProviders"));
const ListVenue = lazy(() => import("./pages/ListVenue"));
const ListService = lazy(() => import("./pages/ListService"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const VenueDetail = lazy(() => import("./pages/VenueDetail"));
const ServiceDetail = lazy(() => import("./pages/ServiceDetail"));
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const ContactUs = lazy(() => import("./pages/ContactUs"));
const Terms = lazy(() => import("./pages/Terms"));
const Profile = lazy(() => import("./pages/Profile"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    // Register service worker
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
          .then((registration) => {
            console.log('SW registered: ', registration);
          })
          .catch((registrationError) => {
            console.log('SW registration failed: ', registrationError);
          });
      });
    }
  }, []);

  return (
  <I18nextProvider i18n={i18n}>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <I18nWrapper>
            <ErrorBoundary>
              <Toaster />
              <Sonner />
              <InstallPrompt />
              <OfflineIndicator />
              <BrowserRouter>
                <div className="min-h-screen flex flex-col">
                  <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={
                  <LazyLoadingSuspense>
                    <Home />
                  </LazyLoadingSuspense>
                } />
                <Route path="/auth" element={
                  <LazyLoadingSuspense>
                    <Auth />
                  </LazyLoadingSuspense>
                } />
                <Route path="/smart-match" element={
                  <LazyLoadingSuspense>
                    <SmartMatch />
                  </LazyLoadingSuspense>
                } />
                <Route path="/find-venues" element={
                  <LazyLoadingSuspense>
                    <FindVenues />
                  </LazyLoadingSuspense>
                } />
                <Route path="/service-providers" element={
                  <LazyLoadingSuspense>
                    <ServiceProviders />
                  </LazyLoadingSuspense>
                } />
                <Route path="/list-venue" element={
                  <LazyLoadingSuspense>
                    <ListVenue />
                  </LazyLoadingSuspense>
                } />
                <Route path="/list-service" element={
                  <LazyLoadingSuspense>
                    <ListService />
                  </LazyLoadingSuspense>
                } />
                <Route path="/dashboard" element={
                  <LazyLoadingSuspense>
                    <Dashboard />
                  </LazyLoadingSuspense>
                } />
                <Route path="/venue/:slug" element={
                  <LazyLoadingSuspense>
                    <VenueDetail />
                  </LazyLoadingSuspense>
                } />
                <Route path="/service/:slug" element={
                  <LazyLoadingSuspense>
                    <ServiceDetail />
                  </LazyLoadingSuspense>
                } />
                <Route path="/how-it-works" element={
                  <LazyLoadingSuspense>
                    <HowItWorks />
                  </LazyLoadingSuspense>
                } />
                <Route path="/contact-us" element={
                  <LazyLoadingSuspense>
                    <ContactUs />
                  </LazyLoadingSuspense>
                } />
                <Route path="/terms" element={
                  <LazyLoadingSuspense>
                    <Terms />
                  </LazyLoadingSuspense>
                } />
                <Route path="/profile" element={
                  <LazyLoadingSuspense>
                    <Profile />
                  </LazyLoadingSuspense>
                } />
                <Route path="/admin" element={
                  <LazyLoadingSuspense>
                    <AdminDashboard />
                  </LazyLoadingSuspense>
                } />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={
                  <LazyLoadingSuspense>
                    <NotFound />
                  </LazyLoadingSuspense>
                } />
              </Routes>
            </main>
                </div>
              </BrowserRouter>
            </ErrorBoundary>
          </I18nWrapper>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </I18nextProvider>
  );
};

export default App;
