"use client";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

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
  const [search, setSearch] = useState("");

  const toggleSelection = (item: string) => {
    setSelected(prev =>
      prev.includes(item)
        ? prev.filter(s => s !== item)
        : [...prev, item]
    );
  };

  const filtered = useMemo(() => {
    return subCategories.filter(sub =>
      sub.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, subCategories]);

  const canAddNew = search.trim() !== "" && !subCategories.includes(search.trim());

  const addNewAndSelect = () => {
    const newItem = search.trim();
    if (!newItem) return;
    setSelected(prev => [...prev, newItem]);
    setSearch(""); // clear input
  };

  return (
    <div className="md:p-6 rounded-2xl max-w-md mx-auto w-full relative">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">{categoryTitle}</h2>
      </div>

      {/* Search Input */}
      <input
        type="text"
        placeholder="Search or create new..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-4 w-full px-3 py-3 border border-gray-300 outline-none  rounded-lg text-sm 
             "
      />

      {/* <input type="text" placeholder="Search or create new...." className="bor" /> */}

      {/* Show "Add new" option */}
      {canAddNew && search.length > 1 && (
        <Button
          variant="outline"
          className="w-full mb-3 border-dashed"
          onClick={addNewAndSelect}
        >
          + Add & Select "{search.trim()}"
        </Button>
      )}

      {/* Selected badges */}
      {selected.length > 0 && (
        <div className="flex md:w-80 w-[300px] gap-2 mb-3 overflow-x-auto no-scrollbar py-1">
          {[...selected].reverse().map(item => (
            <Badge
              key={item}
              variant="secondary"
              className="whitespace-nowrap flex-shrink-0"
            >
              {item}
            </Badge>
          ))}
        </div>
      )}


      {/* Subcategory options */}
      <div className="grid grid-cols-2 gap-3 mb-5 max-h-60 overflow-y-auto">
        {filtered.map(sub => {
          const isSelected = selected.includes(sub);
          return (
            <button
              key={sub}
              onClick={() => toggleSelection(sub)}
              className={`p-2 rounded-lg border text-sm transition-all ${isSelected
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
