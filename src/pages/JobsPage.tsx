import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { Button } from "@/components/ui/button";
import { JobFilters } from "@/components/jobs/JobFilters";
import { JobCard } from "@/components/jobs/JobCard";
import { JobDetailsModal } from "@/components/jobs/JobDetailsModal";
import { UserProfileForm } from "@/components/jobs/UserProfileForm";
import { useJobs, Job, JobFilters as JobFiltersType, UserProfile } from "@/hooks/useJobs";
import {
  Briefcase,
  Loader2,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  AlertCircle,
} from "lucide-react";

const JobsPage = () => {
  const { jobs, loading, error, filterOptions, pagination, fetchJobs } = useJobs();
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [currentFilters, setCurrentFilters] = useState<JobFiltersType>({});

  // Initial fetch on mount
  useEffect(() => {
    fetchJobs({}, null);
  }, [fetchJobs]);

  const handleFilterChange = useCallback((filters: JobFiltersType) => {
    setCurrentFilters(filters);
    fetchJobs(filters, userProfile);
  }, [fetchJobs, userProfile]);

  const handleProfileSubmit = useCallback((profile: UserProfile) => {
    setUserProfile(profile);
    setShowProfile(false);
    fetchJobs(currentFilters, profile);
  }, [fetchJobs, currentFilters]);

  const handlePageChange = useCallback((page: number) => {
    const newFilters = { ...currentFilters, page };
    setCurrentFilters(newFilters);
    fetchJobs(newFilters, userProfile);
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [fetchJobs, currentFilters, userProfile]);

  const handleViewDetails = useCallback((job: Job) => {
    setSelectedJob(job);
  }, []);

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
            className="text-center mb-8"
          >
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Verified <span className="gradient-text">Job Opportunities</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
              All jobs are from trusted companies with verified credentials. Apply directly with confidence.
            </p>
            
            {/* Personalization Toggle */}
            {!userProfile && !showProfile && (
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => setShowProfile(true)}
              >
                <Sparkles className="h-4 w-4" />
                Get Personalized Recommendations
              </Button>
            )}
            
            {userProfile && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm">
                <Sparkles className="h-4 w-4" />
                <span>Showing personalized results based on your profile</span>
                <button
                  onClick={() => {
                    setUserProfile(null);
                    fetchJobs(currentFilters, null);
                  }}
                  className="ml-2 hover:text-primary/70"
                >
                  ✕
                </button>
              </div>
            )}
          </motion.div>

          {/* User Profile Form */}
          <AnimatePresence>
            {showProfile && (
              <UserProfileForm
                onSubmit={handleProfileSubmit}
                onClose={() => setShowProfile(false)}
              />
            )}
          </AnimatePresence>

          {/* Filters */}
          <JobFilters
            onFilterChange={handleFilterChange}
            filterOptions={filterOptions}
            loading={loading}
          />

          {/* Results Count */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-6 flex items-center justify-between flex-wrap gap-4"
          >
            <p className="text-muted-foreground">
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading jobs...
                </span>
              ) : (
                <>
                  Showing{" "}
                  <span className="text-foreground font-medium">
                    {jobs.length}
                  </span>{" "}
                  of{" "}
                  <span className="text-foreground font-medium">
                    {pagination.total}
                  </span>{" "}
                  verified jobs
                </>
              )}
            </p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle className="h-4 w-4 text-success" />
              All companies verified
            </div>
          </motion.div>

          {/* Error State */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6 mb-8 border-destructive/30"
            >
              <div className="flex items-center gap-3 text-destructive">
                <AlertCircle className="h-5 w-5" />
                <p>{error}</p>
              </div>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => fetchJobs(currentFilters, userProfile)}
              >
                Try Again
              </Button>
            </motion.div>
          )}

          {/* Loading State */}
          {loading && jobs.length === 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="glass-card p-6 animate-pulse"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-muted" />
                    <div className="flex-1">
                      <div className="h-5 w-2/3 bg-muted rounded mb-2" />
                      <div className="h-4 w-1/3 bg-muted rounded" />
                    </div>
                  </div>
                  <div className="flex gap-4 mb-4">
                    <div className="h-4 w-24 bg-muted rounded" />
                    <div className="h-4 w-24 bg-muted rounded" />
                    <div className="h-4 w-24 bg-muted rounded" />
                  </div>
                  <div className="flex gap-2 mb-4">
                    <div className="h-6 w-16 bg-muted rounded-full" />
                    <div className="h-6 w-16 bg-muted rounded-full" />
                    <div className="h-6 w-16 bg-muted rounded-full" />
                  </div>
                  <div className="h-10 bg-muted rounded-xl" />
                </div>
              ))}
            </div>
          )}

          {/* Job Cards */}
          {!loading && jobs.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {jobs.map((job, index) => (
                <JobCard
                  key={job.id}
                  job={job}
                  index={index}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>
          )}

          {/* No Results */}
          {!loading && jobs.length === 0 && !error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <Briefcase className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-display text-xl font-semibold mb-2">No jobs found</h3>
              <p className="text-muted-foreground mb-6">
                Try adjusting your search or filters
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setCurrentFilters({});
                  fetchJobs({}, userProfile);
                }}
              >
                Clear Filters
              </Button>
            </motion.div>
          )}

          {/* Pagination */}
          {!loading && pagination.totalPages > 1 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center gap-2 mt-8"
            >
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              
              <div className="flex items-center gap-1">
                {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
                  let pageNum: number;
                  if (pagination.totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (pagination.page <= 3) {
                    pageNum = i + 1;
                  } else if (pagination.page >= pagination.totalPages - 2) {
                    pageNum = pagination.totalPages - 4 + i;
                  } else {
                    pageNum = pagination.page - 2 + i;
                  }
                  
                  return (
                    <Button
                      key={pageNum}
                      variant={pagination.page === pageNum ? "default" : "outline"}
                      size="sm"
                      className="w-10"
                      onClick={() => handlePageChange(pageNum)}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </motion.div>
          )}
        </div>
      </main>

      <Footer />

      {/* Job Details Modal */}
      <JobDetailsModal
        job={selectedJob}
        isOpen={selectedJob !== null}
        onClose={() => setSelectedJob(null)}
      />
    </div>
  );
};

export default JobsPage;
