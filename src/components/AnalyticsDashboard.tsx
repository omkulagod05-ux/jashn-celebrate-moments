import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { supabase } from '@/integrations/supabase/client';
import { Eye, Phone, MessageSquare, TrendingUp, Calendar, Users, IndianRupee, Clock } from 'lucide-react';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, subDays, subMonths, format, eachDayOfInterval, eachMonthOfInterval } from 'date-fns';
import { useTranslation } from 'react-i18next';

interface AnalyticsData {
  overview: {
    totalViews: number;
    totalCalls: number;
    totalInquiries: number;
    conversionRate: number;
    avgResponseTime: number;
    estimatedRevenue: number;
  };
  chartData: {
    views: Array<{ date: string; views: number; calls: number; inquiries: number }>;
    conversion: Array<{ name: string; value: number; color: string }>;
    performance: Array<{ listing: string; views: number; inquiries: number; rate: number }>;
    monthly: Array<{ month: string; revenue: number; bookings: number }>;
  };
}

interface AnalyticsDashboardProps {
  listings: Array<{ id: string; title: string; starting_price?: number; analytics?: any }>;
  inquiries: Array<{ id: string; listing_id: string; status: string; created_at: string }>;
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ listings, inquiries }) => {
  const { t } = useTranslation();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [timeRange, setTimeRange] = useState('30');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange, listings, inquiries]);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      const days = parseInt(timeRange);
      const startDate = subDays(new Date(), days);
      const endDate = new Date();

      // Fetch analytics events
      const { data: events } = await supabase
        .from('analytics_events')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString())
        .in('listing_id', listings.map(l => l.id));

      // Calculate overview metrics
      const totalViews = events?.filter(e => e.event_type === 'listing_view').length || 0;
      const totalCalls = events?.filter(e => e.event_type === 'call_initiated').length || 0;
      const totalInquiries = inquiries.length;
      const conversionRate = totalViews > 0 ? (totalInquiries / totalViews) * 100 : 0;
      
      // Calculate estimated revenue
      const bookedInquiries = inquiries.filter(i => i.status === 'booked');
      const estimatedRevenue = bookedInquiries.reduce((acc, inquiry) => {
        const listing = listings.find(l => l.id === inquiry.listing_id);
        return acc + (listing?.starting_price || 0);
      }, 0);

      // Generate daily data for charts
      const dailyData = eachDayOfInterval({ start: startDate, end: endDate }).map(date => {
        const dateStr = format(date, 'MMM dd');
        const dayEvents = events?.filter(e => 
          format(new Date(e.created_at), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
        ) || [];
        
        const dayInquiries = inquiries.filter(i =>
          format(new Date(i.created_at), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
        );

        return {
          date: dateStr,
          views: dayEvents.filter(e => e.event_type === 'listing_view').length,
          calls: dayEvents.filter(e => e.event_type === 'call_initiated').length,
          inquiries: dayInquiries.length
        };
      });

      // Conversion funnel data
      const conversionData = [
        { name: 'Views', value: totalViews, color: 'hsl(var(--primary))' },
        { name: 'Calls', value: totalCalls, color: 'hsl(var(--secondary))' },
        { name: 'Inquiries', value: totalInquiries, color: 'hsl(var(--accent))' },
        { name: 'Bookings', value: bookedInquiries.length, color: 'hsl(var(--success))' }
      ];

      // Performance by listing
      const performanceData = listings.map(listing => {
        const listingInquiries = inquiries.filter(i => i.listing_id === listing.id);
        const listingViews = listing.analytics?.views || 0;
        
        return {
          listing: listing.title.length > 20 ? listing.title.substring(0, 20) + '...' : listing.title,
          views: listingViews,
          inquiries: listingInquiries.length,
          rate: listingViews > 0 ? (listingInquiries.length / listingViews) * 100 : 0
        };
      });

      // Monthly revenue trend
      const monthlyData = eachMonthOfInterval({ 
        start: subMonths(new Date(), 5), 
        end: new Date() 
      }).map(date => {
        const monthStart = startOfMonth(date);
        const monthEnd = endOfMonth(date);
        
        const monthInquiries = inquiries.filter(i => {
          const inquiryDate = new Date(i.created_at);
          return inquiryDate >= monthStart && inquiryDate <= monthEnd && i.status === 'booked';
        });

        const revenue = monthInquiries.reduce((acc, inquiry) => {
          const listing = listings.find(l => l.id === inquiry.listing_id);
          return acc + (listing?.starting_price || 0);
        }, 0);

        return {
          month: format(date, 'MMM yyyy'),
          revenue,
          bookings: monthInquiries.length
        };
      });

      setAnalytics({
        overview: {
          totalViews,
          totalCalls,
          totalInquiries,
          conversionRate,
          avgResponseTime: 24, // Mock data - would need to calculate from inquiry responses
          estimatedRevenue
        },
        chartData: {
          views: dailyData,
          conversion: conversionData,
          performance: performanceData,
          monthly: monthlyData
        }
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !analytics) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-8 bg-muted rounded mb-2"></div>
                <div className="h-4 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const chartConfig = {
    views: { label: 'Views', color: 'hsl(var(--primary))' },
    calls: { label: 'Calls', color: 'hsl(var(--secondary))' },
    inquiries: { label: 'Inquiries', color: 'hsl(var(--accent))' },
    revenue: { label: 'Revenue', color: 'hsl(var(--success))' }
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">{t('analytics.title')}</h2>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder={t('analytics.selectTimeRange')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">{t('analytics.last7Days')}</SelectItem>
            <SelectItem value="30">{t('analytics.last30Days')}</SelectItem>
            <SelectItem value="90">{t('analytics.last3Months')}</SelectItem>
            <SelectItem value="180">{t('analytics.last6Months')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('analytics.totalViews')}</p>
                <p className="text-2xl font-bold">{analytics.overview.totalViews.toLocaleString()}</p>
              </div>
              <Eye className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('analytics.conversionRate')}</p>
                <p className="text-2xl font-bold">{analytics.overview.conversionRate.toFixed(1)}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-success" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('analytics.totalInquiries')}</p>
                <p className="text-2xl font-bold">{analytics.overview.totalInquiries}</p>
              </div>
              <MessageSquare className="h-8 w-8 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('analytics.estimatedRevenue')}</p>
                <p className="text-2xl font-bold">₹{analytics.overview.estimatedRevenue.toLocaleString()}</p>
              </div>
              <IndianRupee className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="traffic" className="space-y-4">
        <TabsList>
          <TabsTrigger value="traffic">Traffic Trends</TabsTrigger>
          <TabsTrigger value="conversion">Conversion Funnel</TabsTrigger>
          <TabsTrigger value="performance">Listing Performance</TabsTrigger>
          <TabsTrigger value="revenue">Revenue Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="traffic">
          <Card>
            <CardHeader>
              <CardTitle>Traffic & Engagement Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics.chartData.views}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="views" 
                      stackId="1" 
                      stroke="hsl(var(--primary))" 
                      fill="hsl(var(--primary))"
                      fillOpacity={0.6}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="calls" 
                      stackId="2" 
                      stroke="hsl(var(--secondary))" 
                      fill="hsl(var(--secondary))"
                      fillOpacity={0.6}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="inquiries" 
                      stackId="3" 
                      stroke="hsl(var(--accent))" 
                      fill="hsl(var(--accent))"
                      fillOpacity={0.6}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="conversion">
          <Card>
            <CardHeader>
              <CardTitle>Conversion Funnel</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.chartData.conversion}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {analytics.chartData.conversion.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance">
          <Card>
            <CardHeader>
              <CardTitle>Listing Performance Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.chartData.performance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="listing" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend />
                    <Bar dataKey="views" fill="hsl(var(--primary))" />
                    <Bar dataKey="inquiries" fill="hsl(var(--accent))" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="revenue">
          <Card>
            <CardHeader>
              <CardTitle>Revenue & Booking Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics.chartData.monthly}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="hsl(var(--success))" 
                      strokeWidth={2}
                      dot={{ fill: 'hsl(var(--success))' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="bookings" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      dot={{ fill: 'hsl(var(--primary))' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AnalyticsDashboard;