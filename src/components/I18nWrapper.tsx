import { useState, useEffect, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface I18nWrapperProps {
  children: ReactNode;
}

export const I18nWrapper = ({ children }: I18nWrapperProps) => {
  const [isReady, setIsReady] = useState(false);
  const { i18n } = useTranslation();

  useEffect(() => {
    const checkIfReady = () => {
      if (i18n.isInitialized) {
        setIsReady(true);
      } else {
        // Wait for i18n to initialize
        i18n.on('initialized', () => {
          setIsReady(true);
        });
      }
    };

    checkIfReady();

    return () => {
      i18n.off('initialized');
    };
  }, [i18n]);

  if (!isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};