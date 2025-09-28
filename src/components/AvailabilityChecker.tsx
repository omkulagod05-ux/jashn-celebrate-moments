import React, { useState, useEffect } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarCheck, CalendarX, Info } from 'lucide-react';
import { format, addDays, differenceInDays, isAfter, isBefore, startOfDay } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';

interface AvailabilityCheckerProps {
  listingId: string;
  onDateSelect?: (date: Date | undefined) => void;
  selectedDate?: Date;
  className?: string;
}

interface CalendarBlock {
  id: string;
  start_date: string;
  end_date: string;
  reason: string;
}

export function AvailabilityChecker({ 
  listingId, 
  onDateSelect, 
  selectedDate,
  className 
}: AvailabilityCheckerProps) {
  const [blockedDates, setBlockedDates] = useState<Date[]>([]);
  const [calendarBlocks, setCalendarBlocks] = useState<CalendarBlock[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAvailability();
  }, [listingId]);

  const fetchAvailability = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('calendar_blocks')
        .select('id, start_date, end_date, reason')
        .eq('listing_id', listingId)
        .gte('end_date', format(new Date(), 'yyyy-MM-dd'))
        .order('start_date', { ascending: true });

      if (error) throw error;

      setCalendarBlocks(data || []);
      
      // Convert blocked date ranges to individual dates
      const blocked: Date[] = [];
      data?.forEach(block => {
        const start = new Date(block.start_date);
        const end = new Date(block.end_date);
        const days = differenceInDays(end, start) + 1;
        
        for (let i = 0; i < days; i++) {
          blocked.push(addDays(start, i));
        }
      });
      
      setBlockedDates(blocked);
    } catch (error) {
      console.error('Error fetching availability:', error);
    } finally {
      setLoading(false);
    }
  };

  const isDateBlocked = (date: Date) => {
    return blockedDates.some(blockedDate => 
      format(blockedDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
    );
  };

  const isDateAvailable = (date: Date) => {
    const today = startOfDay(new Date());
    return isAfter(date, today) && !isDateBlocked(date);
  };

  const getDateStatus = (date: Date) => {
    if (isBefore(date, startOfDay(new Date()))) {
      return 'past';
    }
    if (isDateBlocked(date)) {
      return 'blocked';
    }
    return 'available';
  };

  const getBlockReason = (date: Date) => {
    const block = calendarBlocks.find(block => {
      const start = new Date(block.start_date);
      const end = new Date(block.end_date);
      return date >= start && date <= end;
    });
    return block?.reason;
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarCheck className="h-5 w-5" />
          Check Availability
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={onDateSelect}
          disabled={(date) => !isDateAvailable(date)}
          className="rounded-md border"
          modifiers={{
            blocked: blockedDates,
            available: (date) => getDateStatus(date) === 'available',
          }}
          modifiersStyles={{
            blocked: {
              backgroundColor: 'hsl(var(--destructive))',
              color: 'hsl(var(--destructive-foreground))',
              opacity: 0.7,
            },
            available: {
              backgroundColor: 'hsl(var(--primary) / 0.1)',
            },
          }}
        />

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 bg-primary/20 rounded"></div>
            <span>Available dates</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 bg-destructive rounded"></div>
            <span>Blocked dates</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 bg-muted rounded"></div>
            <span>Past dates</span>
          </div>
        </div>

        {selectedDate && (
          <div className="p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Info className="h-4 w-4 text-primary" />
              <span className="font-medium text-sm">Selected Date</span>
            </div>
            <p className="text-sm mb-2">
              {format(selectedDate, 'EEEE, MMMM dd, yyyy')}
            </p>
            {getDateStatus(selectedDate) === 'available' ? (
              <Badge variant="secondary" className="bg-green-100 text-green-700">
                <CalendarCheck className="h-3 w-3 mr-1" />
                Available
              </Badge>
            ) : (
              <div className="space-y-1">
                <Badge variant="destructive">
                  <CalendarX className="h-3 w-3 mr-1" />
                  Not Available
                </Badge>
                {getBlockReason(selectedDate) && (
                  <p className="text-xs text-muted-foreground">
                    Reason: {getBlockReason(selectedDate)}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {calendarBlocks.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium text-sm">Upcoming Blocked Periods</h4>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {calendarBlocks.slice(0, 5).map((block) => (
                <div key={block.id} className="text-xs p-2 bg-muted/30 rounded">
                  <div className="font-medium">
                    {format(new Date(block.start_date), 'MMM dd')} - {format(new Date(block.end_date), 'MMM dd')}
                  </div>
                  {block.reason && (
                    <div className="text-muted-foreground">{block.reason}</div>
                  )}
                </div>
              ))}
              {calendarBlocks.length > 5 && (
                <div className="text-xs text-muted-foreground text-center py-1">
                  +{calendarBlocks.length - 5} more blocked periods
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}