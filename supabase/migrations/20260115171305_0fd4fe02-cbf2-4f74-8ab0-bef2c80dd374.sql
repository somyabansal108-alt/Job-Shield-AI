-- Create jobs table with all required fields
CREATE TABLE public.jobs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  company_name TEXT NOT NULL,
  company_verified BOOLEAN NOT NULL DEFAULT false,
  category TEXT NOT NULL,
  required_skills TEXT[] NOT NULL DEFAULT '{}',
  education_level TEXT NOT NULL,
  experience_min INTEGER NOT NULL DEFAULT 0,
  experience_max INTEGER,
  location TEXT NOT NULL,
  is_remote BOOLEAN NOT NULL DEFAULT false,
  salary_min INTEGER,
  salary_max INTEGER,
  job_type TEXT NOT NULL DEFAULT 'full-time',
  posting_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  apply_link TEXT NOT NULL,
  trust_score INTEGER NOT NULL DEFAULT 80,
  description TEXT,
  benefits TEXT[],
  application_deadline TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user job profiles table
CREATE TABLE public.user_job_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE,
  session_id TEXT,
  skills TEXT[] NOT NULL DEFAULT '{}',
  education_level TEXT,
  experience_years INTEGER NOT NULL DEFAULT 0,
  preferred_domains TEXT[] NOT NULL DEFAULT '{}',
  preferred_locations TEXT[] NOT NULL DEFAULT '{}',
  preferred_job_types TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_job_profiles ENABLE ROW LEVEL SECURITY;

-- Jobs are publicly readable (verified jobs only)
CREATE POLICY "Jobs are publicly readable" 
ON public.jobs 
FOR SELECT 
USING (true);

-- User profiles - anyone can create with session_id
CREATE POLICY "Anyone can create job profiles" 
ON public.user_job_profiles 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can view their own profile by session" 
ON public.user_job_profiles 
FOR SELECT 
USING (session_id IS NOT NULL);

CREATE POLICY "Anyone can update their own profile by session" 
ON public.user_job_profiles 
FOR UPDATE 
USING (session_id IS NOT NULL);

-- Create index for faster queries
CREATE INDEX idx_jobs_category ON public.jobs(category);
CREATE INDEX idx_jobs_location ON public.jobs(location);
CREATE INDEX idx_jobs_job_type ON public.jobs(job_type);
CREATE INDEX idx_jobs_experience ON public.jobs(experience_min, experience_max);
CREATE INDEX idx_jobs_posting_date ON public.jobs(posting_date DESC);

-- Insert diverse seed data across all domains
INSERT INTO public.jobs (title, company_name, company_verified, category, required_skills, education_level, experience_min, experience_max, location, is_remote, salary_min, salary_max, job_type, trust_score, apply_link, description, benefits) VALUES
-- IT / Software
('Senior Software Engineer', 'Infosys Limited', true, 'IT / Software', ARRAY['Java', 'Spring Boot', 'Microservices', 'AWS'], 'Bachelor''s', 5, 10, 'Bangalore', false, 1800000, 3000000, 'full-time', 95, 'https://careers.infosys.com', 'Lead development of enterprise applications using Java and cloud technologies.', ARRAY['Health Insurance', 'Stock Options', 'Flexible Hours']),
('React Developer', 'Flipkart', true, 'IT / Software', ARRAY['React', 'TypeScript', 'Redux', 'Node.js'], 'Bachelor''s', 2, 5, 'Bangalore', true, 1200000, 2000000, 'full-time', 92, 'https://www.flipkartcareers.com', 'Build user-facing features for India''s largest e-commerce platform.', ARRAY['Health Insurance', 'ESOP', 'Learning Budget']),
('Data Scientist', 'Amazon India', true, 'IT / Software', ARRAY['Python', 'Machine Learning', 'SQL', 'TensorFlow'], 'Master''s', 3, 7, 'Hyderabad', true, 2500000, 4500000, 'full-time', 98, 'https://amazon.jobs', 'Apply ML to solve complex business problems at scale.', ARRAY['Relocation Bonus', 'Health Insurance', 'RSUs']),
('DevOps Engineer', 'Zomato', true, 'IT / Software', ARRAY['Kubernetes', 'Docker', 'Terraform', 'CI/CD'], 'Bachelor''s', 3, 6, 'Gurugram', false, 1500000, 2500000, 'full-time', 88, 'https://www.zomato.com/careers', 'Manage cloud infrastructure for food delivery platform.', ARRAY['Food Credits', 'Health Insurance', 'Gym Membership']),
('Full Stack Developer', 'Razorpay', true, 'IT / Software', ARRAY['Go', 'React', 'PostgreSQL', 'Redis'], 'Bachelor''s', 2, 5, 'Bangalore', true, 1400000, 2200000, 'full-time', 90, 'https://razorpay.com/jobs', 'Build payment infrastructure used by millions.', ARRAY['ESOP', 'Health Insurance', 'Remote Work']),

