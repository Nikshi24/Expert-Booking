require('dotenv').config();
const mongoose = require('mongoose');
const Expert = require('../models/Expert');
console.log(process.env.MONGODB_URI);
const generateSlots = () => {
  const slots = [];
  const today = new Date();
  const times = ['09:00','10:00','11:00','12:00','14:00','15:00','16:00','17:00'];
  
  for (let d = 1; d <= 14; d++) {
    const date = new Date(today);
    date.setDate(today.getDate() + d);
    if (date.getDay() === 0 || date.getDay() === 6) continue; // Skip weekends
    const dateStr = date.toISOString().split('T')[0];
    times.forEach(time => {
      slots.push({ date: dateStr, time, isBooked: false });
    });
  }
  return slots;
};

const experts = [
  {
    name: 'Dr. Sarah Chen',
    category: 'Technology',
    experience: 12,
    rating: 4.9,
    bio: 'AI/ML researcher with 12 years building scalable systems at Google and OpenAI. Specializes in LLMs, computer vision, and MLOps.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
    specializations: ['Machine Learning', 'LLMs', 'Python', 'MLOps'],
    hourlyRate: 250,
    availableSlots: generateSlots(),
  },
   {
  name: 'Michael Torres',
  category: 'Technology',
  experience: 10,
  rating: 4.7,
  bio: 'Senior backend engineer specializing in scalable APIs, cloud architecture, and distributed systems.',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=michael',
  specializations: ['Node.js', 'AWS', 'Microservices', 'System Design'],
  hourlyRate: 220,
  availableSlots: generateSlots(),
},
{
  name: 'Emma Wilson',
  category: 'Marketing',
  experience: 8,
  rating: 4.6,
  bio: 'Growth marketing consultant helping startups scale through SEO, paid ads, and branding.',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=emma',
  specializations: ['SEO', 'Branding', 'Paid Ads', 'Growth Marketing'],
  hourlyRate: 180,
  availableSlots: generateSlots(),
},
{
  name: 'Daniel Lee',
  category: 'Business',
  experience: 13,
  rating: 4.8,
  bio: 'Business strategist with expertise in startup scaling, operations, and fundraising.',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=daniel',
  specializations: ['Operations', 'Fundraising', 'Startups', 'Strategy'],
  hourlyRate: 260,
  availableSlots: generateSlots(),
},
{
  name: 'Olivia Brown',
  category: 'Design',
  experience: 9,
  rating: 4.7,
  bio: 'UI/UX designer focused on product design, accessibility, and user-centered experiences.',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=olivia',
  specializations: ['UI Design', 'UX Research', 'Figma', 'Accessibility'],
  hourlyRate: 190,
  availableSlots: generateSlots(),
},
{
  name: 'Ethan Walker',
  category: 'Finance',
  experience: 15,
  rating: 4.9,
  bio: 'Financial advisor and investment strategist helping clients manage wealth effectively.',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ethan',
  specializations: ['Investments', 'Wealth Management', 'Stocks', 'Portfolio'],
  hourlyRate: 320,
  availableSlots: generateSlots(),
},
{
  name: 'Sophia Green',
  category: 'Health',
  experience: 7,
  rating: 4.5,
  bio: 'Certified nutritionist and wellness coach helping professionals build healthy lifestyles.',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sophia',
  specializations: ['Nutrition', 'Fitness', 'Wellness', 'Lifestyle'],
  hourlyRate: 140,
  availableSlots: generateSlots(),
},
{
  name: 'Liam Carter',
  category: 'Legal',
  experience: 12,
  rating: 4.8,
  bio: 'Corporate lawyer specializing in contracts, startups, and intellectual property law.',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=liam',
  specializations: ['Contracts', 'IP Law', 'Corporate Law', 'Compliance'],
  hourlyRate: 350,
  availableSlots: generateSlots(),
},
{
  name: 'Ava Scott',
  category: 'Education',
  experience: 11,
  rating: 4.7,
  bio: 'Education consultant and mentor helping students and educators improve learning outcomes.',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ava',
  specializations: ['EdTech', 'Curriculum', 'Teaching', 'Mentoring'],
  hourlyRate: 160,
  availableSlots: generateSlots(),
},
{
  name: 'Noah Adams',
  category: 'Technology',
  experience: 16,
  rating: 4.9,
  bio: 'DevOps architect with expertise in Kubernetes, CI/CD pipelines, and cloud infrastructure.',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=noah',
  specializations: ['DevOps', 'Docker', 'Kubernetes', 'CI/CD'],
  hourlyRate: 300,
  availableSlots: generateSlots(),
},
{
  name: 'Mia Robinson',
  category: 'Design',
  experience: 6,
  rating: 4.5,
  bio: 'Creative designer specializing in branding, illustrations, and digital experiences.',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mia',
  specializations: ['Branding', 'Illustrations', 'Photoshop', 'Creative Design'],
  hourlyRate: 150,
  availableSlots: generateSlots(),
},
{
  name: 'James Hall',
  category: 'Business',
  experience: 14,
  rating: 4.8,
  bio: 'Management consultant helping organizations improve efficiency and team productivity.',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=james',
  specializations: ['Management', 'Leadership', 'Operations', 'Consulting'],
  hourlyRate: 280,
  availableSlots: generateSlots(),
},
{
  name: 'Charlotte Young',
  category: 'Marketing',
  experience: 10,
  rating: 4.7,
  bio: 'Social media strategist helping brands grow engagement and online visibility.',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=charlotte',
  specializations: ['Social Media', 'Content Strategy', 'Instagram', 'Brand Growth'],
  hourlyRate: 170,
  availableSlots: generateSlots(),
},
{
  name: 'Benjamin King',
  category: 'Finance',
  experience: 18,
  rating: 4.9,
  bio: 'Former investment banker with expertise in corporate finance and risk management.',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=benjamin',
  specializations: ['Corporate Finance', 'Risk Management', 'M&A', 'Investments'],
  hourlyRate: 400,
  availableSlots: generateSlots(),
},
{
  name: 'Harper Allen',
  category: 'Health',
  experience: 9,
  rating: 4.6,
  bio: 'Mental wellness coach helping individuals manage stress and improve productivity.',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=harper',
  specializations: ['Mental Health', 'Stress Management', 'Coaching', 'Mindfulness'],
  hourlyRate: 130,
  availableSlots: generateSlots(),
},
{
  name: 'Lucas White',
  category: 'Technology',
  experience: 12,
  rating: 4.8,
  bio: 'Full-stack engineer with expertise in React, Node.js, and scalable SaaS applications.',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lucas',
  specializations: ['React', 'Node.js', 'MongoDB', 'SaaS'],
  hourlyRate: 240,
  availableSlots: generateSlots(),
},
  {
    name: 'Marcus Williams',
    category: 'Business',
    experience: 18,
    rating: 4.8,
    bio: 'Serial entrepreneur and ex-McKinsey consultant. Has helped 50+ startups raise $200M+ in funding. Expert in GTM strategy and fundraising.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=marcus',
    specializations: ['Fundraising', 'GTM Strategy', 'Product-Market Fit', 'Operations'],
    hourlyRate: 300,
    availableSlots: generateSlots(),
  },
  {
    name: 'Priya Sharma',
    category: 'Design',
    experience: 9,
    rating: 4.7,
    bio: 'Lead UX Designer at Airbnb. Pioneered design systems used by millions. Specializes in product design, user research, and brand identity.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya',
    specializations: ['UX Design', 'Design Systems', 'User Research', 'Figma'],
    hourlyRate: 180,
    availableSlots: generateSlots(),
  },
  {
    name: 'James Rodriguez',
    category: 'Finance',
    experience: 15,
    rating: 4.9,
    bio: 'Former Goldman Sachs VP, CFA charterholder. Expert in investment strategy, portfolio management, and startup financial modeling.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=james',
    specializations: ['Investment Strategy', 'Financial Modeling', 'Valuation', 'M&A'],
    hourlyRate: 350,
    availableSlots: generateSlots(),
  },
  {
    name: 'Anika Patel',
    category: 'Marketing',
    experience: 10,
    rating: 4.6,
    bio: 'Growth marketing expert who scaled Notion and Figma\'s user base. 0 to 10M users playbook. Deep expertise in SEO, content, and paid acquisition.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=anika',
    specializations: ['Growth Marketing', 'SEO', 'Paid Acquisition', 'Content Strategy'],
    hourlyRate: 200,
    availableSlots: generateSlots(),
  },
  {
    name: 'Dr. Kevin Park',
    category: 'Health',
    experience: 20,
    rating: 4.8,
    bio: 'Board-certified physician and health tech advisor. Helped build telehealth platforms reaching 2M patients. Expert in digital health strategy.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=kevin',
    specializations: ['Digital Health', 'Telehealth', 'Health Tech', 'Clinical Strategy'],
    hourlyRate: 275,
    availableSlots: generateSlots(),
  },
  {
    name: 'Rachel Thompson',
    category: 'Legal',
    experience: 16,
    rating: 4.7,
    bio: 'Tech attorney at Cooley LLP. Specializes in startup law, IP protection, and SaaS contracts. Has handled 200+ VC deals.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rachel',
    specializations: ['Startup Law', 'IP Protection', 'SaaS Contracts', 'VC Deals'],
    hourlyRate: 400,
    availableSlots: generateSlots(),
  },
  {
    name: 'David Kim',
    category: 'Technology',
    experience: 14,
    rating: 4.8,
    bio: 'Principal Engineer at Netflix. Distributed systems expert. Built infrastructure serving 250M users globally. Speaks on system design worldwide.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=david',
    specializations: ['System Design', 'Distributed Systems', 'Microservices', 'AWS'],
    hourlyRate: 280,
    availableSlots: generateSlots(),
  },
  {
    name: 'Sofia Martinez',
    category: 'Education',
    experience: 11,
    rating: 4.6,
    bio: 'EdTech entrepreneur and former Stanford lecturer. Built online courses with 500K+ students. Expert in curriculum design and learning science.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sofia',
    specializations: ['Curriculum Design', 'EdTech', 'Online Learning', 'Instructional Design'],
    hourlyRate: 150,
    availableSlots: generateSlots(),
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/expert-booking');
    console.log('Connected to MongoDB');
    
    await Expert.deleteMany({});
    console.log('Cleared existing experts');
    
    await Expert.insertMany(experts);
    console.log(`✅ Seeded ${experts.length} experts`);
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
