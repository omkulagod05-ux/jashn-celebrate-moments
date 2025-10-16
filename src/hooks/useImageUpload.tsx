import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface UploadedImage {
  file: File;
  preview: string;
  uploaded?: boolean;
  url?: string;
}

export const useImageUpload = () => {
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const addImages = (files: FileList) => {
    const newImages: UploadedImage[] = Array.from(files).map(file => ({
      file,
      preview: URL.createObjectURL(file),
      uploaded: false
    }));
    setImages(prev => [...prev, ...newImages]);
  };

  const removeImage = (index: number) => {
    setImages(prev => {
      const updated = [...prev];
      // Revoke the object URL to prevent memory leaks
      URL.revokeObjectURL(updated[index].preview);
      updated.splice(index, 1);
      return updated;
    });
  };

  const uploadImages = async (): Promise<string[]> => {
    if (images.length === 0) return [];

    setIsUploading(true);
    const uploadedUrls: string[] = [];

    try {
      for (const image of images) {
        if (!image.uploaded) {
          const fileExt = image.file.name.split('.').pop();
          const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
          const filePath = `${Date.now()}-${fileName}`;

          // const { data, error } = await supabase.storage
          //   .from('listings')
          //   .upload(filePath, image.file);

          // if (error) {
          //   console.error('Upload error:', error);
          //   throw error;
          // }

          // // Get public URL
          // const { data: urlData } = supabase.storage
          //   .from('listings')
          //   .getPublicUrl(data.path);

          // uploadedUrls.push(urlData.publicUrl);

          // // Update the image state to mark as uploaded
          // setImages(prev => prev.map(img =>
          //   img === image
          //     ? { ...img, uploaded: true, url: urlData.publicUrl }
          //     : img
          // ));
        } else if (image.url) {
          uploadedUrls.push(image.url);
        }
      }

      return uploadedUrls;
    } catch (error) {
      console.error('Error uploading images:', error);
      toast({
        title: "Error uploading images",
        description: "Please try again.",
        variant: "destructive",
      });
      throw error;
    } finally {
      setIsUploading(false);
    }
  };

  const resetImages = () => {
    // Revoke all object URLs to prevent memory leaks
    images.forEach(image => URL.revokeObjectURL(image.preview));
    setImages([]);
  };

  return {
    images,
    isUploading,
    addImages,
    removeImage,
    uploadImages,
    resetImages
  };
};