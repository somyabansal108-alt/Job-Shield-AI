import { useState } from "react";
import { motion } from "framer-motion";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  MapPin,
  Briefcase,
  Clock,
  IndianRupee,
  CheckCircle,
  ExternalLink,
  Filter,
  Building2,
  Star,
  TrendingUp,
} from "lucide-react";

// Mock verified jobs data
const verifiedJobs = [
  {
    id: 1,
    title: "Senior React Developer",
    company: "Infosys",
    location: "Bengaluru, Karnataka",
    salary: "₹18-28 LPA",
    experience: "4-7 years",
    postedDays: 2,
    skills: ["React", "TypeScript", "Node.js"],
    verified: true,
    trending: true,
    applyLink: "https://careers.infosys.com",
  },
  {
    id: 2,
    title: "Product Manager",
    company: "Flipkart",
    location: "Bengaluru, Karnataka",
    salary: "₹25-40 LPA",
    experience: "5-10 years",
    postedDays: 1,
    skills: ["Product Strategy", "Analytics", "Agile"],
    verified: true,
    trending: true,
    applyLink: "https://www.flipkartcareers.com",
  },
  {
    id: 3,
    title: "Full Stack Developer",
    company: "Razorpay",
    location: "Bengaluru, Karnataka",
    salary: "₹20-35 LPA",
    experience: "3-6 years",
    postedDays: 3,
    skills: ["React", "Go", "PostgreSQL"],
    verified: true,
    trending: false,
    applyLink: "https://razorpay.com/careers",
  },
  {
    id: 4,
    title: "Data Scientist",
    company: "Swiggy",
    location: "Bengaluru, Karnataka",
    salary: "₹22-38 LPA",
    experience: "3-6 years",
    postedDays: 4,
    skills: ["Python", "ML", "Deep Learning"],
    verified: true,
    trending: true,
    applyLink: "https://careers.swiggy.com",
  },
  {
    id: 5,
    title: "DevOps Engineer",
    company: "Paytm",
    location: "Noida, UP",
    salary: "₹15-25 LPA",
    experience: "2-5 years",
    postedDays: 1,
    skills: ["AWS", "Kubernetes", "Terraform"],
    verified: true,
    trending: false,
    applyLink: "https://paytm.com/careers",
  },
  {
    id: 6,
    title: "UI/UX Designer",
    company: "CRED",
    location: "Bengaluru, Karnataka",
    salary: "₹18-30 LPA",
    experience: "3-6 years",
    postedDays: 5,
    skills: ["Figma", "User Research", "Prototyping"],
    verified: true,
    trending: false,
    applyLink: "https://cred.club/careers",
  },
];

const JobsPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("");

  const filteredJobs = verifiedJobs.filter((job) => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.skills.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesLocation = !locationFilter || job.location.toLowerCase().includes(locationFilter.toLowerCase());
    return matchesSearch && matchesLocation;
  });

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
              Verified <span className="gradient-text">Job Opportunities</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              All jobs are from trusted companies with verified credentials. Apply directly with confidence.
            </p>
          </motion.div>

          {/* Search & Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-4 md:p-6 mb-8"
          >
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search jobs, companies, or skills..."
                  className="h-12 pl-12 bg-muted/50 border-muted"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="w-full md:w-64 relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Location..."
                  className="h-12 pl-12 bg-muted/50 border-muted"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                />
              </div>
              <Button className="h-12 px-6 btn-primary-gradient">
                <Filter className="mr-2 h-4 w-4" />
                Filters
              </Button>
            </div>
          </motion.div>

          {/* Results Count */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-6 flex items-center justify-between"
          >
            <p className="text-muted-foreground">
              Showing <span className="text-foreground font-medium">{filteredJobs.length}</span> verified jobs
            </p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle className="h-4 w-4 text-success" />
              All companies verified
            </div>
          </motion.div>

          {/* Job Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredJobs.map((job, index) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
                className="job-card"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center flex-shrink-0">
                      <Building2 className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{job.title}</h3>
                        {job.trending && (
                          <span className="flex items-center gap-1 text-xs text-warning">
                            <TrendingUp className="h-3 w-3" />
                            Trending
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{job.company}</p>
                    </div>
                  </div>
                  {job.verified && (
                    <span className="verified-badge">
                      <CheckCircle className="h-3 w-3" />
                      Verified
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {job.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <IndianRupee className="h-4 w-4" />
                    {job.salary}
                  </span>
                  <span className="flex items-center gap-1">
                    <Briefcase className="h-4 w-4" />
                    {job.experience}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {job.postedDays}d ago
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {job.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 rounded-full bg-muted text-xs font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <Button 
                  className="w-full btn-primary-gradient"
                  onClick={() => window.open(job.applyLink, "_blank")}
                >
                  Apply Now
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Button>
              </motion.div>
            ))}
          </div>

          {/* No Results */}
          {filteredJobs.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <Briefcase className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-display text-xl font-semibold mb-2">No jobs found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search or filters
              </p>
            </motion.div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default JobsPage;
