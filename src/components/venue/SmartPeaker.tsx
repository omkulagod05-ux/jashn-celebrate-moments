'use client';

import React, { useState, useEffect } from 'react';
import { Mic, Loader2, Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVoiceFilters } from '@/hooks/useVoiceFilter';

interface SmartVoiceSearchProps {
  onSearch: (query: string) => void;
  onFilterChange: (key: string, value: any) => void;
  sendVoiceToFront? : (value:string) => void
}

const examplePrompts = [
  "Find a hall in Mumbai under ₹5000 for 500 people on 25 Sept 2025",
  "Show me venues in Pune for 300 guests below ₹20,000",
  "Search party halls in Delhi above ₹50,000 for 200 people",
  "Wedding venue in Bangalore for 400 people under ₹1 lakh",
  "Birthday event in Hyderabad on 15 November 2025 under ₹10,000"
];

const SmartVoiceSearch: React.FC<SmartVoiceSearchProps> = ({ onSearch, onFilterChange,sendVoiceToFront }) => {
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [visibleTranscript, setVisibleTranscript] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const { listening, transcript, startListening, stopListening } = useVoiceFilters((data) => {
    if (data.city) onFilterChange('city', data.city);
    if (data.capacity) onFilterChange('capacity', data.capacity);
    if (data.budget) onFilterChange('budget', data.budget);
    if (data.date) onFilterChange('date', data.date);

    if (data.city || data.budget || data.capacity || data.date) {
      onSearch(`${data.city ?? ''} ${data.capacity ?? ''} ${data.budget ?? ''} ${data.date ?? ''}`);
    }
  });

  
  // Update live transcript while speaking
  useEffect(() => {
    if (listening && transcript) {
      setVisibleTranscript(transcript);
    }
  }, [transcript, listening]);

  // Hide transcript after few seconds when done
  useEffect(() => {
    if (!listening && visibleTranscript) {
        setQuery(transcript)
      const timeout = setTimeout(() => setVisibleTranscript(''), 5000);
      return () => clearTimeout(timeout);
    }
  }, [listening, visibleTranscript]);

  useEffect(() => {
    setShowSuggestions(query.length > 2);
  }, [query]);


  return (
    <div className="relative w-full max-w-3xl mx-auto">
      {/* Search Input */}
      <div className="flex items-center gap-2 bg-white border rounded-full px-4 py-2 shadow-sm">
        <Search className="w-5 h-5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search venues or services..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 outline-none bg-transparent text-sm"
        />

        {/* Mic button */}
        <button
          onClick={listening ? stopListening : startListening}
          className={`p-2 rounded-full transition-all duration-200 ${
            listening ? 'bg-red-500 text-white animate-pulse' : 'hover:bg-muted'
          }`}
        >
          {listening ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mic className="w-4 h-4" />}
        </button>
      </div>

      {/* Autocomplete Suggestions */}
      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            className="absolute left-0 right-0 mt-2 bg-white border rounded-xl shadow-lg z-10 p-3"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
          >
            <p className="text-xs text-muted-foreground mb-2">Suggestions:</p>
            <div className="space-y-1">
              {examplePrompts.map((suggestion, idx) => (
                <div
                  key={idx}
                  className="text-sm text-muted-foreground hover:text-foreground hover:bg-muted/40 cursor-pointer rounded-md px-2 py-1"
                  onClick={() => {
                    setQuery(suggestion);
                    onSearch(suggestion);
                    setShowSuggestions(false);
                  }}
                >
                  {suggestion}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voice Popup */}
      <AnimatePresence>
        {(listening || visibleTranscript) && (
          <motion.div
            className="absolute left-1/2 -translate-x-1/2 mt-4 w-full max-w-md bg-gradient-to-r from-orange-100 to-pink-100 text-center text-sm text-warm-maroon rounded-xl shadow-lg p-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            {listening ? (
              <>
                <p className="font-medium">🎤 Listening...</p>
                <p className="text-xs mt-1 text-muted-foreground">
                  Say something like: “Find a hall in Mumbai under ₹5000 for 500 people on 25 Sept 2025”
                </p>
              </>
            ) : (
              <p className="font-medium">✅ Done Listening</p>
            )}

            {/* Editable Transcript */}
            {visibleTranscript && (
              <motion.div
                key={visibleTranscript}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-3 px-3 py-2 bg-white rounded-md shadow-inner border text-sm relative"
              >
                {isEditing ? (
                  <input
                    autoFocus
                    value={visibleTranscript}
                    onChange={(e) => setVisibleTranscript(e.target.value)}
                    onBlur={() => setIsEditing(false)}
                    className="w-full outline-none bg-transparent"
                  />
                ) : (
                  <p
                    className="italic cursor-text text-foreground"
                    onClick={() => setIsEditing(true)}
                  >
                    “{visibleTranscript}”
                  </p>
                )}

                <button
                  onClick={() => setVisibleTranscript('')}
                  className="absolute right-2 top-2 text-gray-400 hover:text-red-500 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SmartVoiceSearch;
