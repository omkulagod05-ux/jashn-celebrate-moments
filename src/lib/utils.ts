import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}



export function getCategoryName(value: string): string {
  if (!value) return "";

  // Attempt to parse JSON safely
  try {
    const parsed = JSON.parse(value);

    // If parsed is an object with title → return title
    if (parsed && typeof parsed === "object" && parsed.title) {
      return parsed.title;
    }
  } catch {
    // If JSON.parse fails, just ignore because it means value was normal string
  }

  // If not JSON or no title → return original string
  return value;
}
