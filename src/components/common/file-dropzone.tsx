"use client";

import { UploadCloud } from "lucide-react";
import type React from "react";
import { useCallback, useState } from "react";
import { cn } from "../../lib/utils";

interface FileDropzoneProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  maxSizeMB?: number;
  className?: string;
}

export function FileDropzone({
  onFileSelect,
  accept = ".svg,.png,.jpg,.jpeg",
  maxSizeMB = 5,
  className,
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const processFile = (file: File | undefined) => {
    if (!file) return;

    setError(null);

    // Check extension
    if (accept) {
      const allowedExtensions = accept.split(",").map((ext) => ext.trim().toLowerCase());
      const fileExtension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
      
      // If accept contains extensions like ".svg", ".png"
      const isValid = allowedExtensions.some(
        (ext) => fileExtension === ext || file.name.toLowerCase().endsWith(ext)
      );

      if (!isValid) {
        setError(`Only ${accept} files are allowed`);
        return;
      }
    }

    // Check size
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File must be smaller than ${maxSizeMB}MB`);
      return;
    }

    onFileSelect(file);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      processFile(file);
    },
    [accept, maxSizeMB, onFileSelect],
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    processFile(file);
    // Reset input
    if (e.target) {
      e.target.value = "";
    }
  };

  return (
    <div className={cn("w-full", className)}>
      <label
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "flex h-48 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed bg-muted/30 transition-colors hover:bg-muted/50",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-border",
          error && "border-destructive/50 bg-destructive/5",
        )}
      >
        <div className="flex flex-col items-center justify-center px-4 pt-5 pb-6 text-center">
          <UploadCloud
            className={cn(
              "mb-3 h-10 w-10",
              error ? "text-destructive" : "text-muted-foreground",
            )}
          />
          <p className="mb-2 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Click to upload</span>{" "}
            or drag and drop
          </p>
          <p className="text-xs text-muted-foreground">
            SVG, PNG, or JPG (MAX. {maxSizeMB}MB)
          </p>
          {error && (
            <p className="text-sm font-medium text-destructive mt-2">{error}</p>
          )}
        </div>
        <input
          type="file"
          className="hidden"
          accept={accept}
          onChange={handleChange}
        />
      </label>
    </div>
  );
}
