import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Flag,
  Upload,
  AlertTriangle,
  Shield,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

const ReportPage = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    companyName: "",
    jobTitle: "",
    source: "",
    description: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.companyName || !formData.description) {
      toast.error("Please fill in the required fields");
      return;
    }

    setIsSubmitting(true);

    // Simulate submission
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success("Report submitted successfully! Thank you for helping the community.");
      navigate("/");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="animated-bg" />

      <main className="pt-32 pb-24">
        <div className="container mx-auto px-6">
          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Report a <span className="gradient-text">Job Scam</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Help protect others by reporting fake jobs. Your report helps our AI learn and protect the community.
            </p>
          </motion.div>

          <div className="max-w-2xl mx-auto">
            {/* Report Form */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6 md:p-8"
            >
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Company Name */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Company / Recruiter Name <span className="text-destructive">*</span>
                  </label>
                  <Input
                    placeholder="Enter the company or recruiter name"
                    className="h-12 bg-muted/50 border-muted"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  />
                </div>

                {/* Job Title */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Job Title</label>
                  <Input
                    placeholder="e.g., Software Developer, Data Entry"
                    className="h-12 bg-muted/50 border-muted"
                    value={formData.jobTitle}
                    onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                  />
                </div>

                {/* Source */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Where did you find this job?</label>
                  <Input
                    placeholder="e.g., WhatsApp, LinkedIn, Job Portal, Email"
                    className="h-12 bg-muted/50 border-muted"
                    value={formData.source}
                    onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                  />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Describe the scam <span className="text-destructive">*</span>
                  </label>
                  <Textarea
                    placeholder="Describe what happened, what they asked for, and why you think it's a scam..."
                    className="min-h-[150px] bg-muted/50 border-muted resize-none"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                {/* Upload Evidence */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Upload Evidence (Optional)</label>
                  <div className="upload-zone min-h-[120px]">
                    <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">
                      Drag & drop screenshots or documents
                    </p>
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-14 btn-primary-gradient text-lg"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Submitting Report...
                    </>
                  ) : (
                    <>
                      <Flag className="mr-2 h-5 w-5" />
                      Submit Report
                    </>
                  )}
                </Button>
              </form>
            </motion.div>

            {/* Info Cards */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8"
            >
              <div className="glass-card p-5">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-success/20">
                    <Shield className="h-5 w-5 text-success" />
                  </div>
                  <div>
                    <h4 className="font-medium mb-1">Privacy Protected</h4>
                    <p className="text-sm text-muted-foreground">
                      Your identity is kept anonymous. We only use the report to improve detection.
                    </p>
                  </div>
                </div>
              </div>

              <div className="glass-card p-5">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-primary/20">
                    <CheckCircle className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium mb-1">Community Impact</h4>
                    <p className="text-sm text-muted-foreground">
                      Your report helps warn others and trains our AI to catch similar scams.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Warning Box */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-5 mt-6 border-warning/30"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium mb-1 text-warning">Important</h4>
                  <p className="text-sm text-muted-foreground">
                    If you've already paid money, report to your bank immediately and file a complaint at{" "}
                    <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      cybercrime.gov.in
                    </a>
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ReportPage;
