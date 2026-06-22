"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import React from "react";
import { FileDropzone } from "@/components/common/file-dropzone";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { GeometryValidationIssue } from "../models/stamp-validation";

interface SvgUploadPanelProps {
  onFileSelect: (file: File) => void;
  svgFileName: string | null;
  validationIssues: readonly GeometryValidationIssue[];
  generationState: "idle" | "parsing" | "generating" | "success" | "error";
}

export function SvgUploadPanel({
  onFileSelect,
  svgFileName,
  validationIssues,
  generationState,
}: SvgUploadPanelProps) {
  const hasErrors = validationIssues.some((i) => i.severity === "error");

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>1. Upload Design</CardTitle>
        <CardDescription>
          Upload a monochrome SVG file with filled shapes. Strokes and text must
          be converted to outlines.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!svgFileName || hasErrors ? (
          <FileDropzone onFileSelect={onFileSelect} />
        ) : (
          <div className="flex items-center justify-between p-4 border rounded-lg bg-slate-50 dark:bg-slate-900">
            <div className="flex items-center space-x-3">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              <span className="font-medium text-sm truncate max-w-[200px]">
                {svgFileName}
              </span>
            </div>
            <button
              onClick={() => onFileSelect(new File([], ""))} // Hacky reset, actual reset handled in parent
              className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 underline"
            >
              Change file
            </button>
          </div>
        )}

        {validationIssues.length > 0 && (
          <div className="space-y-2 mt-4">
            {validationIssues.map((issue, idx) => (
              <Alert
                key={idx}
                variant={issue.severity === "error" ? "destructive" : "default"}
              >
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>
                  {issue.severity === "error" ? "Error" : "Warning"}
                </AlertTitle>
                <AlertDescription>{issue.message}</AlertDescription>
              </Alert>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
