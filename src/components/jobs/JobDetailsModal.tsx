import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Job } from '@/hooks/useJobs';
import {
  X,
  Building2,
  MapPin,
  IndianRupee,
  Briefcase,
  GraduationCap,
  Clock,
  CheckCircle,
  ExternalLink,
  Calendar,
  Award,
  Shield,
} from 'lucide-react';

interface JobDetailsModalProps {
  job: Job | null;
  isOpen: boolean;
  onClose: () => void;
}

export function JobDetailsModal({ job, isOpen, onClose }: JobDetailsModalProps) {
  if (!job) return null;

  const formatSalary = (min: number | null, max: number | null) => {
    if (!min && !max) return 'Not disclosed';
    
    const formatNum = (num: number) => {
      if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)} Cr`;
      if (num >= 100000) return `₹${(num / 100000).toFixed(1)} LPA`;
      if (num >= 1000) return `₹${(num / 1000).toFixed(0)}K/month`;
      return `₹${num}`;
    };

    if (min && max) {
      return `${formatNum(min)} - ${formatNum(max)}`;
    }
    return min ? `${formatNum(min)}+` : `Up to ${formatNum(max!)}`;
  };

  const getExperienceRange = () => {
    if (job.experience_min === 0 && job.experience_max === 0) return 'Fresher (0 years)';
    if (job.experience_max === null) return `${job.experience_min}+ years`;
    return `${job.experience_min}-${job.experience_max} years`;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-2xl md:max-h-[90vh] overflow-auto bg-background border border-border rounded-2xl shadow-2xl z-50"
          >
            {/* Header */}
            <div className="sticky top-0 bg-background/95 backdrop-blur-sm border-b border-border p-6 flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center flex-shrink-0">
                  <Building2 className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold mb-1">{job.title}</h2>
                  <div className="flex items-center gap-2">
                    <p className="text-muted-foreground">{job.company_name}</p>
                    {job.company_verified && (
                      <span className="verified-badge text-xs">
                        <CheckCircle className="h-3 w-3" />
                        Verified
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Key Details Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="glass-card p-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <MapPin className="h-4 w-4" />
                    <span className="text-xs">Location</span>
                  </div>
                  <p className="font-medium">{job.is_remote ? 'Remote' : job.location}</p>
                </div>

                <div className="glass-card p-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <IndianRupee className="h-4 w-4" />
                    <span className="text-xs">Salary</span>
                  </div>
                  <p className="font-medium">{formatSalary(job.salary_min, job.salary_max)}</p>
                </div>

                <div className="glass-card p-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Briefcase className="h-4 w-4" />
                    <span className="text-xs">Experience</span>
                  </div>
                  <p className="font-medium">{getExperienceRange()}</p>
                </div>

                <div className="glass-card p-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <GraduationCap className="h-4 w-4" />
                    <span className="text-xs">Education</span>
                  </div>
                  <p className="font-medium">{job.education_level}</p>
                </div>

                <div className="glass-card p-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Clock className="h-4 w-4" />
                    <span className="text-xs">Job Type</span>
                  </div>
                  <p className="font-medium capitalize">{job.job_type}</p>
                </div>

                <div className="glass-card p-4">
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Calendar className="h-4 w-4" />
                    <span className="text-xs">Posted</span>
                  </div>
                  <p className="font-medium">{formatDate(job.posting_date)}</p>
                </div>
              </div>

              {/* Trust Score */}
              <div className="glass-card p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-success" />
                    <span className="font-medium">Job Trust Score</span>
                  </div>
                  <span className="text-2xl font-bold text-success">{job.trust_score}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-success to-success/70 rounded-full transition-all"
                    style={{ width: `${job.trust_score}%` }}
                  />
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  This job has been verified and is from a trusted source.
                </p>
              </div>

              {/* Description */}
              {job.description && (
                <div>
                  <h3 className="font-semibold mb-3">Job Description</h3>
                  <p className="text-muted-foreground leading-relaxed">{job.description}</p>
                </div>
              )}

              {/* Required Skills */}
              <div>
                <h3 className="font-semibold mb-3">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {job.required_skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-4 py-2 rounded-full bg-muted text-sm font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Benefits */}
              {job.benefits && job.benefits.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Benefits</h3>
                  <div className="flex flex-wrap gap-2">
                    {job.benefits.map((benefit) => (
                      <span
                        key={benefit}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-success/10 text-success text-sm"
                      >
                        <Award className="h-3 w-3" />
                        {benefit}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Application Deadline */}
              {job.application_deadline && (
                <div className="glass-card p-4 border-warning/30">
                  <div className="flex items-center gap-2 text-warning">
                    <Clock className="h-5 w-5" />
                    <span className="font-medium">
                      Apply before: {formatDate(job.application_deadline)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-background/95 backdrop-blur-sm border-t border-border p-6">
              <Button
                className="w-full h-14 btn-primary-gradient text-lg"
                onClick={() => window.open(job.apply_link, '_blank')}
              >
                Apply Now
                <ExternalLink className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
