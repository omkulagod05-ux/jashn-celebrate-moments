import React, { useState, useRef, useEffect } from 'react';
import { Search, MapPin, Building, Briefcase, Tag, Clock, TrendingUp } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface SearchSuggestion {
  id: string;
  type: 'city' | 'venue' | 'service' | 'category' | 'popular';
  value: string;
  count: number;
}

interface SearchAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  suggestions: SearchSuggestion[];
  popularSearches: string[];
  placeholder?: string;
  className?: string;
  onSelect?: (suggestion: SearchSuggestion | string) => void;
}

const SearchAutocomplete: React.FC<SearchAutocompleteProps> = ({
  value,
  onChange,
  suggestions,
  popularSearches,
  placeholder = "Search venues, services, or cities...",
  className,
  onSelect
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const allSuggestions = [
    ...suggestions,
    ...(value.length === 0 ? popularSearches.map(search => ({
      id: `popular-${search}`,
      type: 'popular' as const,
      value: search,
      count: 0
    })) : [])
  ];

  const getIconForType = (type: string) => {
    switch (type) {
      case 'city': return MapPin;
      case 'venue': return Building;
      case 'service': return Briefcase;
      case 'category': return Tag;
      case 'popular': return TrendingUp;
      default: return Search;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'city': return 'City';
      case 'venue': return 'Venue';
      case 'service': return 'Service';
      case 'category': return 'Category';
      case 'popular': return 'Popular';
      default: return '';
    }
  };

  const handleSelect = (suggestion: SearchSuggestion | string) => {
    const selectedValue = typeof suggestion === 'string' ? suggestion : suggestion.value;
    onChange(selectedValue);
    setIsOpen(false);
    setSelectedIndex(-1);
    onSelect?.(suggestion);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < allSuggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && allSuggestions[selectedIndex]) {
          handleSelect(allSuggestions[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <div className="relative">
        <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
            setSelectedIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className="pl-10"
        />
      </div>

      {isOpen && (suggestions.length > 0 || (value.length === 0 && popularSearches.length > 0)) && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-background border border-border rounded-md shadow-lg z-50 max-h-60 overflow-y-auto">
          {value.length === 0 && popularSearches.length > 0 && (
            <div className="p-3">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2">
                <Clock className="w-4 h-4" />
                Popular Searches
              </div>
              <div className="flex flex-wrap gap-1">
                {popularSearches.slice(0, 5).map((search, index) => (
                  <Badge
                    key={search}
                    variant="secondary"
                    className="cursor-pointer hover:bg-muted text-xs"
                    onClick={() => handleSelect(search)}
                  >
                    {search}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {suggestions.length > 0 && (
            <>
              {value.length === 0 && popularSearches.length > 0 && (
                <div className="border-t border-border"></div>
              )}
              <div className="py-1">
                {suggestions.map((suggestion, index) => {
                  const Icon = getIconForType(suggestion.type);
                  const isSelected = selectedIndex === index + (value.length === 0 ? popularSearches.length : 0);
                  
                  return (
                    <div
                      key={suggestion.id}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors",
                        isSelected ? "bg-muted" : "hover:bg-muted/50"
                      )}
                      onClick={() => handleSelect(suggestion)}
                    >
                      <Icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{suggestion.value}</div>
                        <div className="text-xs text-muted-foreground">
                          {getTypeLabel(suggestion.type)}
                          {suggestion.count > 0 && ` • ${suggestion.count} results`}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchAutocomplete;