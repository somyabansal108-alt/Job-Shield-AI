import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useJobAnalysis } from "@/hooks/useJobAnalysis";
import {
  Image,
  FileText,
  MessageSquare,
  Video,
  Link as LinkIcon,
  QrCode,
  Upload,
  X,
  Loader2,
  Scan,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner";

type ScanType = "image" | "pdf" | "text" | "video" | "link" | "qr";

const scanTabs: { type: ScanType; icon: React.ComponentType<any>; label: string; description: string }[] = [
  { type: "image", icon: Image, label: "Image", description: "Screenshots & Posters" },
  { type: "pdf", icon: FileText, label: "PDF", description: "Offer Letters" },
  { type: "text", icon: MessageSquare, label: "Message", description: "WhatsApp & Telegram" },
  { type: "video", icon: Video, label: "Video", description: "Reels & Shorts" },
  { type: "link", icon: LinkIcon, label: "Job Link", description: "URLs & Forms" },
  { type: "qr", icon: QrCode, label: "QR Code", description: "UPI & Registration" },
];

const ScanPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<ScanType>("image");
  const [files, setFiles] = useState<File[]>([]);
  const [textInput, setTextInput] = useState("");
  const [linkInput, setLinkInput] = useState("");
  
  const {
    isAnalyzing,
    currentStep,
    processingSteps,
    analyzeFile,
    analyzeText,
    analyzeLink,
    reset,
  } = useJobAnalysis();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(acceptedFiles);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: activeTab === "image" 
      ? { "image/*": [] }
      : activeTab === "pdf" 
      ? { "application/pdf": [] }
      : activeTab === "video"
      ? { "video/*": [] }
      : activeTab === "qr"
      ? { "image/*": [] }
      : undefined,
    maxFiles: 1,
  });

  const handleAnalyze = async () => {
    if (activeTab === "text" && !textInput.trim()) {
      toast.error("Please enter a message to analyze");
      return;
    }
    if (activeTab === "link" && !linkInput.trim()) {
      toast.error("Please enter a job link to analyze");
      return;
    }
    if ((activeTab === "image" || activeTab === "pdf" || activeTab === "video" || activeTab === "qr") && files.length === 0) {
      toast.error("Please upload a file to analyze");
      return;
    }

    try {
      let result;
      
      if (activeTab === "text") {
        result = await analyzeText(textInput);
      } else if (activeTab === "link") {
        result = await analyzeLink(linkInput);
      } else {
        result = await analyzeFile(files[0], activeTab);
      }

      if (result) {
        // Navigate to result page with data
        navigate("/result", { state: { analysisResult: result } });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Analysis failed";
      toast.error(message);
    }
  };

  const clearFiles = () => {
    setFiles([]);
  };

  const renderProcessingOverlay = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center"
    >
      <div className="glass-card p-8 max-w-md w-full mx-4">
        <div className="text-center mb-6">
          <div className="relative w-20 h-20 mx-auto mb-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border-4 border-primary/30 rounded-full"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              className="absolute inset-2 border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent rounded-full"
            />
            <Scan className="absolute inset-0 m-auto h-8 w-8 text-primary" />
          </div>
          <h3 className="font-display text-xl font-semibold mb-2">Analyzing...</h3>
          <p className="text-sm text-muted-foreground">{currentStep}</p>
        </div>
        
        <div className="space-y-2">
          {processingSteps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-2 text-sm"
            >
              <CheckCircle className="h-4 w-4 text-success flex-shrink-0" />
              <span className="text-muted-foreground">{step}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );

  const renderUploadZone = () => (
    <div
      {...getRootProps()}
      className={`upload-zone min-h-[250px] cursor-pointer ${isDragActive ? "active" : ""}`}
    >
      <input {...getInputProps()} />
      
      {files.length > 0 ? (
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-xl">
            <FileText className="h-8 w-8 text-primary" />
            <div className="text-left">
              <p className="font-medium truncate max-w-[200px]">{files[0].name}</p>
              <p className="text-sm text-muted-foreground">
                {(files[0].size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                clearFiles();
              }}
              className="p-1 hover:bg-muted rounded-full transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="text-sm text-muted-foreground">Click or drag to replace</p>
        </div>
      ) : (
        <>
          <Upload className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-lg font-medium mb-1">
            {isDragActive ? "Drop your file here" : "Drag & drop your file here"}
          </p>
          <p className="text-sm text-muted-foreground">
            or click to browse
          </p>
          <p className="text-xs text-muted-foreground mt-4">
            {activeTab === "image" && "Supports JPG, PNG, WEBP up to 10MB"}
            {activeTab === "pdf" && "Supports PDF up to 20MB"}
            {activeTab === "video" && "Supports MP4, MOV up to 50MB"}
            {activeTab === "qr" && "Upload QR code image (JPG, PNG)"}
          </p>
        </>
      )}
    </div>
  );

  const renderTextInput = () => (
    <div className="space-y-4">
      <Textarea
        placeholder="Paste the job message here... (e.g., WhatsApp forward, Telegram message, SMS)"
        className="min-h-[250px] bg-muted/50 border-muted resize-none text-base"
        value={textInput}
        onChange={(e) => setTextInput(e.target.value)}
      />
      <p className="text-xs text-muted-foreground">
        Tip: Copy the entire message including emojis and formatting
      </p>
    </div>
  );

  const renderLinkInput = () => (
    <div className="space-y-4">
      <div className="relative">
        <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="url"
          placeholder="https://example.com/job/apply"
          className="h-14 pl-12 bg-muted/50 border-muted text-base"
          value={linkInput}
          onChange={(e) => setLinkInput(e.target.value)}
        />
      </div>
      <div className="glass-card p-4 space-y-2">
        <p className="text-sm font-medium flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-warning" />
          Supported link types:
        </p>
        <ul className="text-sm text-muted-foreground space-y-1 ml-6">
          <li>• Job portal links (Naukri, LinkedIn, Indeed)</li>
          <li>• Google Forms for job applications</li>
          <li>• Company career pages</li>
          <li>• Telegram/WhatsApp group links</li>
        </ul>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="animated-bg" />
      
      <AnimatePresence>
        {isAnalyzing && renderProcessingOverlay()}
      </AnimatePresence>
      
      <main className="pt-32 pb-24">
        <div className="container mx-auto px-6">
          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Scan <span className="gradient-text">Job Offer</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Upload your job offer in any format. Our AI will analyze it for scam patterns and verify the company.
            </p>
          </motion.div>

          {/* Scan Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card max-w-3xl mx-auto p-6 md:p-8"
          >
            {/* Tabs */}
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2 mb-8">
              {scanTabs.map((tab) => (
                <button
                  key={tab.type}
                  onClick={() => {
                    setActiveTab(tab.type);
                    setFiles([]);
                    setTextInput("");
                    setLinkInput("");
                    reset();
                  }}
                  className={`scan-tab flex-col py-3 ${activeTab === tab.type ? "active" : ""}`}
                >
                  <tab.icon className="h-5 w-5 mb-1" />
                  <span className="text-xs">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Content Area */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {(activeTab === "image" || activeTab === "pdf" || activeTab === "video" || activeTab === "qr") && renderUploadZone()}
                {activeTab === "text" && renderTextInput()}
                {activeTab === "link" && renderLinkInput()}
              </motion.div>
            </AnimatePresence>

            {/* Analyze Button */}
            <div className="mt-8">
              <Button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="btn-primary-gradient w-full h-14 text-lg"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Scan className="mr-2 h-5 w-5" />
                    Analyze Now
                  </>
                )}
              </Button>
            </div>

            {/* Privacy Note */}
            <p className="text-xs text-center text-muted-foreground mt-6">
              🔒 Your data is encrypted and automatically deleted after analysis. We never store your files.
            </p>
          </motion.div>

          {/* Info Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto mt-8"
          >
            {[
              { icon: "🔍", title: "Deep Analysis", desc: "OCR + NLP + Pattern Detection" },
              { icon: "🏢", title: "Company Check", desc: "Domain & LinkedIn Verification" },
              { icon: "💳", title: "Payment Scan", desc: "QR Code & UPI Detection" },
            ].map((item) => (
              <div key={item.title} className="glass-card p-4 text-center">
                <div className="text-2xl mb-2">{item.icon}</div>
                <div className="font-medium text-sm">{item.title}</div>
                <div className="text-xs text-muted-foreground">{item.desc}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ScanPage;
