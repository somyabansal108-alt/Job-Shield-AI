import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Job, useJobs } from '@/hooks/useJobs';
import {
  Building2,
  MapPin,
  IndianRupee,
  Briefcase,
  Clock,
  CheckCircle,
  ExternalLink,
  ArrowLeft,
  GraduationCap,
  Shield,
  Calendar,
  Gift,
  FileText,
  Loader2,
  AlertCircle,
} from 'lucide-react';

export default function JobDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getJobById } = useJobs();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadJob() {
      if (!id) {
        setError('Job ID not provided');
        setLoading(false);
        return;
      }

      try {
        const jobData = await getJobById(id);
        if (jobData) {
          setJob(jobData);
        } else {
          setError('Job not found');
        }
      } catch (err) {
        setError('Failed to load job details');
      } finally {
        setLoading(false);
      }
    }

    loadJob();
  }, [id, getJobById]);

  const formatSalary = (min: number | null, max: number | null) => {
    if (!min && !max) return 'Not disclosed';
    
    const formatNum = (num: number) => {
      if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)} Cr`;
      if (num >= 100000) return `₹${(num / 100000).toFixed(1)} LPA`;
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
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays} days ago`;
  };

  const getExperienceRange = () => {
    if (!job) return '';
    if (job.experience_min === 0 && job.experience_max === 0) return 'Fresher / No experience required';
    if (job.experience_max === null) return `${job.experience_min}+ years of experience`;
    return `${job.experience_min}-${job.experience_max} years of experience`;
  };

  const formatDeadline = (date: string | null) => {
    if (!date) return 'No deadline specified';
    const deadline = new Date(date);
    return deadline.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading job details...</p>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">{error || 'Job not found'}</h2>
          <p className="text-muted-foreground mb-6">
            The job you're looking for doesn't exist or has been removed.
          </p>
          <Button onClick={() => navigate('/jobs')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Jobs
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-effect border-b border-border/50">
        <div className="container mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/jobs')}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Jobs
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Job Header Card */}
          <div className="glass-panel p-8 mb-6">
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center flex-shrink-0">
                <Building2 className="h-10 w-10 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between flex-wrap gap-4">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold mb-2">{job.title}</h1>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-lg text-muted-foreground">{job.company_name}</span>
                      {job.company_verified && (
                        <span className="verified-badge">
                          <CheckCircle className="h-3 w-3" />
                          Verified Company
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-success/10 border border-success/30">
                      <Shield className="h-5 w-5 text-success" />
                      <span className="font-semibold text-success">{job.trust_score}% Trust Score</span>
                    </div>
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      <CheckCircle className="h-4 w-4 text-success" />
                      Verified & Safe Job
                    </span>
                  </div>
                </div>

                {/* Quick Info */}
                <div className="flex flex-wrap gap-4 mt-6 text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    {job.is_remote ? 'Remote' : job.location}
                  </span>
                  <span className="flex items-center gap-2">
                    <IndianRupee className="h-5 w-5" />
                    {formatSalary(job.salary_min, job.salary_max)}
                  </span>
                  <span className="flex items-center gap-2">
                    <Briefcase className="h-5 w-5" />
                    {job.job_type.charAt(0).toUpperCase() + job.job_type.slice(1)}
                  </span>
                  <span className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Posted {getDaysAgo(job.posting_date)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid md:grid-cols-3 gap-6">
            {/* Left Column - Details */}
            <div className="md:col-span-2 space-y-6">
              {/* Description */}
              {job.description && (
                <div className="glass-panel p-6">
                  <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    Job Description
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {job.description}
                  </p>
                </div>
              )}

              {/* Required Skills */}
              <div className="glass-panel p-6">
                <h2 className="text-lg font-semibold mb-4">Required Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {job.required_skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Benefits */}
              {job.benefits && job.benefits.length > 0 && (
                <div className="glass-panel p-6">
                  <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Gift className="h-5 w-5 text-primary" />
                    Benefits & Perks
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {job.benefits.map((benefit) => (
                      <span
                        key={benefit}
                        className="px-4 py-2 rounded-full bg-success/10 text-success text-sm font-medium"
                      >
                        {benefit}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Sidebar */}
            <div className="space-y-6">
              {/* Apply Card */}
              <div className="glass-panel p-6 sticky top-24 border border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5">
                <div className="text-center mb-5">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-primary to-secondary mb-3">
                    <Briefcase className="h-7 w-7 text-white" />
                  </div>
                  <h2 className="text-xl font-bold">Ready to Apply?</h2>
                  <p className="text-sm text-muted-foreground mt-1">Take the next step in your career</p>
                </div>
                
                <Button
                  size="lg"
                  className="w-full bg-gradient-to-r from-primary via-primary to-secondary hover:opacity-90 text-primary-foreground font-semibold text-base py-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group"
                  onClick={() => window.open(job.apply_link, '_blank')}
                >
                  <span>Apply Now</span>
                  <ExternalLink className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
                
                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <Shield className="h-4 w-4 text-success" />
                  <span>Secure redirect to official company page</span>
                </div>
              </div>

              {/* Job Details Card */}
              <div className="glass-panel p-6">
                <h2 className="text-lg font-semibold mb-4">Job Details</h2>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Briefcase className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Experience</p>
                      <p className="font-medium">{getExperienceRange()}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <GraduationCap className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Education</p>
                      <p className="font-medium">{job.education_level}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Building2 className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm text-muted-foreground">Category</p>
                      <p className="font-medium">{job.category}</p>
                    </div>
                  </div>
                  {job.application_deadline && (
                    <div className="flex items-start gap-3">
                      <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Apply Before</p>
                        <p className="font-medium">{formatDeadline(job.application_deadline)}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Trust Score Details */}
              <div className="glass-panel p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-success" />
                  Safety Check
                </h2>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-success" />
                    <span>No payment requests</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-success" />
                    <span>Professional job description</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-success" />
                    <span>Legitimate company website</span>
                  </div>
                  {job.company_verified && (
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <span>Company verified by JobShield</span>
                    </div>
                  )}
                </div>
                <div className="mt-4 p-3 rounded-lg bg-success/10 border border-success/30">
                  <p className="text-sm text-success font-medium">
                    ✓ This job has passed all safety checks
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
