import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, AlertCircle, RefreshCw, Database, Server, Wifi } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';

interface HealthStatus {
  service: string;
  status: 'healthy' | 'degraded' | 'down';
  latency?: number;
  message?: string;
  lastChecked: Date;
}

export const HealthCheck = () => {
  const [healthStatuses, setHealthStatuses] = useState<HealthStatus[]>([]);
  const [overallStatus, setOverallStatus] = useState<'healthy' | 'degraded' | 'down'>('healthy');
  const [checking, setChecking] = useState(false);

  const checkDatabaseHealth = async (): Promise<HealthStatus> => {
    const startTime = performance.now();
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id')
        .limit(1);

      const latency = performance.now() - startTime;

      if (error) {
        return {
          service: 'Database',
          status: 'down',
          message: error.message,
          lastChecked: new Date()
        };
      }

      return {
        service: 'Database',
        status: latency < 1000 ? 'healthy' : 'degraded',
        latency: Math.round(latency),
        message: latency < 1000 ? 'Connection stable' : 'Slow response time',
        lastChecked: new Date()
      };
    } catch (error: any) {
      return {
        service: 'Database',
        status: 'down',
        message: error.message || 'Connection failed',
        lastChecked: new Date()
      };
    }
  };

  const checkAuthHealth = async (): Promise<HealthStatus> => {
    const startTime = performance.now();
    try {
      const { data, error } = await supabase.auth.getSession();
      const latency = performance.now() - startTime;

      if (error) {
        return {
          service: 'Authentication',
          status: 'down',
          message: error.message,
          lastChecked: new Date()
        };
      }

      return {
        service: 'Authentication',
        status: latency < 500 ? 'healthy' : 'degraded',
        latency: Math.round(latency),
        message: 'Service operational',
        lastChecked: new Date()
      };
    } catch (error: any) {
      return {
        service: 'Authentication',
        status: 'down',
        message: error.message || 'Service unavailable',
        lastChecked: new Date()
      };
    }
  };

  const checkStorageHealth = async (): Promise<HealthStatus> => {
    const startTime = performance.now();
    try {
      const { data, error } = await supabase.storage.listBuckets();
      const latency = performance.now() - startTime;

      if (error) {
        return {
          service: 'Storage',
          status: 'down',
          message: error.message,
          lastChecked: new Date()
        };
      }

      return {
        service: 'Storage',
        status: latency < 1000 ? 'healthy' : 'degraded',
        latency: Math.round(latency),
        message: 'Buckets accessible',
        lastChecked: new Date()
      };
    } catch (error: any) {
      return {
        service: 'Storage',
        status: 'down',
        message: error.message || 'Service unavailable',
        lastChecked: new Date()
      };
    }
  };

  const checkNetworkHealth = (): Promise<HealthStatus> => {
    return new Promise((resolve) => {
      const startTime = performance.now();
      const img = new Image();
      
      img.onload = () => {
        const latency = performance.now() - startTime;
        resolve({
          service: 'Network',
          status: latency < 2000 ? 'healthy' : 'degraded',
          latency: Math.round(latency),
          message: navigator.onLine ? 'Connected' : 'Offline',
          lastChecked: new Date()
        });
      };
      
      img.onerror = () => {
        resolve({
          service: 'Network',
          status: 'down',
          message: 'No internet connection',
          lastChecked: new Date()
        });
      };
      
      img.src = 'https://www.google.com/favicon.ico?' + Math.random();
    });
  };

  const runHealthChecks = async () => {
    setChecking(true);
    logger.info('Running health checks');

    try {
      const checks = await Promise.all([
        checkDatabaseHealth(),
        checkAuthHealth(),
        checkStorageHealth(),
        checkNetworkHealth()
      ]);

      setHealthStatuses(checks);

      // Determine overall status
      const hasDown = checks.some(check => check.status === 'down');
      const hasDegraded = checks.some(check => check.status === 'degraded');
      
      const overall = hasDown ? 'down' : hasDegraded ? 'degraded' : 'healthy';
      setOverallStatus(overall);

      logger.info('Health checks completed', { 
        overall, 
        checks: checks.map(c => ({ service: c.service, status: c.status })) 
      });

    } catch (error) {
      logger.error('Health check failed', error);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    runHealthChecks();
    
    // Set up periodic health checks every 5 minutes
    const interval = setInterval(runHealthChecks, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'degraded': return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'down': return <XCircle className="h-4 w-4 text-red-500" />;
      default: return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-100 text-green-800';
      case 'degraded': return 'bg-yellow-100 text-yellow-800';
      case 'down': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getServiceIcon = (service: string) => {
    switch (service) {
      case 'Database': return <Database className="h-4 w-4" />;
      case 'Authentication': return <Server className="h-4 w-4" />;
      case 'Storage': return <Server className="h-4 w-4" />;
      case 'Network': return <Wifi className="h-4 w-4" />;
      default: return <Server className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="text-2xl font-bold">System Health</h2>
          <div className="flex items-center space-x-2">
            {getStatusIcon(overallStatus)}
            <Badge className={getStatusColor(overallStatus)}>
              {overallStatus.toUpperCase()}
            </Badge>
          </div>
        </div>
        <Button onClick={runHealthChecks} disabled={checking} variant="outline">
          <RefreshCw className={`mr-2 h-4 w-4 ${checking ? 'animate-spin' : ''}`} />
          Check Health
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {healthStatuses.map((health) => (
          <Card key={health.service}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium flex items-center space-x-2">
                {getServiceIcon(health.service)}
                <span>{health.service}</span>
              </CardTitle>
              {getStatusIcon(health.status)}
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Badge className={getStatusColor(health.status)}>
                  {health.status.toUpperCase()}
                </Badge>
                
                {health.latency && (
                  <div className="text-sm text-muted-foreground">
                    Latency: {health.latency}ms
                  </div>
                )}
                
                {health.message && (
                  <div className="text-xs text-muted-foreground">
                    {health.message}
                  </div>
                )}
                
                <div className="text-xs text-muted-foreground">
                  Last checked: {health.lastChecked.toLocaleTimeString()}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Health Check API Endpoint */}
      <Card>
        <CardHeader>
          <CardTitle>Health Check Endpoint</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="font-mono text-sm bg-muted p-2 rounded">
              GET {window.location.origin}/api/health
            </div>
            <div className="text-sm text-muted-foreground">
              This endpoint can be used by monitoring tools to check system health automatically.
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};