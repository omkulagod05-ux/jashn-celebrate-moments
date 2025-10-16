export interface MatchForm {
  occasion: string;
  date: string;
  guests: string;
  budget: string;
  city: string;
}

export interface MatchResult {
  id: string;
  title: string;
  type: string;
  city: string;
  starting_price: number;
  capacity: number;
  images: any[];
  matchPercentage: number;
  matchReasons: string[];
}



export interface RecommendedListing {
  id: string;
  title: string;
  type: string;
  city: string;
  starting_price: number;
  capacity: number;
  images: any[];
  score: number;
  reason: string;
}