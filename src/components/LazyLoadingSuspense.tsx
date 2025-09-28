import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

interface LazyLoadingSuspenseProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

const DefaultFallback = () => (
  <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
    <div className="text-center space-y-4">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-48 mx-auto" />
        <Skeleton className="h-3 w-32 mx-auto" />
      </div>
    </div>
  </div>
);

export const LazyLoadingSuspense: React.FC<LazyLoadingSuspenseProps> = ({ 
  children, 
  fallback = <DefaultFallback /> 
}) => (
  <Suspense fallback={fallback}>
    {children}
  </Suspense>
);