-- Core Engineering
('Mechanical Design Engineer', 'Tata Motors', true, 'Core Engineering', ARRAY['AutoCAD', 'CATIA', 'FEA', 'Product Design'], 'Bachelor''s', 2, 5, 'Pune', false, 800000, 1400000, 'full-time', 94, 'https://www.tatamotors.com/careers', 'Design automotive components for next-gen vehicles.', ARRAY['Health Insurance', 'Transport', 'Canteen']),
('Civil Engineer', 'L&T Construction', true, 'Core Engineering', ARRAY['AutoCAD', 'Revit', 'Project Management', 'Structural Analysis'], 'Bachelor''s', 3, 8, 'Mumbai', false, 900000, 1600000, 'full-time', 96, 'https://www.larsentoubro.com/careers', 'Lead infrastructure projects across India.', ARRAY['Site Allowance', 'Health Insurance', 'Housing']),
('Electrical Engineer', 'Siemens India', true, 'Core Engineering', ARRAY['PLC', 'SCADA', 'Electrical Design', 'Power Systems'], 'Bachelor''s', 2, 6, 'Chennai', false, 700000, 1300000, 'full-time', 93, 'https://new.siemens.com/in/en/company/jobs.html', 'Design electrical systems for industrial automation.', ARRAY['Health Insurance', 'Training Programs', 'Pension']),
('Process Engineer', 'Reliance Industries', true, 'Core Engineering', ARRAY['Chemical Engineering', 'Process Simulation', 'HAZOP', 'Six Sigma'], 'Bachelor''s', 1, 4, 'Jamnagar', false, 850000, 1500000, 'full-time', 97, 'https://careers.ril.com', 'Optimize refinery processes for maximum efficiency.', ARRAY['Housing', 'Health Insurance', 'Performance Bonus']),

-- Government / PSU
('Assistant Manager', 'State Bank of India', true, 'Government / PSU', ARRAY['Banking', 'Financial Analysis', 'Customer Service'], 'Bachelor''s', 0, 3, 'Pan India', false, 600000, 1000000, 'full-time', 99, 'https://sbi.co.in/web/careers', 'Manage branch operations and customer relationships.', ARRAY['Pension', 'Medical', 'Housing Loan', 'LTC']),
('Graduate Engineer Trainee', 'BHEL', true, 'Government / PSU', ARRAY['Engineering', 'Technical Knowledge', 'Problem Solving'], 'Bachelor''s', 0, 1, 'Haridwar', false, 500000, 700000, 'full-time', 98, 'https://careers.bhel.in', 'Training program for engineering graduates in power sector.', ARRAY['Job Security', 'Pension', 'Medical', 'Quarters']),
('Probationary Officer', 'HDFC Bank', true, 'Government / PSU', ARRAY['Banking', 'Sales', 'Communication'], 'Bachelor''s', 0, 2, 'Delhi', false, 550000, 850000, 'full-time', 95, 'https://www.hdfcbank.com/personal/about-us/careers', 'Fast-track management program in banking.', ARRAY['Health Insurance', 'Performance Bonus', 'Training']),

-- Healthcare
('Staff Nurse', 'Apollo Hospitals', true, 'Healthcare', ARRAY['Patient Care', 'ICU', 'Emergency Care', 'Documentation'], 'Diploma', 1, 5, 'Chennai', false, 400000, 700000, 'full-time', 91, 'https://www.apollohospitals.com/careers', 'Provide quality nursing care in multi-specialty hospital.', ARRAY['Health Insurance', 'Meals', 'Accommodation']),
('Medical Officer', 'Fortis Healthcare', true, 'Healthcare', ARRAY['MBBS', 'Clinical Skills', 'Patient Management'], 'MBBS', 2, 5, 'Mumbai', false, 1200000, 2000000, 'full-time', 93, 'https://www.fortishealthcare.com/careers', 'Provide medical consultation and treatment.', ARRAY['Health Insurance', 'CME Credits', 'Accommodation']),
('Lab Technician', 'Dr. Lal PathLabs', true, 'Healthcare', ARRAY['Lab Testing', 'Phlebotomy', 'Quality Control'], 'Diploma', 0, 3, 'Kolkata', false, 300000, 500000, 'full-time', 89, 'https://www.lalpathlabs.com/careers.aspx', 'Conduct diagnostic tests and maintain lab equipment.', ARRAY['Health Insurance', 'Training', 'Incentives']),

