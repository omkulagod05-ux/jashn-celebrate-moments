import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { InquiryCard } from "@/components/InquiryCard";
import { ChatInterface } from "@/components/ChatInterface";
import { useInquiries } from "@/hooks/useInquiries";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { Search, MessageSquare, Clock, CheckCircle, XCircle, Phone } from "lucide-react";

export function InquiriesManager() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { inquiries, isLoading, markAsRead, updateStatus } = useInquiries();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedInquiry, setSelectedInquiry] = useState<string | null>(null);

  if (!user) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">{t('inquiries.loginRequired', 'Please log in to view inquiries.')}</p>
        </CardContent>
      </Card>
    );
  }

  // Filter inquiries based on user role
  const sentInquiries = inquiries.filter(inquiry => inquiry.customer_id === user.id);
  const receivedInquiries = inquiries.filter(inquiry => inquiry.listing?.owner_id === user.id);

  // Filter function for search and status
  const filterInquiries = (inquiriesList: typeof inquiries) => {
    return inquiriesList.filter(inquiry => {
      const matchesSearch = !searchTerm || 
        inquiry.listing?.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inquiry.customer_profile?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inquiry.occasion?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || inquiry.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  };

  const filteredSentInquiries = filterInquiries(sentInquiries);
  const filteredReceivedInquiries = filterInquiries(receivedInquiries);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">{t('common.loading', 'Loading inquiries...')}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">{t('inquiries.title', 'Manage Inquiries')}</h1>
      
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
              <div className="ml-2">
                <p className="text-sm font-medium leading-none">{t('inquiries.totalReceived', 'Total Received')}</p>
                <p className="text-2xl font-bold">{receivedInquiries.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Clock className="h-4 w-4 text-blue-500" />
              <div className="ml-2">
                <p className="text-sm font-medium leading-none">{t('inquiries.new', 'New')}</p>
                <p className="text-2xl font-bold text-blue-500">
                  {receivedInquiries.filter(i => i.status === 'new').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Phone className="h-4 w-4 text-yellow-500" />
              <div className="ml-2">
                <p className="text-sm font-medium leading-none">{t('inquiries.contacted', 'Contacted')}</p>
                <p className="text-2xl font-bold text-yellow-500">
                  {receivedInquiries.filter(i => i.status === 'contacted').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <div className="ml-2">
                <p className="text-sm font-medium leading-none">{t('inquiries.booked', 'Booked')}</p>
                <p className="text-2xl font-bold text-green-500">
                  {receivedInquiries.filter(i => i.status === 'booked').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder={t('inquiries.searchPlaceholder', 'Search inquiries...')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder={t('inquiries.filterByStatus', 'Filter by status')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('inquiries.allStatuses', 'All Statuses')}</SelectItem>
                <SelectItem value="new">{t('inquiries.new', 'New')}</SelectItem>
                <SelectItem value="contacted">{t('inquiries.contacted', 'Contacted')}</SelectItem>
                <SelectItem value="booked">{t('inquiries.booked', 'Booked')}</SelectItem>
                <SelectItem value="declined">{t('inquiries.declined', 'Declined')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Inquiries Tabs */}
      <Card>
        <Tabs defaultValue="received" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="received">
              {t('inquiries.received', 'Received')} ({filteredReceivedInquiries.length})
            </TabsTrigger>
            <TabsTrigger value="sent">
              {t('inquiries.sent', 'Sent')} ({filteredSentInquiries.length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="received" className="mt-6">
            {filteredReceivedInquiries.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>
                  {searchTerm || statusFilter !== 'all' 
                    ? t('inquiries.noMatches', 'No inquiries match your filters') 
                    : t('inquiries.noReceived', 'No inquiries received yet')
                  }
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReceivedInquiries.map((inquiry) => (
                  <InquiryCard
                    key={inquiry.id}
                    inquiry={inquiry}
                    onMarkAsRead={markAsRead}
                    onUpdateStatus={updateStatus}
                    onOpenChat={() => setSelectedInquiry(inquiry.id)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="sent" className="mt-6">
            {filteredSentInquiries.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>
                  {searchTerm || statusFilter !== 'all' 
                    ? t('inquiries.noMatches', 'No inquiries match your filters') 
                    : t('inquiries.noSent', 'No inquiries sent yet')
                  }
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredSentInquiries.map((inquiry) => (
                  <InquiryCard
                    key={inquiry.id}
                    inquiry={inquiry}
                    onMarkAsRead={markAsRead}
                    onUpdateStatus={updateStatus}
                    onOpenChat={() => setSelectedInquiry(inquiry.id)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </Card>
      
      {/* Chat Interface Modal */}
      {selectedInquiry && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-background rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="text-lg font-semibold">{t('chat.title', 'Chat')}</h3>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setSelectedInquiry(null)}
              >
                ×
              </Button>
            </div>
            <ChatInterface inquiryId={selectedInquiry} className="border-0 rounded-none" />
          </div>
        </div>
      )}
    </div>
  );
}