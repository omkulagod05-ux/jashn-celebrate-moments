import React, { useState, useEffect } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { CalendarX, Plus, Trash2, AlertCircle } from 'lucide-react';
import { format, addDays, differenceInDays } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface CalendarBlock {
  id: string;
  listing_id: string;
  start_date: string;
  end_date: string;
  reason: string;
  created_at: string;
}

interface CalendarManagementProps {
  listingId: string;
  listingTitle: string;
}

export function CalendarManagement({ listingId, listingTitle }: CalendarManagementProps) {
  const { user } = useAuth();
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [blockedDates, setBlockedDates] = useState<Date[]>([]);
  const [calendarBlocks, setCalendarBlocks] = useState<CalendarBlock[]>([]);
  const [isBlockDialogOpen, setIsBlockDialogOpen] = useState(false);
  const [blockReason, setBlockReason] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCalendarBlocks();
  }, [listingId]);

  const fetchCalendarBlocks = async () => {
    try {
      const { data, error } = await supabase
        .from('calendar_blocks')
        .select('*')
        .eq('listing_id', listingId)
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
      console.error('Error fetching calendar blocks:', error);
      toast.error('Failed to load calendar blocks');
    }
  };

  const handleDateSelect = (dates: Date[] | undefined) => {
    setSelectedDates(dates || []);
  };

  const handleBlockDates = async () => {
    if (selectedDates.length === 0) {
      toast.error('Please select dates to block');
      return;
    }

    if (!blockReason.trim()) {
      toast.error('Please provide a reason for blocking these dates');
      return;
    }

    setLoading(true);

    try {
      // Sort selected dates and create continuous blocks
      const sortedDates = [...selectedDates].sort((a, b) => a.getTime() - b.getTime());
      const blocks: { start_date: string; end_date: string; reason: string }[] = [];
      
      let currentStart = sortedDates[0];
      let currentEnd = sortedDates[0];

      for (let i = 1; i < sortedDates.length; i++) {
        const prevDate = sortedDates[i - 1];
        const currDate = sortedDates[i];
        
        // If current date is consecutive to previous date, extend the block
        if (differenceInDays(currDate, prevDate) === 1) {
          currentEnd = currDate;
        } else {
          // Save the current block and start a new one
          blocks.push({
            start_date: format(currentStart, 'yyyy-MM-dd'),
            end_date: format(currentEnd, 'yyyy-MM-dd'),
            reason: blockReason.trim()
          });
          currentStart = currDate;
          currentEnd = currDate;
        }
      }

      // Add the last block
      blocks.push({
        start_date: format(currentStart, 'yyyy-MM-dd'),
        end_date: format(currentEnd, 'yyyy-MM-dd'),
        reason: blockReason.trim()
      });

      // Insert blocks into database
      const { error } = await supabase
        .from('calendar_blocks')
        .insert(
          blocks.map(block => ({
            listing_id: listingId,
            created_by: user!.id,
            ...block
          }))
        );

      if (error) throw error;

      toast.success(`Successfully blocked ${selectedDates.length} date(s)`);
      setSelectedDates([]);
      setBlockReason('');
      setIsBlockDialogOpen(false);
      fetchCalendarBlocks();
    } catch (error) {
      console.error('Error blocking dates:', error);
      toast.error('Failed to block dates');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveBlock = async (blockId: string) => {
    try {
      const { error } = await supabase
        .from('calendar_blocks')
        .delete()
        .eq('id', blockId);

      if (error) throw error;

      toast.success('Date block removed successfully');
      fetchCalendarBlocks();
    } catch (error) {
      console.error('Error removing block:', error);
      toast.error('Failed to remove date block');
    }
  };

  const isDateBlocked = (date: Date) => {
    return blockedDates.some(blockedDate => 
      format(blockedDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarX className="h-5 w-5" />
          Calendar Management
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Manage availability for {listingTitle}
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            <div className="mb-4">
              <Dialog open={isBlockDialogOpen} onOpenChange={setIsBlockDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Block Dates
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Block Selected Dates</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="reason">Reason for blocking</Label>
                      <Textarea
                        id="reason"
                        value={blockReason}
                        onChange={(e) => setBlockReason(e.target.value)}
                        placeholder="e.g., Maintenance, Personal event, Already booked"
                        rows={3}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => setIsBlockDialogOpen(false)}
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleBlockDates}
                        disabled={loading || selectedDates.length === 0}
                        className="flex-1"
                      >
                        {loading ? 'Blocking...' : `Block ${selectedDates.length} date(s)`}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <Calendar
              mode="multiple"
              selected={selectedDates}
              onSelect={handleDateSelect}
              disabled={isDateBlocked}
              className="rounded-md border"
              modifiers={{
                blocked: blockedDates,
              }}
              modifiersStyles={{
                blocked: {
                  backgroundColor: 'hsl(var(--destructive))',
                  color: 'hsl(var(--destructive-foreground))',
                  opacity: 0.7,
                },
              }}
            />
            
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 bg-primary rounded"></div>
                <span>Selected dates</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 bg-destructive rounded"></div>
                <span>Blocked dates</span>
              </div>
            </div>
          </div>

          <div className="lg:w-80">
            <h3 className="font-semibold mb-4">Current Blocks</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {calendarBlocks.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CalendarX className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No blocked dates</p>
                </div>
              ) : (
                calendarBlocks.map((block) => (
                  <Card key={block.id} className="p-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="text-xs">
                          {format(new Date(block.start_date), 'MMM dd')} - {format(new Date(block.end_date), 'MMM dd, yyyy')}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveBlock(block.id)}
                          className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                      {block.reason && (
                        <p className="text-xs text-muted-foreground">
                          {block.reason}
                        </p>
                      )}
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>

        {selectedDates.length > 0 && (
          <div className="bg-muted/50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="h-4 w-4 text-primary" />
              <span className="font-medium text-sm">Selected Dates</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {selectedDates.length} date(s) selected. Click "Block Dates" to make them unavailable.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}