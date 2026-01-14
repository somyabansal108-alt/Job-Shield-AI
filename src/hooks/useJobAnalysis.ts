import { useState, useCallback } from "react";
import { analyzeJobContent, fileToBase64, AnalysisResult, InputType } from "@/lib/api/analyze";

export interface AnalysisState {
  isAnalyzing: boolean;
  currentStep: string;
  processingSteps: string[];
  result: AnalysisResult | null;
  error: string | null;
}

export function useJobAnalysis() {
  const [state, setState] = useState<AnalysisState>({
    isAnalyzing: false,
    currentStep: "",
    processingSteps: [],
    result: null,
    error: null,
  });

  const updateStep = (step: string) => {
    setState((prev) => ({
      ...prev,
      currentStep: step,
      processingSteps: [...prev.processingSteps, step],
    }));
  };

  const analyzeFile = useCallback(async (file: File, inputType: InputType) => {
    setState({
      isAnalyzing: true,
      currentStep: "Preparing file...",
      processingSteps: ["Starting analysis..."],
      result: null,
      error: null,
    });

    try {
      updateStep("Converting file to analyzable format...");
      const base64 = await fileToBase64(file);

      updateStep("Sending to AI analysis engine...");
      const response = await analyzeJobContent(inputType, base64, file.name);

      if (!response.success) {
        throw new Error(response.error || response.message || "Analysis failed");
      }

      setState((prev) => ({
        ...prev,
        isAnalyzing: false,
        currentStep: "Complete",
        processingSteps: response.data?.processingSteps || prev.processingSteps,
        result: response.data || null,
      }));

      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error occurred";
      setState((prev) => ({
        ...prev,
        isAnalyzing: false,
        currentStep: "",
        error: errorMessage,
      }));
      throw err;
    }
  }, []);

  const analyzeText = useCallback(async (text: string) => {
    setState({
      isAnalyzing: true,
      currentStep: "Analyzing text content...",
      processingSteps: ["Starting analysis..."],
      result: null,
      error: null,
    });

    try {
      updateStep("Sending to AI analysis engine...");
      const response = await analyzeJobContent("text", text);

      if (!response.success) {
        throw new Error(response.error || response.message || "Analysis failed");
      }

      setState((prev) => ({
        ...prev,
        isAnalyzing: false,
        currentStep: "Complete",
        processingSteps: response.data?.processingSteps || prev.processingSteps,
        result: response.data || null,
      }));

      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error occurred";
      setState((prev) => ({
        ...prev,
        isAnalyzing: false,
        currentStep: "",
        error: errorMessage,
      }));
      throw err;
    }
  }, []);

  const analyzeLink = useCallback(async (url: string) => {
    setState({
      isAnalyzing: true,
      currentStep: "Fetching URL content...",
      processingSteps: ["Starting analysis..."],
      result: null,
      error: null,
    });

    try {
      updateStep("Analyzing URL content...");
      const response = await analyzeJobContent("link", url);

      if (!response.success) {
        throw new Error(response.error || response.message || "Analysis failed");
      }

      setState((prev) => ({
        ...prev,
        isAnalyzing: false,
        currentStep: "Complete",
        processingSteps: response.data?.processingSteps || prev.processingSteps,
        result: response.data || null,
      }));

      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error occurred";
      setState((prev) => ({
        ...prev,
        isAnalyzing: false,
        currentStep: "",
        error: errorMessage,
      }));
      throw err;
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      isAnalyzing: false,
      currentStep: "",
      processingSteps: [],
      result: null,
      error: null,
    });
  }, []);

  return {
    ...state,
    analyzeFile,
    analyzeText,
    analyzeLink,
    reset,
  };
}
