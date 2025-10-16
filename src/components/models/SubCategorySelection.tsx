"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface SubCategorySelectionPopupProps {
  categoryTitle: string;
  subCategories: string[];
  onClose: () => void;
  onConfirm: (selected: string[]) => void;
}

export function SubCategorySelectionPopup({
  categoryTitle,
  subCategories,
  onClose,
  onConfirm,
}: SubCategorySelectionPopupProps) {
  const [selected, setSelected] = useState<string[]>([]);

  const toggleSelection = (item: string) => {
    setSelected(prev =>
      prev.includes(item)
        ? prev.filter(s => s !== item)
        : [...prev, item]
    );
  };

  return (
    <div className="p-6 bg-white rounded-2xl shadow-xl max-w-md mx-auto w-full relative">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">{categoryTitle}</h2>
        <Button variant="ghost" onClick={onClose} className="text-gray-500">
          ✕
        </Button>
      </div>

      {/* Selected count */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {selected.map(item => (
            <Badge key={item} variant="secondary">
              {item}
            </Badge>
          ))}
        </div>
      )}

      {/* Subcategory options */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        {subCategories.map(sub => {
          const isSelected = selected.includes(sub);
          return (
            <button
              key={sub}
              onClick={() => toggleSelection(sub)}
              className={`p-2 rounded-lg border text-sm transition-all ${
                isSelected
                  ? "bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-md"
                  : "border-gray-300 text-gray-700 hover:bg-gray-100"
              }`}
            >
              {sub}
            </button>
          );
        })}
      </div>

      {/* Footer buttons */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={() => onConfirm(selected)}>Confirm</Button>
      </div>
    </div>
  );
}
