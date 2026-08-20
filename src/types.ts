export type DepartmentOption = {
  id: string
  label: string
  description: string
}

export type StepKey =
  | 'personal'
  | 'departments'
  | 'skills'
  | 'experience'
  | 'bytezen'
  | 'review'

export type ApplicationStatus =
  | 'New'
  | 'Shortlisted'
  | 'Interview'
  | 'Selected'
  | 'Rejected'

export type ApplicationForm = {
  fullName: string
  email: string
  phone: string
  course: string
  year: string
  section: string
  rollNumber: string
  linkedinUrl: string
  portfolioUrl: string
  techDepartment: string
  nonTechDepartment: string
  skills: string[]
  previousProjects: string
  societyExperience: string
  internshipExperience: string
  achievements: string
  portfolioLinks: string
  whyBytezen: string
  contribution: string
  proudProject: string
  learningGoals: string
  creativeAnswer: string
}

export type ApplicationRecord = ApplicationForm & {
  id?: string
  application_id?: string
  created_at?: string
  application_status?: ApplicationStatus
}

export type AdminUser = {
  id: string
  email: string
}
