import { useState, useEffect, useCallback, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";

interface PerformanceMetrics {
  loadTime: number;
  renderTime: number;
  networkRequests: number;
  cacheHitRate: number;
  memoryUsage: number;
}

interface DatabaseQuery {
  query: string;
  executionTime: number;
  resultCount: number;
  timestamp: Date;
}

export const usePerformanceOptimizer = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    loadTime: 0,
    renderTime: 0,
    networkRequests: 0,
    cacheHitRate: 0,
    memoryUsage: 0
  });
  
  const [slowQueries, setSlowQueries] = useState<DatabaseQuery[]>([]);
  const [cacheStats, setCacheStats] = useState(new Map());

  // Image optimization cache
  const imageCache = useMemo(() => new Map(), []);

  // Optimized image loader with compression and lazy loading
  const optimizeImage = useCallback((src: string, width?: number, height?: number) => {
    const cacheKey = `${src}-${width}-${height}`;
    
    if (imageCache.has(cacheKey)) {
      return imageCache.get(cacheKey);
    }

    const optimizedSrc = `${src}?auto=compress&fit=crop${width ? `&w=${width}` : ''}${height ? `&h=${height}` : ''}`;
    imageCache.set(cacheKey, optimizedSrc);
    
    return optimizedSrc;
  }, [imageCache]);

  // Database query optimizer with caching
  const optimizedQuery = useCallback(async (
    table: string,
    select: string = '*',
    filters: any = {},
    options: any = {}
  ) => {
    const startTime = performance.now();
    const cacheKey = JSON.stringify({ table, select, filters, options });
    
    // Check cache first
    if (cacheStats.has(cacheKey) && !options.bypassCache) {
      const cached = cacheStats.get(cacheKey);
      if (Date.now() - cached.timestamp < (options.cacheTTL || 300000)) { // 5 min default
        return cached.data;
      }
    }

    try {
      // Create typed query with any to avoid TypeScript issues with dynamic queries
      let query = supabase.from(table as any).select(select as any) as any;
      
      // Apply filters
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          query = query.eq(key, value);
        }
      });

      // Apply options (limit, order, etc.)
      if (options.limit) query = query.limit(options.limit);
      if (options.order) query = query.order(options.order.column, { ascending: options.order.ascending });
      if (options.range) query = query.range(options.range.from, options.range.to);

      const { data, error } = await query;
      const executionTime = performance.now() - startTime;

      // Log slow queries (>1000ms)
      if (executionTime > 1000) {
        setSlowQueries(prev => [...prev.slice(-9), {
          query: `${table}: ${select}`,
          executionTime,
          resultCount: data?.length || 0,
          timestamp: new Date()
        }]);
      }

      // Cache successful results
      if (!error && data) {
        setCacheStats(prev => new Map(prev.set(cacheKey, {
          data,
          timestamp: Date.now()
        })));
      }

      return data;
    } catch (error) {
      console.error('Optimized query error:', error);
      throw error;
    }
  }, [cacheStats]);

  // Performance monitoring
  const trackPerformance = useCallback(() => {
    if (typeof window !== 'undefined' && 'performance' in window) {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const paintEntries = performance.getEntriesByType('paint');
      
      setMetrics(prev => ({
        ...prev,
        loadTime: navigation.loadEventEnd - navigation.loadEventStart,
        renderTime: paintEntries.find(entry => entry.name === 'first-contentful-paint')?.startTime || 0,
        networkRequests: performance.getEntriesByType('resource').length,
        memoryUsage: (performance as any).memory?.usedJSHeapSize || 0
      }));
    }
  }, []);

  // Cache hit rate calculation
  const calculateCacheHitRate = useCallback(() => {
    const totalRequests = cacheStats.size;
    const hits = Array.from(cacheStats.values()).filter(
      entry => Date.now() - entry.timestamp < 300000
    ).length;
    
    setMetrics(prev => ({
      ...prev,
      cacheHitRate: totalRequests > 0 ? (hits / totalRequests) * 100 : 0
    }));
  }, [cacheStats]);

  // Lazy loading implementation
  const createLazyObserver = useCallback((callback: (entry: IntersectionObserverEntry) => void) => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            callback(entry);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '50px 0px',
        threshold: 0.1
      }
    );
    
    return observer;
  }, []);

  // Memory cleanup
  const clearCache = useCallback(() => {
    imageCache.clear();
    setCacheStats(new Map());
  }, [imageCache]);

  // Database optimization suggestions
  const getDatabaseOptimizations = useCallback(() => {
    const suggestions = [];
    
    if (slowQueries.length > 3) {
      suggestions.push({
        type: 'slow_queries',
        message: `${slowQueries.length} slow queries detected. Consider adding database indexes.`,
        priority: 'high'
      });
    }
    
    if (metrics.cacheHitRate < 50) {
      suggestions.push({
        type: 'cache_miss',
        message: `Low cache hit rate (${metrics.cacheHitRate.toFixed(1)}%). Increase cache TTL or review caching strategy.`,
        priority: 'medium'
      });
    }
    
    return suggestions;
  }, [slowQueries, metrics.cacheHitRate]);

  useEffect(() => {
    trackPerformance();
    calculateCacheHitRate();
    
    const interval = setInterval(() => {
      calculateCacheHitRate();
    }, 30000); // Update every 30 seconds
    
    return () => clearInterval(interval);
  }, [trackPerformance, calculateCacheHitRate]);

  return {
    metrics,
    slowQueries,
    optimizeImage,
    optimizedQuery,
    createLazyObserver,
    clearCache,
    getDatabaseOptimizations,
    cacheStats: cacheStats.size
  };
};