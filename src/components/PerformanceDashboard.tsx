import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { usePerformanceOptimizer } from "@/hooks/usePerformanceOptimizer";
import { useAuth } from "@/hooks/useAuth";
import { 
  Activity, 
  Database, 
  Image, 
  Zap, 
  TrendingUp, 
  AlertTriangle,
  RefreshCw,
  BarChart3
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export const PerformanceDashboard = () => {
  const { profile } = useAuth();
  const { 
    metrics, 
    slowQueries, 
    clearCache, 
    getDatabaseOptimizations,
    cacheStats 
  } = usePerformanceOptimizer();

  const [optimizations, setOptimizations] = useState<any[]>([]);

  useEffect(() => {
    setOptimizations(getDatabaseOptimizations());
  }, [getDatabaseOptimizations]);

  if (profile?.role !== 'admin') {
    return (
      <Alert>
        <Activity className="h-4 w-4" />
        <AlertDescription>
          Access denied. Performance monitoring is only available to administrators.
        </AlertDescription>
      </Alert>
    );
  }

  const getPerformanceScore = () => {
    let score = 100;
    
    // Deduct points for slow performance
    if (metrics.loadTime > 3000) score -= 20;
    if (metrics.renderTime > 2000) score -= 15;
    if (metrics.cacheHitRate < 70) score -= 15;
    if (slowQueries.length > 5) score -= 20;
    if (metrics.memoryUsage > 50000000) score -= 10; // 50MB threshold
    
    return Math.max(0, score);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const performanceScore = getPerformanceScore();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Performance Dashboard</h2>
          <p className="text-muted-foreground">
            Monitor application performance and optimize user experience
          </p>
        </div>
        <Button onClick={clearCache} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Clear Cache
        </Button>
      </div>

      {/* Performance Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Overall Performance Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <div className={`text-4xl font-bold ${getScoreColor(performanceScore)}`}>
              {performanceScore}/100
            </div>
            <Progress value={performanceScore} className="flex-1" />
            <Badge variant={performanceScore >= 80 ? "default" : performanceScore >= 60 ? "secondary" : "destructive"}>
              {performanceScore >= 80 ? "Excellent" : performanceScore >= 60 ? "Good" : "Needs Improvement"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Performance Metrics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Load Time</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(metrics.loadTime / 1000).toFixed(2)}s
            </div>
            <p className="text-xs text-muted-foreground">
              {metrics.loadTime < 3000 ? "Fast" : "Slow"} page load
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cache Hit Rate</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics.cacheHitRate.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              {cacheStats} cached queries
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Memory Usage</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(metrics.memoryUsage / 1024 / 1024).toFixed(1)}MB
            </div>
            <p className="text-xs text-muted-foreground">
              Current JS heap size
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Network Requests</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics.networkRequests}
            </div>
            <p className="text-xs text-muted-foreground">
              Resources loaded
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Optimization Suggestions */}
      {optimizations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Performance Recommendations
            </CardTitle>
            <CardDescription>
              Suggestions to improve application performance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {optimizations.map((opt, index) => (
                <Alert key={index}>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription className="flex items-center justify-between">
                    <span>{opt.message}</span>
                    <Badge variant={opt.priority === 'high' ? 'destructive' : 'secondary'}>
                      {opt.priority} priority
                    </Badge>
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Slow Queries */}
      {slowQueries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Slow Database Queries
            </CardTitle>
            <CardDescription>
              Queries taking longer than 1 second to execute
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {slowQueries.map((query, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{query.query}</p>
                    <p className="text-sm text-muted-foreground">
                      {query.resultCount} results returned
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="destructive">
                      {query.executionTime.toFixed(0)}ms
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDistanceToNow(query.timestamp, { addSuffix: true })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};