import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { UserProfile } from '@/hooks/useJobs';
import {
  User,
  Sparkles,
  X,
  GraduationCap,
  MapPin,
  Briefcase,
  Code,
} from 'lucide-react';

interface UserProfileFormProps {
  onSubmit: (profile: UserProfile) => void;
  onClose: () => void;
}

const SKILL_SUGGESTIONS = [
  'React', 'JavaScript', 'Python', 'Java', 'Node.js', 'SQL', 'AWS', 'Docker',
  'TypeScript', 'Go', 'Kubernetes', 'Machine Learning', 'Data Analysis',
  'Project Management', 'Sales', 'Marketing', 'Excel', 'Communication',
  'AutoCAD', 'Figma', 'Photoshop', 'Financial Modeling', 'Accounting',
];

const DOMAINS = [
  'IT / Software',
  'Core Engineering',
  'Government / PSU',
  'Healthcare',
  'Finance',
  'Sales / Marketing',
  'Design',
  'Operations',
  'Freshers / Internships',
];

const LOCATIONS = [
  'Bangalore',
  'Mumbai',
  'Delhi',
  'Hyderabad',
  'Chennai',
  'Pune',
  'Kolkata',
  'Noida',
  'Gurugram',
  'Remote',
];

export function UserProfileForm({ onSubmit, onClose }: UserProfileFormProps) {
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [experienceYears, setExperienceYears] = useState(0);
  const [preferredDomains, setPreferredDomains] = useState<string[]>([]);
  const [preferredLocations, setPreferredLocations] = useState<string[]>([]);
  const [preferredJobTypes, setPreferredJobTypes] = useState<string[]>(['full-time']);

  const addSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
    }
    setSkillInput('');
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill));
  };

  const toggleDomain = (domain: string) => {
    if (preferredDomains.includes(domain)) {
      setPreferredDomains(preferredDomains.filter(d => d !== domain));
    } else {
      setPreferredDomains([...preferredDomains, domain]);
    }
  };

  const toggleLocation = (location: string) => {
    if (preferredLocations.includes(location)) {
      setPreferredLocations(preferredLocations.filter(l => l !== location));
    } else {
      setPreferredLocations([...preferredLocations, location]);
    }
  };

  const toggleJobType = (type: string) => {
    if (preferredJobTypes.includes(type)) {
      setPreferredJobTypes(preferredJobTypes.filter(t => t !== type));
    } else {
      setPreferredJobTypes([...preferredJobTypes, type]);
    }
  };

  const handleSubmit = () => {
    onSubmit({
      skills,
      experienceYears,
      preferredDomains,
      preferredLocations,
      preferredJobTypes,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 mb-8"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/20">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold">Personalize Your Job Search</h3>
            <p className="text-sm text-muted-foreground">
              Tell us about yourself to get better job matches
            </p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-muted rounded-lg">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-6">
        {/* Skills */}
        <div>
          <Label className="flex items-center gap-2 mb-3">
            <Code className="h-4 w-4" />
            Your Skills
          </Label>
          <div className="flex gap-2 mb-3">
            <Input
              placeholder="Add a skill..."
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addSkill(skillInput)}
              className="flex-1 bg-muted/50 border-muted"
            />
            <Button onClick={() => addSkill(skillInput)} variant="outline">
              Add
            </Button>
          </div>
          
          {/* Selected Skills */}
          {skills.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="flex items-center gap-1 px-3 py-1 rounded-full bg-primary/20 text-primary text-sm"
                >
                  {skill}
                  <button onClick={() => removeSkill(skill)} className="hover:text-primary/70">
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Suggestions */}
          <div className="flex flex-wrap gap-1">
            {SKILL_SUGGESTIONS.filter(s => !skills.includes(s)).slice(0, 8).map((skill) => (
              <button
                key={skill}
                onClick={() => addSkill(skill)}
                className="px-2 py-1 rounded text-xs text-muted-foreground hover:bg-muted transition-colors"
              >
                + {skill}
              </button>
            ))}
          </div>
        </div>

        {/* Experience */}
        <div>
          <Label className="flex items-center gap-2 mb-3">
            <GraduationCap className="h-4 w-4" />
            Experience (years)
          </Label>
          <Input
            type="number"
            min={0}
            max={30}
            value={experienceYears}
            onChange={(e) => setExperienceYears(parseInt(e.target.value) || 0)}
            className="w-32 bg-muted/50 border-muted"
          />
        </div>

        {/* Preferred Domains */}
        <div>
          <Label className="flex items-center gap-2 mb-3">
            <Briefcase className="h-4 w-4" />
            Preferred Domains
          </Label>
          <div className="flex flex-wrap gap-2">
            {DOMAINS.map((domain) => (
              <button
                key={domain}
                onClick={() => toggleDomain(domain)}
                className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                  preferredDomains.includes(domain)
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80'
                }`}
              >
                {domain}
              </button>
            ))}
          </div>
        </div>

        {/* Preferred Locations */}
        <div>
          <Label className="flex items-center gap-2 mb-3">
            <MapPin className="h-4 w-4" />
            Preferred Locations
          </Label>
          <div className="flex flex-wrap gap-2">
            {LOCATIONS.map((location) => (
              <button
                key={location}
                onClick={() => toggleLocation(location)}
                className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                  preferredLocations.includes(location)
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80'
                }`}
              >
                {location}
              </button>
            ))}
          </div>
        </div>

        {/* Job Type */}
        <div>
          <Label className="mb-3 block">Job Type</Label>
          <div className="flex flex-wrap gap-2">
            {['full-time', 'internship', 'contract'].map((type) => (
              <button
                key={type}
                onClick={() => toggleJobType(type)}
                className={`px-3 py-1.5 rounded-full text-sm capitalize transition-colors ${
                  preferredJobTypes.includes(type)
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <Button
          onClick={handleSubmit}
          className="w-full h-12 btn-primary-gradient"
          disabled={skills.length === 0}
        >
          <Sparkles className="mr-2 h-4 w-4" />
          Get Personalized Recommendations
        </Button>
      </div>
    </motion.div>
  );
}
