"use client";
import { createContext, useContext, useState, ReactNode } from "react";

interface PopupContextType {
  isOpen: boolean;
  content: ReactNode | null;
  openPopup: (content: ReactNode) => void;
  closePopup: () => void;
}

const PopupContext = createContext<PopupContextType | undefined>(undefined);

export const PopupProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState<ReactNode | null>(null);

  const openPopup = (newContent: ReactNode) => {
    setContent(newContent);
    setIsOpen(true);
  };

  const closePopup = () => {
    setIsOpen(false);
    setContent(null);
  };

  return (
    <PopupContext.Provider value={{ isOpen, content, openPopup, closePopup }}>
      {children}
    </PopupContext.Provider>
  );
};

export const useUniversalPopup = () => {
  const context = useContext(PopupContext);
  if (!context) {
    throw new Error("useUniversalPopup must be used within a PopupProvider");
  }
  return context;
};
