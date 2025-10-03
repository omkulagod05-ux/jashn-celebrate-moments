import { useEffect } from 'react';
import { useAdmin } from '@/hooks/useAdmin';
import { Navigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, Building, ClipboardList, BarChart3, Shield, Activity } from 'lucide-react';
import { AdminListingManager } from '@/components/AdminListingManager';
import { AdminPublishedListings } from '@/components/AdminPublishedListings';
import { AdminUserManager } from '@/components/AdminUserManager';
import { AdminAnalytics } from '@/components/AdminAnalytics';
import { AdminActivityLog } from '@/components/AdminActivityLog';
import { SecurityDashboard } from '@/components/SecurityDashboard';
import { PerformanceDashboard } from '@/components/PerformanceDashboard';
import { ErrorReportingDashboard } from '@/components/ErrorReportingDashboard';
import { HealthCheck } from '@/components/HealthCheck';
import { SEOHelmet } from '@/components/SEOHelmet';

export default function AdminDashboard() {
  const { isAdmin, loading, stats, fetchStats } = useAdmin();

  useEffect(() => {
    if (isAdmin && !loading) {
      console.log('🏛️ AdminDashboard: Fetching initial stats');
      fetchStats();
    }
  }, [isAdmin, loading]);

  // Log current state for debugging
  useEffect(() => {
    console.log('🏛️ AdminDashboard state:', { 
      isAdmin, 
      loading, 
      statsLoaded: !!stats,
      pendingCount: stats?.pending_listings 
    });
  }, [isAdmin, loading, stats]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      <SEOHelmet 
        title="Admin Dashboard - Jashn Events"
        description="Administrative dashboard for managing platform operations, listings, users, and analytics."
      />
      
      <div className="min-h-screen bg-background">
        <div className="container mx-auto p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
              <p className="text-muted-foreground">Manage your platform operations</p>
            </div>
            <div className="flex items-center space-x-2 bg-primary/10 px-4 py-2 rounded-lg">
              <Shield className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-primary">Administrator</span>
            </div>
          </div>

          {/* Stats Overview */}
          {stats && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.total_users}</div>
                  <p className="text-xs text-muted-foreground">
                    +{stats.new_users_today} today
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Listings</CardTitle>
                  <Building className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.total_listings}</div>
                  <p className="text-xs text-muted-foreground">
                    +{stats.new_listings_today} today
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
                  <ClipboardList className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.pending_listings}</div>
                  <p className="text-xs text-muted-foreground">
                    Awaiting approval
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Inquiries</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.total_inquiries}</div>
                  <p className="text-xs text-muted-foreground">
                    Platform activity
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Main Dashboard Tabs */}
          <Tabs defaultValue="published" className="space-y-4">
            <div className="overflow-x-auto pb-2">
              <TabsList className="inline-flex min-w-full md:grid md:grid-cols-8 w-auto md:w-full h-auto gap-1">
                <TabsTrigger value="listings" className="min-h-[44px] px-4 whitespace-nowrap">Pending</TabsTrigger>
                <TabsTrigger value="published" className="text-destructive font-medium min-h-[44px] px-4 whitespace-nowrap">Published</TabsTrigger>
                <TabsTrigger value="users" className="min-h-[44px] px-4 whitespace-nowrap">Users</TabsTrigger>
                <TabsTrigger value="analytics" className="min-h-[44px] px-4 whitespace-nowrap">Analytics</TabsTrigger>
                <TabsTrigger value="activity" className="min-h-[44px] px-4 whitespace-nowrap">Activity</TabsTrigger>
                <TabsTrigger value="security" className="min-h-[44px] px-4 whitespace-nowrap">Security</TabsTrigger>
                <TabsTrigger value="performance" className="min-h-[44px] px-4 whitespace-nowrap">Performance</TabsTrigger>
                <TabsTrigger value="health" className="min-h-[44px] px-4 whitespace-nowrap">Health</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="listings">
              <AdminListingManager />
            </TabsContent>
            <TabsContent value="published">
              <AdminPublishedListings />
            </TabsContent>

            <TabsContent value="users">
              <AdminUserManager />
            </TabsContent>

            <TabsContent value="analytics">
              <AdminAnalytics />
            </TabsContent>

            <TabsContent value="activity">
              <AdminActivityLog />
            </TabsContent>

            <TabsContent value="security">
              <SecurityDashboard />
            </TabsContent>

            <TabsContent value="performance">
              <PerformanceDashboard />
            </TabsContent>

            <TabsContent value="errors">
              <ErrorReportingDashboard />
            </TabsContent>

            <TabsContent value="health">
              <HealthCheck />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}