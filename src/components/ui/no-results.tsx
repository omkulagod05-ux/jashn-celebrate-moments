import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, TrendingUp, MapPin, Tag } from 'lucide-react';

interface NoResultsProps {
  searchTerm: string;
  onClearFilters: () => void;
  suggestions?: string[];
  popularSearches?: string[];
  onSuggestionClick?: (suggestion: string) => void;
}

const NoResults: React.FC<NoResultsProps> = ({
  searchTerm,
  onClearFilters,
  suggestions = [],
  popularSearches = [],
  onSuggestionClick
}) => {
  return (
    <Card className="text-center py-12">
      <CardContent className="space-y-6">
        <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
          <Search className="w-8 h-8 text-muted-foreground" />
        </div>
        
        <div className="space-y-2">
          <h3 className="text-xl font-semibold">No results found</h3>
          {searchTerm ? (
            <p className="text-muted-foreground">
              We couldn't find any results for "{searchTerm}"
            </p>
          ) : (
            <p className="text-muted-foreground">
              No results match your current filters
            </p>
          )}
        </div>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Try:</p>
          <div className="space-y-3">
            <div>
              <p className="text-sm font-medium mb-2">• Checking your spelling</p>
              <p className="text-sm font-medium mb-2">• Using more general terms</p>
              <p className="text-sm font-medium mb-2">• Removing some filters</p>
            </div>
            
            <Button variant="outline" onClick={onClearFilters}>
              Clear all filters
            </Button>
          </div>
        </div>

        {suggestions.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-center gap-2 text-sm font-medium text-muted-foreground">
              <Tag className="w-4 h-4" />
              Similar searches
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {suggestions.slice(0, 5).map((suggestion, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="cursor-pointer hover:bg-muted"
                  onClick={() => onSuggestionClick?.(suggestion)}
                >
                  {suggestion}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {popularSearches.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-center gap-2 text-sm font-medium text-muted-foreground">
              <TrendingUp className="w-4 h-4" />
              Popular searches
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {popularSearches.slice(0, 5).map((search, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="cursor-pointer hover:bg-muted"
                  onClick={() => onSuggestionClick?.(search)}
                >
                  {search}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default NoResults;