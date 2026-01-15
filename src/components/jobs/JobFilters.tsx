import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Search,
  MapPin,
  Filter,
  X,
  Briefcase,
  GraduationCap,
  IndianRupee,
} from 'lucide-react';

interface FilterOptions {
  categories: string[];
  locations: string[];
  jobTypes: string[];
}

interface JobFiltersProps {
  onFilterChange: (filters: any) => void;
  filterOptions: FilterOptions;
  loading?: boolean;
}

export function JobFilters({ onFilterChange, filterOptions, loading }: JobFiltersProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [location, setLocation] = useState('all');
  const [jobType, setJobType] = useState('all');
  const [experienceYears, setExperienceYears] = useState<number | undefined>();
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSearch = () => {
    const filters: any = {};
    if (search) filters.search = search;
    if (category !== 'all') filters.category = category;
    if (location !== 'all') filters.location = location;
    if (jobType !== 'all') filters.jobType = jobType;
    if (experienceYears !== undefined) filters.experienceYears = experienceYears;
    if (verifiedOnly) filters.verifiedOnly = verifiedOnly;
    
    onFilterChange(filters);
  };

  const handleReset = () => {
    setSearch('');
    setCategory('all');
    setLocation('all');
    setJobType('all');
    setExperienceYears(undefined);
    setVerifiedOnly(true);
    onFilterChange({});
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-4 md:p-6 mb-8"
    >
      {/* Main Search Row */}
      <div className="flex flex-col lg:flex-row gap-4 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search jobs, companies, or skills..."
            className="h-12 pl-12 bg-muted/50 border-muted"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyPress={handleKeyPress}
          />
        </div>

        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-full lg:w-48 h-12 bg-muted/50 border-muted">
            <Briefcase className="h-4 w-4 mr-2 text-muted-foreground" />
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {filterOptions.categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={location} onValueChange={setLocation}>
          <SelectTrigger className="w-full lg:w-48 h-12 bg-muted/50 border-muted">
            <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
            <SelectValue placeholder="Location" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Locations</SelectItem>
            {filterOptions.locations.map((loc) => (
              <SelectItem key={loc} value={loc}>
                {loc}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button 
          className="h-12 px-6 btn-primary-gradient"
          onClick={handleSearch}
          disabled={loading}
        >
          <Search className="mr-2 h-4 w-4" />
          Search
        </Button>

        <Button
          variant="outline"
          className="h-12 px-4"
          onClick={() => setShowAdvanced(!showAdvanced)}
        >
          <Filter className="mr-2 h-4 w-4" />
          {showAdvanced ? 'Less' : 'More'}
        </Button>
      </div>

      {/* Advanced Filters */}
      <AnimatePresence>
        {showAdvanced && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-border/50 pt-4 mt-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Select value={jobType} onValueChange={setJobType}>
                <SelectTrigger className="h-12 bg-muted/50 border-muted">
                  <SelectValue placeholder="Job Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="full-time">Full-time</SelectItem>
                  <SelectItem value="internship">Internship</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                </SelectContent>
              </Select>

              <div className="relative">
                <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="number"
                  placeholder="Experience (years)"
                  className="h-12 pl-12 bg-muted/50 border-muted"
                  value={experienceYears ?? ''}
                  onChange={(e) => setExperienceYears(e.target.value ? parseInt(e.target.value) : undefined)}
                  min={0}
                  max={30}
                />
              </div>

              <div className="flex items-center gap-3 h-12 px-4 bg-muted/50 rounded-xl border border-muted">
                <Switch
                  id="verified"
                  checked={verifiedOnly}
                  onCheckedChange={setVerifiedOnly}
                />
                <Label htmlFor="verified" className="text-sm cursor-pointer">
                  Verified companies only
                </Label>
              </div>

              <Button
                variant="ghost"
                onClick={handleReset}
                className="h-12"
              >
                <X className="mr-2 h-4 w-4" />
                Reset Filters
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
