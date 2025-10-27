import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Clock, CheckCircle, XCircle } from 'lucide-react';
import { SwapRequest } from '@shared/schema';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Swaps() {
  const [activeTab, setActiveTab] = useState('my-requests');

  const { data: myRequests = [] } = useQuery<SwapRequest[]>({
    queryKey: ['/api/swap-requests/my-requests'],
  });

  const { data: incomingRequests = [] } = useQuery<SwapRequest[]>({
    queryKey: ['/api/swap-requests/incoming'],
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { icon: any; className: string }> = {
      pending: { icon: Clock, className: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400' },
      approved: { icon: CheckCircle, className: 'bg-green-500/10 text-green-600 dark:text-green-400' },
      rejected: { icon: XCircle, className: 'bg-red-500/10 text-red-600 dark:text-red-400' },
    };
    const variant = variants[status] || variants.pending;
    const Icon = variant.icon;
    return (
      <Badge className={variant.className}>
        <Icon className="h-3 w-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-medium tracking-tight">Shift Swaps</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Request and manage shift swaps with colleagues
          </p>
        </div>
        <Button data-testid="button-request-swap">
          <Plus className="mr-2 h-4 w-4" />
          Request Swap
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="my-requests" data-testid="tab-my-requests">
            My Requests ({myRequests.length})
          </TabsTrigger>
          <TabsTrigger value="incoming" data-testid="tab-incoming">
            Incoming ({incomingRequests.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="my-requests" className="space-y-4 mt-6">
          {myRequests.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No swap requests</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  You haven't requested any shift swaps yet
                </p>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Request Your First Swap
                </Button>
              </CardContent>
            </Card>
          ) : (
            myRequests.map((request) => (
              <Card key={request.id} data-testid={`card-swap-${request.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <CardTitle className="text-base font-semibold">
                      Swap Request
                    </CardTitle>
                    {getStatusBadge(request.status || 'pending')}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <p className="text-muted-foreground">
                      Requested on {new Date(request.createdAt!).toLocaleDateString()}
                    </p>
                    {request.reason && (
                      <p className="text-muted-foreground">
                        <span className="font-medium text-foreground">Reason:</span> {request.reason}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="incoming" className="space-y-4 mt-6">
          {incomingRequests.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No incoming requests</h3>
                <p className="text-sm text-muted-foreground">
                  No one has requested to swap shifts with you
                </p>
              </CardContent>
            </Card>
          ) : (
            incomingRequests.map((request) => (
              <Card key={request.id} data-testid={`card-incoming-swap-${request.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <CardTitle className="text-base font-semibold">
                      Incoming Swap Request
                    </CardTitle>
                    {getStatusBadge(request.status || 'pending')}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2 text-sm">
                      <p className="text-muted-foreground">
                        Received on {new Date(request.createdAt!).toLocaleDateString()}
                      </p>
                      {request.reason && (
                        <p className="text-muted-foreground">
                          <span className="font-medium text-foreground">Reason:</span> {request.reason}
                        </p>
                      )}
                    </div>
                    {request.status === 'pending' && (
                      <div className="flex gap-2 pt-2 border-t">
                        <Button variant="outline" className="flex-1" data-testid={`button-reject-swap-${request.id}`}>
                          <XCircle className="mr-2 h-4 w-4" />
                          Decline
                        </Button>
                        <Button className="flex-1" data-testid={`button-accept-swap-${request.id}`}>
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Accept
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
