import { motion } from "framer-motion";
import { 
  ScanSearch, 
  Building2, 
  CreditCard, 
  Video, 
  Landmark, 
  Brain,
  Shield,
  Briefcase
} from "lucide-react";

const features = [
  {
    icon: ScanSearch,
    title: "AI-Powered Detection",
    description: "Advanced OCR + NLP analyzes text from any format to detect scam phrases and suspicious patterns.",
    color: "from-primary to-blue-400",
  },
  {
    icon: Building2,
    title: "Company Verification",
    description: "Verify company domains, official websites, and LinkedIn profiles. Detect cloned sites instantly.",
    color: "from-secondary to-purple-400",
  },
  {
    icon: CreditCard,
    title: "Payment Fraud Detection",
    description: "Decode QR codes and detect personal UPI vs company accounts. India-focused protection.",
    color: "from-warning to-orange-400",
  },
  {
    icon: Video,
    title: "Video & Audio Scan",
    description: "Extract audio from videos, detect scripted scam patterns and AI-generated content.",
    color: "from-accent to-pink-400",
  },
  {
    icon: Landmark,
    title: "Govt Job Verification",
    description: "Cross-check against official government portals. Flag misuse of govt logos and PSU names.",
    color: "from-success to-emerald-400",
  },
  {
    icon: Brain,
    title: "Explainable AI",
    description: "Clear bullet-point explanations for every detection. Understand exactly why a job is risky.",
    color: "from-primary to-secondary",
  },
];

export function FeaturesSection() {
  return (
    <section className="py-24 relative">
      <div className="container mx-auto px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-4">
            Complete Protection Against{" "}
            <span className="gradient-text">Job Scams</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Six layers of AI-powered security to keep you safe from fake jobs and fraudulent recruiters.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="feature-card group"
            >
              <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.color} mb-4`}>
                <feature.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-display text-xl font-semibold mb-2">
                {feature.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <div className="glass-card p-8 flex items-start gap-4">
            <div className="flex-shrink-0 p-3 rounded-xl bg-gradient-to-br from-success to-emerald-400">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold mb-2">
                Community Protection
              </h3>
              <p className="text-muted-foreground text-sm mb-4">
                Report scams to protect others. Our community-powered database alerts users when a job has been flagged.
              </p>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-success font-medium">12,000+ scams reported</span>
                <span className="text-muted-foreground">•</span>
                <span className="text-muted-foreground">50,000+ users protected</span>
              </div>
            </div>
          </div>

          <div className="glass-card p-8 flex items-start gap-4">
            <div className="flex-shrink-0 p-3 rounded-xl bg-gradient-to-br from-primary to-secondary">
              <Briefcase className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold mb-2">
                Verified Job Recommendations
              </h3>
              <p className="text-muted-foreground text-sm mb-4">
                Get personalized job recommendations from trusted sources. Every listing is verified for authenticity.
              </p>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-primary font-medium">500+ verified companies</span>
                <span className="text-muted-foreground">•</span>
                <span className="text-muted-foreground">Direct apply links</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
