// hooks/useVoiceFilters.ts
import { useState, useEffect } from "react";

export const useVoiceFilters = (onExtractedFilters: (data: any) => void) => {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");

  useEffect(() => {
    if (!("webkitSpeechRecognition" in window)) {
      console.warn("Speech Recognition not supported");
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-IN";

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);
      const filters = extractFilters(text);
      onExtractedFilters(filters);
    };

    if (listening) recognition.start();

    return () => recognition.stop();
  }, [listening]);

  const startListening = () => setListening(true);
  const stopListening = () => setListening(false);

  return { listening, transcript, startListening, stopListening };
};

// Simple keyword extraction
function extractFilters(text: string) {
  const lower = text.toLowerCase();

  const cityMatch = lower.match(/\b(mumbai|pune|delhi|bangalore|hyderabad)\b/);
  const budgetMatch = lower.match(/under\s?(\d+)/) || lower.match(/below\s?(\d+)/) || lower.match(/above\s?(\d+)/);
  const capacityMatch = lower.match(/(\d+)\s?(people|guests|persons)/);
  const dateMatch = lower.match(/(\d{1,2}\s?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s?\d{4})/);

  return {
    city: cityMatch ? cityMatch[0] : "",
    budget: budgetMatch ? budgetMatch[1] : "",
    capacity: capacityMatch ? capacityMatch[1] : "",
    date: dateMatch ? dateMatch[0] : "",
  };
}
