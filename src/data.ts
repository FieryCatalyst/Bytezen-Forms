import type { DepartmentOption } from './types'

export const techDepartments: DepartmentOption[] = [
  {
    id: 'data-analysis',
    label: 'Data Analysis',
    description:
      'Work with data, Excel files and datasets, clean and organize information, perform analysis using Python/Pandas, extract insights, and present findings clearly.',
  },
  {
    id: 'basic-it-tools',
    label: 'Basic IT Tools',
    description:
      'Learn and work with essential tools such as Microsoft Excel, Word, PowerPoint and other Microsoft Office tools for efficient digital work.',
  },
  {
    id: 'digital-marketing',
    label: 'Digital Marketing',
    description:
      'Create posters and promotional content, work on advertisements and campaigns, manage digital presence, build portfolios, and explore AI-powered website creation and other digital tools.',
  },
  {
    id: 'prompt-engineering',
    label: 'Prompt Engineering',
    description:
      'Work with Generative AI, learn how to write effective prompts, experiment with AI tools, and use AI to improve productivity, content creation and problem solving.',
  },
]

export const nonTechDepartments: DepartmentOption[] = [
  {
    id: 'admin-logistics',
    label: 'Admin & Logistics',
    description:
      "Handle coordination, planning, documentation, event logistics and smooth execution of ByteZen activities.",
  },
  {
    id: 'pr-social-media',
    label: 'PR & Social Media',
    description:
      "Manage ByteZen's social presence, communication, announcements, outreach and social media strategy.",
  },
  {
    id: 'photography',
    label: 'Photography',
    description:
      'Cover ByteZen events, capture photographs and create visual content for documentation and social media.',
  },
  {
    id: 'creative',
    label: 'Creative',
    description:
      'Work on creative concepts, visual ideas, posters, branding and other creative requirements.',
  },
  {
    id: 'editorial',
    label: 'Editorial',
    description:
      'Work on writing, editing, proofreading, articles, captions, documentation and other written content.',
  },
  {
    id: 'sponsorship',
    label: 'Sponsorship',
    description:
      'Research potential sponsors, prepare sponsorship proposals, communicate with organizations and help build external partnerships.',
  },
]

export const skillOptions = [
  'Python',
  'Pandas',
  'Excel',
  'Microsoft Office',
  'Data Analysis',
  'Generative AI',
  'Prompt Engineering',
  'Digital Marketing',
  'Graphic Design',
  'Social Media',
  'Photography',
  'Video Editing',
  'Content Writing',
  'Public Relations',
  'Event Management',
  'Communication',
  'Management',
  'Research',
]

export const appSteps = [
  { key: 'personal', label: 'Personal' },
  { key: 'departments', label: 'Departments' },
  { key: 'skills', label: 'Skills' },
  { key: 'experience', label: 'Experience' },
  { key: 'bytezen', label: 'ByteZen' },
  { key: 'review', label: 'Review' },
] as const

export const statusOptions = ['New', 'Shortlisted', 'Interview', 'Selected', 'Rejected']
