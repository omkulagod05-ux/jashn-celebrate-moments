import { useEffect } from 'react';
import { useAdmin } from '@/hooks/useAdmin';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Activity, CheckCircle, XCircle, User, Clock } from 'lucide-react';
import { format } from 'date-fns';

export const AdminActivityLog = () => {
  const { adminActions, fetchAdminActions } = useAdmin();

  useEffect(() => {
    fetchAdminActions();
  }, []);

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case 'status_change':
        return <CheckCircle className="h-4 w-4" />;
      case 'user_action':
        return <User className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getActionBadge = (actionType: string, details: any) => {
    if (actionType === 'status_change') {
      if (details.new_status === 'published') {
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      } else if (details.new_status === 'rejected') {
        return <Badge variant="destructive">Rejected</Badge>;
      }
    }
    return <Badge variant="outline">{actionType}</Badge>;
  };

  const getActionDescription = (action: any) => {
    if (action.action_type === 'status_change') {
      const { details } = action;
      if (details.new_status === 'published') {
        return `Approved listing "${details.title}"`;
      } else if (details.new_status === 'rejected') {
        return `Rejected listing "${details.title}"`;
      }
    }
    return `Performed ${action.action_type} on ${action.target_type}`;
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Activity Log</h2>
        <Badge variant="secondary">{adminActions.length} recent actions</Badge>
      </div>

      {adminActions.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No activity yet</h3>
            <p className="text-muted-foreground">Admin actions will appear here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {adminActions.map((action) => (
            <Card key={action.id}>
              <CardContent className="p-4">
                <div className="flex items-start space-x-4">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>{getInitials(action.admin_name)}</AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-medium text-foreground">
                        {action.admin_name}
                      </span>
                      {getActionBadge(action.action_type, action.details)}
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-2">
                      {getActionDescription(action)}
                    </p>
                    
                    <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                      <div className="flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        <span>{format(new Date(action.created_at), 'MMM d, yyyy • HH:mm')}</span>
                      </div>
                      
                      <div className="flex items-center">
                        {getActionIcon(action.action_type)}
                        <span className="ml-1 capitalize">{action.target_type}</span>
                      </div>
                    </div>
                    
                    {/* Show additional details for status changes */}
                    {action.action_type === 'status_change' && action.details && (
                      <div className="mt-3 p-3 bg-muted rounded-lg">
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="font-medium">Previous Status:</span>
                            <Badge variant="outline" className="ml-2 text-xs">
                              {action.details.old_status}
                            </Badge>
                          </div>
                          <div>
                            <span className="font-medium">New Status:</span>
                            <Badge variant="outline" className="ml-2 text-xs">
                              {action.details.new_status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};