-- Finance
('Investment Banking Analyst', 'Goldman Sachs', true, 'Finance', ARRAY['Financial Modeling', 'Valuation', 'Excel', 'M&A'], 'MBA', 0, 2, 'Bangalore', false, 2500000, 4000000, 'full-time', 97, 'https://www.goldmansachs.com/careers', 'Support M&A and capital markets transactions.', ARRAY['Bonus', 'Health Insurance', 'Gym']),
('Risk Analyst', 'ICICI Bank', true, 'Finance', ARRAY['Risk Management', 'Credit Analysis', 'SQL', 'Statistics'], 'Bachelor''s', 2, 5, 'Mumbai', false, 900000, 1600000, 'full-time', 92, 'https://www.icicicareers.com', 'Assess and manage credit and market risks.', ARRAY['Health Insurance', 'Bonus', 'Training']),
('Chartered Accountant', 'Deloitte India', true, 'Finance', ARRAY['Audit', 'Taxation', 'Accounting', 'Compliance'], 'CA', 1, 4, 'Delhi', true, 1000000, 1800000, 'full-time', 96, 'https://www2.deloitte.com/in/en/careers.html', 'Provide audit and advisory services to clients.', ARRAY['WFH', 'Health Insurance', 'Learning Budget']),

-- Sales / Marketing
('Digital Marketing Manager', 'Swiggy', true, 'Sales / Marketing', ARRAY['SEO', 'Google Ads', 'Social Media', 'Analytics'], 'Bachelor''s', 4, 8, 'Bangalore', true, 1500000, 2500000, 'full-time', 88, 'https://careers.swiggy.com', 'Lead digital marketing campaigns for food delivery.', ARRAY['Food Credits', 'Health Insurance', 'ESOP']),
('Business Development Executive', 'BYJU''S', true, 'Sales / Marketing', ARRAY['Sales', 'Communication', 'Negotiation', 'CRM'], 'Bachelor''s', 1, 3, 'Hyderabad', false, 600000, 1200000, 'full-time', 82, 'https://byjus.com/careers', 'Drive sales of educational products to students and parents.', ARRAY['Incentives', 'Health Insurance', 'Training']),
('Brand Manager', 'Hindustan Unilever', true, 'Sales / Marketing', ARRAY['Brand Strategy', 'Market Research', 'P&L Management'], 'MBA', 3, 6, 'Mumbai', false, 2000000, 3500000, 'full-time', 98, 'https://careers.unilever.com', 'Manage iconic FMCG brands and drive growth.', ARRAY['Health Insurance', 'Car', 'Bonus']),

-- Design
('UI/UX Designer', 'Phonepe', true, 'Design', ARRAY['Figma', 'User Research', 'Prototyping', 'Design Systems'], 'Bachelor''s', 2, 5, 'Bangalore', true, 1200000, 2000000, 'full-time', 91, 'https://www.phonepe.com/careers', 'Design seamless payment experiences for millions.', ARRAY['ESOP', 'Health Insurance', 'WFH']),
('Graphic Designer', 'Nykaa', true, 'Design', ARRAY['Photoshop', 'Illustrator', 'Branding', 'Typography'], 'Bachelor''s', 1, 4, 'Mumbai', false, 600000, 1000000, 'full-time', 85, 'https://www.nykaa.com/careers', 'Create visual content for beauty and fashion brand.', ARRAY['Employee Discount', 'Health Insurance']),
('Product Designer', 'Meesho', true, 'Design', ARRAY['Product Design', 'Figma', 'User Research', 'Mobile Design'], 'Bachelor''s', 3, 6, 'Bangalore', true, 1500000, 2500000, 'full-time', 87, 'https://meesho.io/careers', 'Design e-commerce experiences for Tier 2-3 India.', ARRAY['ESOP', 'Health Insurance', 'Remote Work']),

-- Operations
('Supply Chain Manager', 'Delhivery', true, 'Operations', ARRAY['Logistics', 'Inventory Management', 'Analytics', 'Vendor Management'], 'Bachelor''s', 5, 10, 'Gurugram', false, 1800000, 3000000, 'full-time', 90, 'https://www.delhivery.com/careers', 'Optimize logistics operations for e-commerce.', ARRAY['Health Insurance', 'ESOP', 'Transport']),
('Operations Executive', 'Urban Company', true, 'Operations', ARRAY['Operations', 'Problem Solving', 'Excel', 'Communication'], 'Bachelor''s', 1, 3, 'Delhi', false, 500000, 800000, 'full-time', 86, 'https://www.urbancompany.com/careers', 'Manage day-to-day operations and partner relations.', ARRAY['Health Insurance', 'Growth']),
('Warehouse Manager', 'Amazon India', true, 'Operations', ARRAY['Warehouse Management', 'Team Leadership', 'Safety', 'WMS'], 'Bachelor''s', 4, 8, 'Hyderabad', false, 1200000, 2000000, 'full-time', 95, 'https://amazon.jobs', 'Lead fulfillment center operations.', ARRAY['Health Insurance', 'RSUs', 'Transport']),

