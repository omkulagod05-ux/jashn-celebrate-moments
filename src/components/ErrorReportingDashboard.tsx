import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertTriangle, Bug, Activity, RefreshCw } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

interface ErrorEvent {
  id: string;
  event_type: string;
  severity: string;
  metadata: any;
  created_at: string;
  user_id: string;
}

export const ErrorReportingDashboard = () => {
  const { profile } = useAuth();
  const [errors, setErrors] = useState<ErrorEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalErrors: 0,
    criticalErrors: 0,
    errorRate: 0,
    resolvedErrors: 0
  });

  if (profile?.role !== 'admin') {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Access denied. Only administrators can view error reports.
        </AlertDescription>
      </Alert>
    );
  }

  const fetchErrorData = async () => {
    setLoading(true);
    try {
      // Fetch recent errors
      const { data: errorData } = await supabase
        .from('security_events')
        .select('*')
        .in('event_type', ['client_error', 'application_log'])
        .order('created_at', { ascending: false })
        .limit(100);

      if (errorData) {
        setErrors(errorData);
        
        // Calculate stats
        const totalErrors = errorData.length;
        const criticalErrors = errorData.filter(e => e.severity === 'high').length;
        const last24Hours = errorData.filter(e => 
          new Date(e.created_at) > new Date(Date.now() - 24 * 60 * 60 * 1000)
        ).length;
        
        setStats({
          totalErrors,
          criticalErrors,
          errorRate: last24Hours,
          resolvedErrors: 0 // This would track resolved errors in a real implementation
        });
      }
    } catch (error) {
      console.error('Failed to fetch error data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchErrorData();
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'outline';
    }
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'client_error': return Bug;
      case 'application_log': return Activity;
      default: return AlertTriangle;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Error Reporting Dashboard</h2>
        <Button onClick={fetchErrorData} disabled={loading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Errors</CardTitle>
            <Bug className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalErrors}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Errors</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{stats.criticalErrors}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last 24h</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.errorRate}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalErrors > 0 ? ((stats.criticalErrors / stats.totalErrors) * 100).toFixed(1) : 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Error List */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList>
          <TabsTrigger value="all">All Errors</TabsTrigger>
          <TabsTrigger value="critical">Critical</TabsTrigger>
          <TabsTrigger value="client">Client Errors</TabsTrigger>
          <TabsTrigger value="logs">Application Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {loading ? (
            <div className="text-center py-8">Loading error data...</div>
          ) : errors.length === 0 ? (
            <Card>
              <CardContent className="py-8">
                <div className="text-center text-muted-foreground">
                  No errors found. Your application is running smoothly!
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {errors.map((error) => {
                const Icon = getEventIcon(error.event_type);
                return (
                  <Card key={error.id}>
                    <CardContent className="py-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <Icon className="h-5 w-5 mt-0.5 text-muted-foreground" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              <Badge variant={getSeverityColor(error.severity) as any}>
                                {error.severity}
                              </Badge>
                              <span className="text-sm text-muted-foreground">
                                {error.event_type}
                              </span>
                            </div>
                            <p className="text-sm font-medium">
                              {error.metadata?.message || 'Error event'}
                            </p>
                            {error.metadata?.url && (
                              <p className="text-xs text-muted-foreground mt-1">
                                URL: {error.metadata.url}
                              </p>
                            )}
                            {error.metadata?.stack && (
                              <details className="mt-2">
                                <summary className="text-xs cursor-pointer text-muted-foreground">
                                  Stack trace
                                </summary>
                                <pre className="text-xs bg-muted p-2 rounded mt-1 overflow-auto">
                                  {error.metadata.stack}
                                </pre>
                              </details>
                            )}
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground whitespace-nowrap">
                          {format(new Date(error.created_at), 'MMM dd, HH:mm')}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="critical">
          <div className="space-y-2">
            {errors.filter(e => e.severity === 'high').map((error) => {
              const Icon = getEventIcon(error.event_type);
              return (
                <Card key={error.id}>
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <Icon className="h-5 w-5 mt-0.5 text-destructive" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <Badge variant="destructive">Critical</Badge>
                          </div>
                          <p className="text-sm font-medium">
                            {error.metadata?.message || 'Critical error event'}
                          </p>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {format(new Date(error.created_at), 'MMM dd, HH:mm')}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="client">
          <div className="space-y-2">
            {errors.filter(e => e.event_type === 'client_error').map((error) => (
              <Card key={error.id}>
                <CardContent className="py-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <Bug className="h-5 w-5 mt-0.5 text-muted-foreground" />
                      <div className="flex-1 min-w-0">
                        <Badge variant={getSeverityColor(error.severity) as any} className="mb-2">
                          {error.severity}
                        </Badge>
                        <p className="text-sm font-medium">
                          {error.metadata?.message || 'Client error'}
                        </p>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {format(new Date(error.created_at), 'MMM dd, HH:mm')}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="logs">
          <div className="space-y-2">
            {errors.filter(e => e.event_type === 'application_log').map((error) => (
              <Card key={error.id}>
                <CardContent className="py-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <Activity className="h-5 w-5 mt-0.5 text-muted-foreground" />
                      <div className="flex-1 min-w-0">
                        <Badge variant={getSeverityColor(error.severity) as any} className="mb-2">
                          {error.metadata?.level || error.severity}
                        </Badge>
                        <p className="text-sm font-medium">
                          {error.metadata?.message || 'Application log'}
                        </p>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {format(new Date(error.created_at), 'MMM dd, HH:mm')}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};