import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { InquiryCard } from "@/components/InquiryCard";
import { useInquiries } from "@/hooks/useInquiries";
import { useAuth } from "@/hooks/useAuth";
import { Search, MessageSquare, Clock, CheckCircle, XCircle } from "lucide-react";

export function InquiriesManager() {
  const { user } = useAuth();
  const { inquiries, isLoading, markAsRead, updateStatus } = useInquiries();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  if (!user) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">Please log in to view inquiries.</p>
        </CardContent>
      </Card>
    );
  }

  // Filter inquiries based on user role
  const sentInquiries = inquiries.filter(inquiry => inquiry.customer_id === user.id);
  const receivedInquiries = inquiries.filter(inquiry => inquiry.listing?.owner_id === user.id);

  // Apply search and status filters
  const filterInquiries = (inquiriesList: typeof inquiries) => {
    return inquiriesList.filter(inquiry => {
      const matchesSearch = !searchTerm || 
        inquiry.listing?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inquiry.customer_profile?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inquiry.occasion?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === "all" || inquiry.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  };

  const filteredSentInquiries = filterInquiries(sentInquiries);
  const filteredReceivedInquiries = filterInquiries(receivedInquiries);

  // Stats for received inquiries
  const newInquiries = receivedInquiries.filter(i => i.status === 'new').length;
  const totalReceived = receivedInquiries.length;

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-2 text-muted-foreground">Loading inquiries...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      {receivedInquiries.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Total Received</p>
                  <p className="text-2xl font-bold">{totalReceived}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-orange-500" />
                <div>
                  <p className="text-sm text-muted-foreground">New</p>
                  <p className="text-2xl font-bold">{newInquiries}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Contacted</p>
                  <p className="text-2xl font-bold">
                    {receivedInquiries.filter(i => i.status === 'contacted').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Booked</p>
                  <p className="text-2xl font-bold">
                    {receivedInquiries.filter(i => i.status === 'booked').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Inquiries</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search inquiries..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="contacted">Contacted</SelectItem>
                <SelectItem value="booked">Booked</SelectItem>
                <SelectItem value="declined">Declined</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Tabs defaultValue="received" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="received" className="flex items-center gap-2">
                Received
                {newInquiries > 0 && (
                  <Badge variant="destructive" className="ml-1 text-xs">
                    {newInquiries}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="sent">Sent</TabsTrigger>
            </TabsList>
            
            <TabsContent value="received" className="space-y-4">
              {filteredReceivedInquiries.length > 0 ? (
                filteredReceivedInquiries.map((inquiry) => (
                  <InquiryCard
                    key={inquiry.id}
                    inquiry={inquiry}
                    onMarkAsRead={markAsRead}
                    onUpdateStatus={updateStatus}
                  />
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  {receivedInquiries.length === 0 
                    ? "No inquiries received yet." 
                    : "No inquiries match your filters."
                  }
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="sent" className="space-y-4">
              {filteredSentInquiries.length > 0 ? (
                filteredSentInquiries.map((inquiry) => (
                  <InquiryCard
                    key={inquiry.id}
                    inquiry={inquiry}
                    onMarkAsRead={markAsRead}
                    onUpdateStatus={updateStatus}
                  />
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  {sentInquiries.length === 0 
                    ? "No inquiries sent yet." 
                    : "No inquiries match your filters."
                  }
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}