import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface VoiceSearchProps {
  onSearch: (query: string) => void;
  isActive?: boolean;
  className?: string;
}

// Extend Window interface for speech recognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => any) | null;
  onend: ((this: SpeechRecognition, ev: Event) => any) | null;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
  isFinal: boolean;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

const VoiceSearch: React.FC<VoiceSearchProps> = ({ 
  onSearch, 
  isActive = false, 
  className = '' 
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check if speech recognition is supported
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      setIsSupported(true);
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-IN'; // Indian English
      
      recognitionInstance.onstart = () => {
        setIsListening(true);
        setTranscript('');
      };
      
      recognitionInstance.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        setTranscript(finalTranscript || interimTranscript);
        
        if (finalTranscript) {
          onSearch(finalTranscript.trim());
          setTimeout(() => setTranscript(''), 2000);
        }
      };
      
      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        
        let errorMessage = 'Voice search error occurred';
        switch (event.error) {
          case 'no-speech':
            errorMessage = 'No speech detected. Please try again.';
            break;
          case 'audio-capture':
            errorMessage = 'Microphone not accessible. Please check permissions.';
            break;
          case 'not-allowed':
            errorMessage = 'Microphone permission denied. Please enable microphone access.';
            break;
          default:
            errorMessage = `Voice search error: ${event.error}`;
        }
        
        toast({
          title: 'Voice Search Error',
          description: errorMessage,
          variant: 'destructive',
        });
      };
      
      recognitionInstance.onend = () => {
        setIsListening(false);
      };
      
      setRecognition(recognitionInstance);
    } else {
      console.warn('Speech recognition not supported in this browser');
    }
    
    return () => {
      if (recognition) {
        recognition.abort();
      }
    };
  }, [onSearch, toast]);

  const startListening = () => {
    if (recognition && !isListening) {
      try {
        recognition.start();
      } catch (error) {
        console.error('Error starting speech recognition:', error);
        toast({
          title: 'Voice Search Error',
          description: 'Could not start voice search. Please try again.',
          variant: 'destructive',
        });
      }
    }
  };

  const stopListening = () => {
    if (recognition && isListening) {
      recognition.stop();
    }
  };

  const handleToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // Text-to-speech for feedback
  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-IN';
      utterance.rate = 0.9;
      speechSynthesis.speak(utterance);
    }
  };

  if (!isSupported) {
    return null; // Don't render if not supported
  }

  return (
    <div className={`voice-search ${className}`}>
      <Button
        variant={isListening ? "default" : "outline"}
        size="sm"
        onClick={handleToggle}
        className={`transition-all duration-200 ${
          isListening 
            ? 'bg-destructive hover:bg-destructive/90 animate-pulse' 
            : 'hover:scale-105'
        }`}
        title={isListening ? 'Stop voice search' : 'Start voice search'}
      >
        {isListening ? (
          <>
            <MicOff className="w-4 h-4 mr-2" />
            Listening...
          </>
        ) : (
          <>
            <Mic className="w-4 h-4 mr-2" />
            Voice Search
          </>
        )}
      </Button>

      {/* Live transcript display */}
      {(isListening || transcript) && (
        <Card className="mt-2 animate-in slide-in-from-top duration-300">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 text-sm">
              <Volume2 className="w-4 h-4 text-primary" />
              <span className="text-muted-foreground">
                {isListening && !transcript ? (
                  'Speak now...'
                ) : transcript ? (
                  <>
                    <span className="text-foreground font-medium">"{transcript}"</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => speakText(transcript)}
                      className="ml-2 h-6 px-2"
                      title="Speak transcript"
                    >
                      <Volume2 className="w-3 h-3" />
                    </Button>
                  </>
                ) : (
                  'Processing...'
                )}
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default VoiceSearch;