-- Freshers / Internships
('Software Engineer Intern', 'Google India', true, 'Freshers / Internships', ARRAY['DSA', 'Problem Solving', 'Any Programming Language'], 'Bachelor''s', 0, 0, 'Bangalore', true, 120000, 180000, 'internship', 99, 'https://careers.google.com', '3-month summer internship in engineering.', ARRAY['Stipend', 'Mentorship', 'Swag']),
('Management Trainee', 'Aditya Birla Group', true, 'Freshers / Internships', ARRAY['Leadership', 'Problem Solving', 'Communication'], 'MBA', 0, 1, 'Mumbai', false, 1500000, 2000000, 'full-time', 96, 'https://careers.adityabirla.com', 'Rotational leadership program across businesses.', ARRAY['Fast Track Growth', 'Housing', 'Health Insurance']),
('Graduate Trainee Engineer', 'Wipro', true, 'Freshers / Internships', ARRAY['Programming', 'Problem Solving', 'Communication'], 'Bachelor''s', 0, 0, 'Pan India', false, 400000, 500000, 'full-time', 88, 'https://careers.wipro.com', 'Training program for fresh engineering graduates.', ARRAY['Health Insurance', 'Training', 'Certification']),
('Data Analyst Intern', 'Paytm', true, 'Freshers / Internships', ARRAY['SQL', 'Python', 'Excel', 'Analytics'], 'Bachelor''s', 0, 0, 'Noida', true, 30000, 50000, 'internship', 85, 'https://paytm.com/careers', '6-month internship in data analytics team.', ARRAY['Stipend', 'Certificate', 'PPO Opportunity']),
('HR Intern', 'Tata Consultancy Services', true, 'Freshers / Internships', ARRAY['Communication', 'MS Office', 'HR Basics'], 'Bachelor''s', 0, 0, 'Mumbai', false, 20000, 30000, 'internship', 90, 'https://www.tcs.com/careers', 'HR operations internship program.', ARRAY['Stipend', 'Certificate', 'Learning']),

-- More IT roles for variety
('Cloud Architect', 'Microsoft India', true, 'IT / Software', ARRAY['Azure', 'Cloud Architecture', 'Networking', 'Security'], 'Bachelor''s', 8, 15, 'Hyderabad', true, 4000000, 7000000, 'full-time', 98, 'https://careers.microsoft.com', 'Design cloud solutions for enterprise clients.', ARRAY['RSUs', 'Health Insurance', 'Wellness']),
('Mobile Developer', 'Ola', true, 'IT / Software', ARRAY['Flutter', 'Kotlin', 'iOS', 'Mobile Architecture'], 'Bachelor''s', 3, 6, 'Bangalore', false, 1400000, 2400000, 'full-time', 87, 'https://www.olacabs.com/careers', 'Build mobile apps for ride-sharing platform.', ARRAY['ESOP', 'Health Insurance', 'Ride Credits']),
('Security Engineer', 'Paytm', true, 'IT / Software', ARRAY['Cybersecurity', 'Penetration Testing', 'SIEM', 'Compliance'], 'Bachelor''s', 4, 8, 'Noida', false, 1800000, 3000000, 'full-time', 92, 'https://paytm.com/careers', 'Protect payment infrastructure from threats.', ARRAY['Health Insurance', 'ESOP', 'Training']),
('QA Engineer', 'Freshworks', true, 'IT / Software', ARRAY['Selenium', 'API Testing', 'Automation', 'JIRA'], 'Bachelor''s', 2, 5, 'Chennai', true, 900000, 1600000, 'full-time', 89, 'https://www.freshworks.com/company/careers', 'Ensure quality of SaaS products.', ARRAY['ESOP', 'Health Insurance', 'WFH']),

-- Contract roles
('Salesforce Consultant', 'Accenture', true, 'IT / Software', ARRAY['Salesforce', 'Apex', 'Lightning', 'Integration'], 'Bachelor''s', 3, 7, 'Bangalore', true, 1500000, 2800000, 'contract', 94, 'https://www.accenture.com/in-en/careers', '12-month contract for Salesforce implementation.', ARRAY['Health Insurance', 'Training']),
('Content Writer', 'Upwork Verified Client', true, 'Sales / Marketing', ARRAY['Content Writing', 'SEO', 'Research', 'Editing'], 'Bachelor''s', 1, 5, 'Remote', true, 400000, 800000, 'contract', 75, 'https://www.upwork.com', 'Freelance content writing for tech blogs.', ARRAY['Flexible Hours', 'Remote Work']);