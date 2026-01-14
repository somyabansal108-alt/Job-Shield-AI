import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  AlertCircle,
  Shield,
  Building2,
  CreditCard,
  FileWarning,
  ChevronDown,
  ChevronUp,
  Flag,
  Briefcase,
  ExternalLink,
  Share2,
} from "lucide-react";

type RiskLevel = "safe" | "suspicious" | "fake";

// Mock result data
const mockResult = {
  riskLevel: "fake" as RiskLevel,
  score: 87,
  companyName: "TechCorp Solutions Pvt Ltd",
  jobTitle: "Senior Software Developer",
  salary: "₹15-25 LPA",
  detectedIssues: [
    {
      category: "Payment Request",
      severity: "high",
      message: "Job requires ₹2,500 registration fee before interview",
      details: "Legitimate companies never charge candidates for job applications or interviews.",
    },
    {
      category: "Suspicious Phrases",
      severity: "high",
      message: "Contains 'Guaranteed placement' and 'No interview required'",
      details: "These are common phrases used in job scams to lure victims.",
    },
    {
      category: "Company Verification",
      severity: "medium",
      message: "Company website domain registered 15 days ago",
      details: "New domains are often used for scam operations. Legitimate companies have established web presence.",
    },
    {
      category: "QR Code Analysis",
      severity: "high",
      message: "UPI QR linked to personal account 'Rahul K' instead of company",
      details: "Payment should go to official company accounts, not personal ones.",
    },
  ],
  safetyAdvice: [
    "Never pay any amount for job applications or interviews",
    "Verify company details on official portals like MCA",
    "Contact the company through official website, not provided numbers",
    "Report this job if you received it via WhatsApp or Telegram",
  ],
  reportCount: 47,
};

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
  const [expandedIssue, setExpandedIssue] = useState<number | null>(0);
  const riskConfig = getRiskConfig(mockResult.riskLevel);
  const RiskIcon = riskConfig.icon;

  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (mockResult.score / 100) * circumference;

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
                      stroke={`hsl(var(--${riskConfig.color}))`}
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      initial={{ strokeDashoffset: circumference }}
                      animate={{ strokeDashoffset }}
                      transition={{ duration: 1, delay: 0.5 }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-3xl font-bold text-${riskConfig.color}`}>
                      {mockResult.score}%
                    </span>
                    <span className="text-xs text-muted-foreground">Fake</span>
                  </div>
                </div>

                {/* Result Summary */}
                <div className="flex-1 text-center md:text-left">
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-${riskConfig.color}/20 text-${riskConfig.color} font-medium mb-4`}>
                    <RiskIcon className="h-5 w-5" />
                    {riskConfig.label}
                  </div>
                  <h2 className="font-display text-2xl font-bold mb-2">
                    {mockResult.jobTitle}
                  </h2>
                  <p className="text-muted-foreground mb-2">
                    {mockResult.companyName} • {mockResult.salary}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {riskConfig.description}
                  </p>
                  {mockResult.reportCount > 0 && (
                    <div className="mt-4 flex items-center gap-2 text-sm text-destructive justify-center md:justify-start">
                      <Flag className="h-4 w-4" />
                      <span>Reported {mockResult.reportCount} times by other users</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Detected Issues */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6"
            >
              <h3 className="font-display text-xl font-semibold mb-4 flex items-center gap-2">
                <FileWarning className="h-5 w-5 text-destructive" />
                Detected Issues ({mockResult.detectedIssues.length})
              </h3>
              <div className="space-y-3">
                {mockResult.detectedIssues.map((issue, index) => (
                  <div
                    key={index}
                    className="border border-border/50 rounded-xl overflow-hidden"
                  >
                    <button
                      onClick={() => setExpandedIssue(expandedIssue === index ? null : index)}
                      className="w-full flex items-center justify-between p-4 hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${
                          issue.severity === "high" ? "bg-destructive" : "bg-warning"
                        }`} />
                        <div className="text-left">
                          <span className="text-xs text-muted-foreground">{issue.category}</span>
                          <p className="font-medium text-sm">{issue.message}</p>
                        </div>
                      </div>
                      {expandedIssue === index ? (
                        <ChevronUp className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-muted-foreground" />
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
                  </div>
                ))}
              </div>
            </motion.div>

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
                {mockResult.safetyAdvice.map((advice, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-muted-foreground">{advice}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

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
