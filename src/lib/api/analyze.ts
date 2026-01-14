import { supabase } from "@/integrations/supabase/client";

export interface RiskFactor {
  category: string;
  severity: "high" | "medium" | "low";
  message: string;
  details: string;
  weight: number;
}

export interface AnalysisResult {
  riskScore: number;
  riskLevel: "safe" | "suspicious" | "fake";
  extractedText: string;
  companyName: string | null;
  jobTitle: string | null;
  salary: string | null;
  detectedIssues: RiskFactor[];
  safetyAdvice: string[];
  processingSteps: string[];
}

export interface AnalysisResponse {
  success: boolean;
  data?: AnalysisResult;
  error?: string;
  message?: string;
  processingSteps?: string[];
}

export type InputType = "image" | "pdf" | "text" | "video" | "link" | "qr";

export async function analyzeJobContent(
  inputType: InputType,
  content: string,
  fileName?: string
): Promise<AnalysisResponse> {
  try {
    const { data, error } = await supabase.functions.invoke("analyze-job", {
      body: {
        inputType,
        content,
        fileName,
      },
    });

    if (error) {
      console.error("Supabase function error:", error);
      return {
        success: false,
        error: error.message || "Failed to analyze content",
      };
    }

    return data as AnalysisResponse;
  } catch (err) {
    console.error("Analysis API error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to connect to analysis service",
    };
  }
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result);
    };
    reader.onerror = (error) => reject(error);
  });
}
