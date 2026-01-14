import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { Button } from "@/components/ui/button";
import { AnalysisResult } from "@/lib/api/analyze";
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  AlertCircle,
  Shield,
  FileWarning,
  ChevronDown,
  ChevronUp,
  Flag,
  Briefcase,
  Share2,
  Eye,
} from "lucide-react";

type RiskLevel = "safe" | "suspicious" | "fake";

const getRiskConfig = (level: RiskLevel) => {
  switch (level) {
    case "safe":
      return {
        color: "success",
        bgGradient: "from-success/20 to-success/5",
        icon: CheckCircle,
        label: "Safe",
        description: "This job appears to be legitimate",
      };
    case "suspicious":
      return {
        color: "warning",
        bgGradient: "from-warning/20 to-warning/5",
        icon: AlertCircle,
        label: "Suspicious",
        description: "Some red flags detected - proceed with caution",
      };
    case "fake":
      return {
        color: "destructive",
        bgGradient: "from-destructive/20 to-destructive/5",
        icon: XCircle,
        label: "Likely Fake",
        description: "Multiple scam indicators detected",
      };
  }
};

const ResultPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [expandedIssue, setExpandedIssue] = useState<number | null>(0);
  const [showExtractedText, setShowExtractedText] = useState(false);
  const [animatedScore, setAnimatedScore] = useState(0);

  // Get analysis result from navigation state
  const analysisResult = location.state?.analysisResult as AnalysisResult | undefined;

  // Redirect to scan page if no result
  useEffect(() => {
    if (!analysisResult) {
      navigate("/scan");
    }
  }, [analysisResult, navigate]);

  // Animate the score
  useEffect(() => {
    if (analysisResult) {
      const target = analysisResult.riskScore;
      const duration = 1500;
      const startTime = Date.now();
      
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);
        setAnimatedScore(Math.round(target * easeOut));
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      
      requestAnimationFrame(animate);
    }
  }, [analysisResult]);

  if (!analysisResult) {
    return null;
  }

  const riskConfig = getRiskConfig(analysisResult.riskLevel);
  const RiskIcon = riskConfig.icon;

  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  // Dynamic color based on score
  const getScoreColor = () => {
    if (animatedScore < 20) return "hsl(var(--success))";
    if (animatedScore < 50) return "hsl(var(--warning))";
    return "hsl(var(--destructive))";
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="animated-bg" />

      <main className="pt-32 pb-24">
        <div className="container mx-auto px-6">
          {/* Result Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Scan <span className="gradient-text">Results</span>
            </h1>
          </motion.div>

          <div className="max-w-4xl mx-auto space-y-6">
            {/* Main Result Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className={`glass-card p-6 md:p-8 bg-gradient-to-br ${riskConfig.bgGradient}`}
            >
              <div className="flex flex-col md:flex-row items-center gap-8">
                {/* Risk Meter */}
                <div className="relative flex-shrink-0">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="45"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="8"
                      className="text-muted"
                    />
                    <motion.circle
                      cx="64"
                      cy="64"
                      r="45"
                      fill="none"
                      stroke={getScoreColor()}
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      initial={{ strokeDashoffset: circumference }}
                      animate={{ strokeDashoffset }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <motion.span 
                      className="text-3xl font-bold"
                      style={{ color: getScoreColor() }}
                    >
                      {animatedScore}%
                    </motion.span>
                    <span className="text-xs text-muted-foreground">Risk</span>
                  </div>
                </div>

                {/* Result Summary */}
                <div className="flex-1 text-center md:text-left">
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-${riskConfig.color}/20 text-${riskConfig.color} font-medium mb-4`}>
                    <RiskIcon className="h-5 w-5" />
                    {riskConfig.label}
                  </div>
                  <h2 className="font-display text-2xl font-bold mb-2">
                    {analysisResult.jobTitle || "Job Analysis Complete"}
                  </h2>
                  <p className="text-muted-foreground mb-2">
                    {analysisResult.companyName && `${analysisResult.companyName}`}
                    {analysisResult.salary && ` • ${analysisResult.salary}`}
                    {!analysisResult.companyName && !analysisResult.salary && "Details extracted from input"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {riskConfig.description}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Extracted Text Preview */}
            {analysisResult.extractedText && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="glass-card p-6"
              >
                <button
                  onClick={() => setShowExtractedText(!showExtractedText)}
                  className="w-full flex items-center justify-between"
                >
                  <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                    <Eye className="h-5 w-5 text-primary" />
                    Extracted Text Preview
                  </h3>
                  {showExtractedText ? (
                    <ChevronUp className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  )}
                </button>
                {showExtractedText && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    className="mt-4"
                  >
                    <div className="bg-muted/50 rounded-lg p-4 text-sm text-muted-foreground whitespace-pre-wrap font-mono">
                      {analysisResult.extractedText}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* Detected Issues */}
            {analysisResult.detectedIssues.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card p-6"
              >
                <h3 className="font-display text-xl font-semibold mb-4 flex items-center gap-2">
                  <FileWarning className="h-5 w-5 text-destructive" />
                  Detected Issues ({analysisResult.detectedIssues.length})
                </h3>
                <div className="space-y-3">
                  {analysisResult.detectedIssues.map((issue, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + index * 0.1 }}
                      className="border border-border/50 rounded-xl overflow-hidden"
                    >
                      <button
                        onClick={() => setExpandedIssue(expandedIssue === index ? null : index)}
                        className="w-full flex items-center justify-between p-4 hover:bg-muted/30 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${
                            issue.severity === "high" ? "bg-destructive" : 
                            issue.severity === "medium" ? "bg-warning" : "bg-muted-foreground"
                          }`} />
                          <div className="text-left">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">{issue.category}</span>
                              <span className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                                +{issue.weight} risk
                              </span>
                            </div>
                            <p className="font-medium text-sm">{issue.message}</p>
                          </div>
                        </div>
                        {expandedIssue === index ? (
                          <ChevronUp className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                        )}
                      </button>
                      {expandedIssue === index && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="px-4 pb-4"
                        >
                          <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
                            {issue.details}
                          </p>
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* No Issues Found (for safe jobs) */}
            {analysisResult.detectedIssues.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card p-6 border-success/30"
              >
                <div className="flex items-center gap-3 text-success">
                  <CheckCircle className="h-6 w-6" />
                  <h3 className="font-display text-xl font-semibold">No Red Flags Detected</h3>
                </div>
                <p className="text-muted-foreground mt-2 ml-9">
                  Our AI analysis did not detect any common scam patterns in this job posting.
                </p>
              </motion.div>
            )}

            {/* Safety Advice */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-6 border-warning/30"
            >
              <h3 className="font-display text-xl font-semibold mb-4 flex items-center gap-2">
                <Shield className="h-5 w-5 text-warning" />
                Safety Recommendations
              </h3>
              <ul className="space-y-3">
                {analysisResult.safetyAdvice.map((advice, index) => (
                  <motion.li 
                    key={index} 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    className="flex items-start gap-3"
                  >
                    <AlertTriangle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-muted-foreground">{advice}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            {/* Processing Steps */}
            {analysisResult.processingSteps && analysisResult.processingSteps.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="glass-card p-6"
              >
                <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-success" />
                  Analysis Pipeline
                </h3>
                <div className="flex flex-wrap gap-2">
                  {analysisResult.processingSteps.map((step, index) => (
                    <span
                      key={index}
                      className="text-xs px-3 py-1.5 rounded-full bg-success/10 text-success border border-success/20"
                    >
                      {step}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link to="/report" className="flex-1">
                <Button 
                  variant="outline" 
                  className="w-full h-14 border-destructive/50 text-destructive hover:bg-destructive/10"
                >
                  <Flag className="mr-2 h-5 w-5" />
                  Report This Job
                </Button>
              </Link>
              <Link to="/jobs" className="flex-1">
                <Button className="btn-primary-gradient w-full h-14">
                  <Briefcase className="mr-2 h-5 w-5" />
                  Find Safe Jobs
                </Button>
              </Link>
              <Button 
                variant="outline" 
                className="h-14 px-6 border-muted-foreground/30"
              >
                <Share2 className="h-5 w-5" />
              </Button>
            </motion.div>

            {/* Scan Another */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-center"
            >
              <Link to="/scan" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                ← Scan another job offer
              </Link>
            </motion.div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ResultPage;
