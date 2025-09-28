import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useSecurityManager } from "@/hooks/useSecurityManager";
import { useAuth } from "@/hooks/useAuth";
import { Shield, AlertTriangle, Clock, Lock, Eye, RefreshCw } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export const SecurityDashboard = () => {
  const { profile } = useAuth();
  const { 
    securityEvents, 
    fetchSecurityEvents, 
    refreshAdminSession, 
    passwordPolicy,
    loading 
  } = useSecurityManager();

  const [criticalEvents, setCriticalEvents] = useState(0);
  const [highSeverityEvents, setHighSeverityEvents] = useState(0);

  useEffect(() => {
    if (profile?.role === 'admin') {
      fetchSecurityEvents();
    }
  }, [profile]);

  useEffect(() => {
    const critical = securityEvents.filter(e => e.severity === 'critical').length;
    const high = securityEvents.filter(e => e.severity === 'high').length;
    
    setCriticalEvents(critical);
    setHighSeverityEvents(high);
  }, [securityEvents]);

  if (profile?.role !== 'admin') {
    return (
      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          Access denied. This security dashboard is only available to administrators.
        </AlertDescription>
      </Alert>
    );
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'failed_login': return <AlertTriangle className="h-4 w-4" />;
      case 'admin_action': return <Shield className="h-4 w-4" />;
      case 'session_timeout': return <Clock className="h-4 w-4" />;
      case 'password_change': return <Lock className="h-4 w-4" />;
      default: return <Eye className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Security Dashboard</h2>
          <p className="text-muted-foreground">
            Monitor security events and manage platform security
          </p>
        </div>
        <Button onClick={refreshAdminSession} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh Session
        </Button>
      </div>

      {/* Security Overview Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Events</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{criticalEvents}</div>
            <p className="text-xs text-muted-foreground">
              Require immediate attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Severity</CardTitle>
            <Shield className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{highSeverityEvents}</div>
            <p className="text-xs text-muted-foreground">
              Security incidents today
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{securityEvents.length}</div>
            <p className="text-xs text-muted-foreground">
              In the last 7 days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Password Policy</CardTitle>
            <Lock className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Active</div>
            <p className="text-xs text-muted-foreground">
              Enhanced security enabled
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="events" className="space-y-4">
        <TabsList>
          <TabsTrigger value="events">Security Events</TabsTrigger>
          <TabsTrigger value="policies">Security Policies</TabsTrigger>
        </TabsList>

        <TabsContent value="events" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Security Events</CardTitle>
              <CardDescription>
                Monitor system security events and potential threats
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center p-8">
                  <RefreshCw className="h-6 w-6 animate-spin" />
                </div>
              ) : securityEvents.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No security events recorded yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {securityEvents.slice(0, 20).map((event) => (
                    <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        {getEventIcon(event.event_type)}
                        <div>
                          <p className="font-medium">{event.event_type.replace('_', ' ').toUpperCase()}</p>
                          <p className="text-sm text-muted-foreground">
                            User ID: {event.user_id.slice(0, 8)}...
                          </p>
                          {event.ip_address && (
                            <p className="text-xs text-muted-foreground">
                              IP: {event.ip_address}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="text-right space-y-2">
                        <Badge variant={getSeverityColor(event.severity) as any}>
                          {event.severity.toUpperCase()}
                        </Badge>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(event.created_at), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="policies" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Password Policy</CardTitle>
              <CardDescription>
                Current password requirements for enhanced security
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <p className="font-medium">Minimum Length</p>
                  <p className="text-sm text-muted-foreground">
                    {passwordPolicy.minLength} characters
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="font-medium">Character Requirements</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline">Uppercase</Badge>
                    <Badge variant="outline">Lowercase</Badge>
                    <Badge variant="outline">Numbers</Badge>
                    <Badge variant="outline">Special Characters</Badge>
                  </div>
                </div>
              </div>
              
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription>
                  Strong password policies are enforced to protect against common attack vectors.
                  Passwords are validated against known breach databases and common patterns.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Session Management</CardTitle>
              <CardDescription>
                Admin session security and timeout policies
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Admin Session Timeout</p>
                    <p className="text-sm text-muted-foreground">
                      Automatic logout after inactivity
                    </p>
                  </div>
                  <Badge variant="outline">30 minutes</Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Session Tracking</p>
                    <p className="text-sm text-muted-foreground">
                      Monitor admin activity and sessions
                    </p>
                  </div>
                  <Badge variant="outline">Enabled</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};