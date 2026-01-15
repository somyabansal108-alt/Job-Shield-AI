import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Job } from '@/hooks/useJobs';
import {
  Building2,
  MapPin,
  IndianRupee,
  Briefcase,
  Clock,
  CheckCircle,
  ExternalLink,
  TrendingUp,
  Star,
  Sparkles,
} from 'lucide-react';

interface JobCardProps {
  job: Job;
  index: number;
  onViewDetails?: (job: Job) => void;
}

export function JobCard({ job, index, onViewDetails }: JobCardProps) {
  const formatSalary = (min: number | null, max: number | null) => {
    if (!min && !max) return 'Not disclosed';
    
    const formatNum = (num: number) => {
      if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`;
      if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
      if (num >= 1000) return `₹${(num / 1000).toFixed(0)}K`;
      return `₹${num}`;
    };

    if (min && max) {
      return `${formatNum(min)} - ${formatNum(max)}`;
    }
    return min ? `${formatNum(min)}+` : `Up to ${formatNum(max!)}`;
  };

  const getDaysAgo = (date: string) => {
    const posted = new Date(date);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - posted.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return '1d ago';
    return `${diffDays}d ago`;
  };

  const getExperienceRange = () => {
    if (job.experience_min === 0 && job.experience_max === 0) return 'Fresher';
    if (job.experience_max === null) return `${job.experience_min}+ years`;
    return `${job.experience_min}-${job.experience_max} years`;
  };

  const isRecent = () => {
    const posted = new Date(job.posting_date);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - posted.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 3;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 + index * 0.03 }}
      className="job-card group"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
            <Building2 className="h-6 w-6 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h3 className="font-semibold">{job.title}</h3>
              {isRecent() && (
                <span className="flex items-center gap-1 text-xs text-warning">
                  <TrendingUp className="h-3 w-3" />
                  New
                </span>
              )}
              {job.relevance_score !== undefined && job.relevance_score > 70 && (
                <span className="flex items-center gap-1 text-xs text-primary">
                  <Sparkles className="h-3 w-3" />
                  Great match
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{job.company_name}</p>
          </div>
        </div>
        {job.company_verified && (
          <span className="verified-badge">
            <CheckCircle className="h-3 w-3" />
            Verified
          </span>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-4">
        <span className="flex items-center gap-1">
          <MapPin className="h-4 w-4" />
          {job.is_remote ? 'Remote' : job.location}
        </span>
        <span className="flex items-center gap-1">
          <IndianRupee className="h-4 w-4" />
          {formatSalary(job.salary_min, job.salary_max)}
        </span>
        <span className="flex items-center gap-1">
          <Briefcase className="h-4 w-4" />
          {getExperienceRange()}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-4 w-4" />
          {getDaysAgo(job.posting_date)}
        </span>
      </div>

      {/* Skills */}
      <div className="flex flex-wrap gap-2 mb-4">
        {job.required_skills.slice(0, 4).map((skill) => (
          <span
            key={skill}
            className="px-3 py-1 rounded-full bg-muted text-xs font-medium"
          >
            {skill}
          </span>
        ))}
        {job.required_skills.length > 4 && (
          <span className="px-3 py-1 rounded-full bg-muted/50 text-xs text-muted-foreground">
            +{job.required_skills.length - 4} more
          </span>
        )}
      </div>

      {/* Match Reasons */}
      {job.match_reasons && job.match_reasons.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {job.match_reasons.slice(0, 3).map((reason, i) => (
            <span
              key={i}
              className="flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-xs text-primary"
            >
              <Star className="h-3 w-3" />
              {reason}
            </span>
          ))}
        </div>
      )}

      {/* Trust Score */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-success to-success/70 rounded-full transition-all"
            style={{ width: `${job.trust_score}%` }}
          />
        </div>
        <span className="text-xs text-muted-foreground">
          {job.trust_score}% Trust Score
        </span>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => onViewDetails?.(job)}
        >
          View Details
        </Button>
        <Button
          className="flex-1 btn-primary-gradient"
          onClick={() => window.open(job.apply_link, '_blank')}
        >
          Apply Now
          <ExternalLink className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}
