import { useState, useEffect, useMemo } from 'react';
import Fuse from 'fuse.js';
import { supabase } from '@/integrations/supabase/client';

interface UseAdvancedSearchProps {
  data: any[];
  searchKeys: string[];
  threshold?: number;
  includeScore?: boolean;
}

interface SearchSuggestion {
  id: string;
  type: 'city' | 'venue' | 'service' | 'category';
  value: string;
  count: number;
}

export const useAdvancedSearch = ({ 
  data, 
  searchKeys, 
  threshold = 0.3,
  includeScore = true 
}: UseAdvancedSearchProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [popularSearches, setPopularSearches] = useState<string[]>([]);

  // Initialize Fuse.js with fuzzy search configuration
  const fuse = useMemo(() => {
    const options = {
      keys: searchKeys,
      threshold,
      includeScore,
      includeMatches: true,
      minMatchCharLength: 2,
      ignoreLocation: true,
    };
    return new Fuse(data, options);
  }, [data, searchKeys, threshold, includeScore]);

  // Fuzzy search function
  const search = (query: string) => {
    if (!query.trim()) return data;
    
    const results = fuse.search(query);
    return results.map(result => ({
      ...result.item,
      searchScore: result.score,
      matches: result.matches
    }));
  };

  // Generate search suggestions
  const generateSuggestions = async (query: string) => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    const suggestions: SearchSuggestion[] = [];
    
    // City suggestions
    const cities = [...new Set(data.map(item => item.city).filter(Boolean))];
    const matchingCities = cities.filter(city => 
      city.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 3);
    
    matchingCities.forEach(city => {
      const count = data.filter(item => item.city === city).length;
      suggestions.push({
        id: `city-${city}`,
        type: 'city',
        value: city,
        count
      });
    });

    // Title suggestions
    const matchingTitles = data.filter(item => 
      item.title?.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 3);
    
    matchingTitles.forEach(item => {
      suggestions.push({
        id: `${item.type}-${item.id}`,
        type: item.type === 'venue' ? 'venue' : 'service',
        value: item.title,
        count: 1
      });
    });

    // Category suggestions (for services)
    const categories = [...new Set(data.map(item => item.category).filter(Boolean))];
    const matchingCategories = categories.filter(category => 
      category.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 2);
    
    matchingCategories.forEach(category => {
      const count = data.filter(item => item.category === category).length;
      suggestions.push({
        id: `category-${category}`,
        type: 'category',
        value: category,
        count
      });
    });

    setSuggestions(suggestions);
  };

  // Track search analytics
  const trackSearch = async (query: string, results: any[]) => {
    try {
      await supabase.from('analytics_events').insert({
        event_type: 'search',
        meta: {
          query,
          results_count: results.length,
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error('Error tracking search:', error);
    }
  };

  // Fetch popular searches
  const fetchPopularSearches = async () => {
    try {
      const { data: searches } = await supabase
        .from('analytics_events')
        .select('meta')
        .eq('event_type', 'search')
        .order('created_at', { ascending: false })
        .limit(100);

      if (searches) {
        const queryMap = new Map();
        searches.forEach(search => {
          const meta = search.meta as any;
          const query = meta?.query;
          if (query && typeof query === 'string' && query.length > 2) {
            queryMap.set(query, (queryMap.get(query) || 0) + 1);
          }
        });

        const popular = Array.from(queryMap.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([query]) => query);

        setPopularSearches(popular);
      }
    } catch (error) {
      console.error('Error fetching popular searches:', error);
    }
  };

  useEffect(() => {
    fetchPopularSearches();
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      generateSuggestions(searchTerm);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, data]);

  return {
    searchTerm,
    setSearchTerm,
    search,
    suggestions,
    popularSearches,
    trackSearch
  };
};