"use client";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useUniversalPopup } from "@/hooks/useUniversalPopup";

export function UniversalPopup() {
  const { isOpen, closePopup, content } = useUniversalPopup();

  return (
    <Dialog open={isOpen} onOpenChange={closePopup}>
      <DialogContent className="max-w-md">
        {content}
      </DialogContent>
    </Dialog>
  );
}

export default UniversalPopup;