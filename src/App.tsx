import { useEffect, useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import './App.css'
import bytezenLogo from './assets/1000378030.jpg'
import { appSteps, nonTechDepartments, skillOptions, statusOptions, techDepartments } from './data'
import { demoMode, supabase } from './lib/supabase'
import type { ApplicationForm, ApplicationRecord, ApplicationStatus } from './types'

const emptyForm: ApplicationForm = {
  fullName: '',
  email: '',
  phone: '',
  course: '',
  year: '',
  section: '',
  rollNumber: '',
  linkedinUrl: '',
  portfolioUrl: '',
  techDepartment: '',
  nonTechDepartment: '',
  skills: [],
  previousProjects: '',
  societyExperience: '',
  internshipExperience: '',
  achievements: '',
  portfolioLinks: '',
  whyBytezen: '',
  contribution: '',
  proudProject: '',
  learningGoals: '',
  creativeAnswer: '',
}

const DEMO_APPLICATIONS_KEY = 'bytezen-demo-applications'
const DEMO_ADMIN_KEY = 'bytezen-demo-admin'
const FORM_CLOSES_AT = new Date('2026-09-12T00:00:00+05:30')
const DEMO_DEFAULTS: ApplicationRecord[] = [
  {
    id: 'demo-1',
    application_id: 'BZ-482731',
    created_at: '2026-08-18T12:00:00.000Z',
    fullName: 'Aarav Sharma',
    email: 'aarav@example.com',
    phone: '+91 9876543210',
    course: 'B.A. (Hons.)',
    year: '1st Year',
    section: 'A',
    rollNumber: '23DABC001',
    linkedinUrl: 'https://linkedin.com/in/aaravsharma',
    portfolioUrl: '',
    techDepartment: 'data-analysis',
    nonTechDepartment: 'creative',
    skills: ['Python', 'Pandas', 'Excel', 'Data Analysis'],
    previousProjects: 'Built a college data dashboard with Excel and Python.',
    societyExperience: 'Member of the college coding club.',
    internshipExperience: 'No internship yet.',
    achievements: 'Won a mini hackathon at college.',
    portfolioLinks: '',
    whyBytezen: 'I want to collaborate with driven students and build meaningful technology projects.',
    contribution: 'I can help with research, problem solving and event coordination.',
    proudProject: 'Created an attendance analytics dashboard for my department.',
    learningGoals: 'Learn product thinking and how to lead community tech projects.',
    creativeAnswer: 'I would design an AI-powered student productivity platform.',
    application_status: 'Shortlisted',
  },
  {
    id: 'demo-2',
    application_id: 'BZ-482732',
    created_at: '2026-08-20T08:20:00.000Z',
    fullName: 'Meher Singh',
    email: 'meher@example.com',
    phone: '+91 9123456789',
    course: 'B.Sc. (Hons.) Computer Science',
    year: '2nd Year',
    section: 'B',
    rollNumber: '23SC001',
    linkedinUrl: 'https://linkedin.com/in/mehersingh',
    portfolioUrl: 'https://meherportfolio.dev',
    techDepartment: 'digital-marketing',
    nonTechDepartment: 'pr-social-media',
    skills: ['Digital Marketing', 'Social Media', 'Graphic Design', 'Communication'],
    previousProjects: 'Promoted campus events on social channels.',
    societyExperience: 'Volunteer at the commerce society.',
    internshipExperience: 'Social media internship for a startup.',
    achievements: 'Created a college campaign that boosted event engagement.',
    portfolioLinks: 'https://behance.net/meher',
    whyBytezen: 'I want to help build a stronger student tech identity on campus.',
    contribution: 'I can handle campaigns, content and brand storytelling.',
    proudProject: 'Designed a social media strategy for a campus festival.',
    learningGoals: 'Learn community growth strategies and event promotion.',
    creativeAnswer: 'I would create a campus innovation challenge that brings students together.',
    application_status: 'New',
  },
]

const getDemoApplications = (): ApplicationRecord[] => {
  if (typeof window === 'undefined') return []
  const raw = localStorage.getItem(DEMO_APPLICATIONS_KEY)
  if (!raw) {
    localStorage.setItem(DEMO_APPLICATIONS_KEY, JSON.stringify(DEMO_DEFAULTS))
    return DEMO_DEFAULTS
  }

  try {
    return JSON.parse(raw) as ApplicationRecord[]
  } catch {
    return []
  }
}

const saveDemoApplications = (list: ApplicationRecord[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(DEMO_APPLICATIONS_KEY, JSON.stringify(list))
  }
}

const generateApplicationId = (existing: ApplicationRecord[] = []) => {
  let candidate = ''
  let attempts = 0
  do {
    attempts += 1
    const randomValue = Math.floor(100000 + Math.random() * 900000)
    candidate = `BZ-${randomValue}`
  } while (existing.some((item) => item.application_id === candidate) && attempts < 12)
  return candidate
}

const getDepartmentTitle = (id: string, category: 'tech' | 'nontech') => {
  const list = category === 'tech' ? techDepartments : nonTechDepartments
  return list.find((item) => item.id === id)?.label || 'Not selected'
}

const normalizeApplicationRecord = (record: Record<string, unknown>): ApplicationRecord => ({
  id: typeof record.id === 'string' ? record.id : undefined,
  application_id: typeof record.application_id === 'string' ? record.application_id : undefined,
  created_at: typeof record.created_at === 'string' ? record.created_at : undefined,
  fullName: String(record.full_name ?? ''),
  email: String(record.email ?? ''),
  phone: String(record.phone ?? ''),
  course: String(record.course ?? ''),
  year: String(record.year ?? ''),
  section: String(record.section ?? ''),
  rollNumber: String(record.roll_number ?? ''),
  linkedinUrl: String(record.linkedin_url ?? ''),
  portfolioUrl: String(record.portfolio_url ?? ''),
  techDepartment: String(record.tech_department ?? ''),
  nonTechDepartment: String(record.nontech_department ?? ''),
  skills: Array.isArray(record.skills) ? record.skills.map(String) : [],
  previousProjects: String(record.previous_projects ?? ''),
  societyExperience: String(record.society_experience ?? ''),
  internshipExperience: String(record.internship_experience ?? ''),
  achievements: String(record.achievements ?? ''),
  portfolioLinks: String(record.portfolio_links ?? ''),
  whyBytezen: String(record.why_bytezen ?? ''),
  contribution: String(record.contribution ?? ''),
  proudProject: String(record.proud_project ?? ''),
  learningGoals: String(record.learning_goals ?? ''),
  creativeAnswer: String(record.creative_answer ?? ''),
  application_status: (record.application_status as ApplicationStatus) || 'New',
})

const getStepValidation = (form: ApplicationForm, stepIndex: number) => {
  const errors: Record<string, string> = {}

  if (stepIndex === 0) {
    if (!form.fullName.trim()) errors.fullName = 'Full name is required.'
    if (!form.email.trim()) {
      errors.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.email = 'Please enter a valid email address.'
    }
    if (!form.phone.trim()) {
      errors.phone = 'Phone number is required.'
    } else if (form.phone.replace(/\D/g, '').length < 8) {
      errors.phone = 'Phone number is too short.'
    }
    if (!form.course.trim()) errors.course = 'Course is required.'
    if (!form.year.trim()) errors.year = 'Year is required.'
    if (!form.section.trim()) errors.section = 'Section is required.'
    if (!form.rollNumber.trim()) errors.rollNumber = 'Roll number is required.'
    if (form.linkedinUrl.trim() && !/^https?:\/\//i.test(form.linkedinUrl.trim())) {
      errors.linkedinUrl = 'LinkedIn URL should start with http:// or https://.'
    }
    if (form.portfolioUrl.trim() && !/^https?:\/\//i.test(form.portfolioUrl.trim())) {
      errors.portfolioUrl = 'Portfolio URL should start with http:// or https://.'
    }
  }

  if (stepIndex === 1) {
    if (!form.techDepartment) errors.techDepartment = 'Please choose one Tech department.'
    if (!form.nonTechDepartment) errors.nonTechDepartment = 'Please choose one Non-Tech department.'
  }

  if (stepIndex === 3) {
    if (!form.previousProjects.trim()) errors.previousProjects = 'Previous projects are required.'
    if (!form.societyExperience.trim()) errors.societyExperience = 'Society or club experience is required.'
    if (!form.internshipExperience.trim()) errors.internshipExperience = 'Internship or work experience is required.'
    if (!form.achievements.trim()) errors.achievements = 'Achievements are required.'
  }

  if (stepIndex === 4) {
    if (!form.whyBytezen.trim()) errors.whyBytezen = 'This answer is required.'
    if (!form.contribution.trim()) errors.contribution = 'This answer is required.'
    if (!form.proudProject.trim()) errors.proudProject = 'This answer is required.'
    if (!form.learningGoals.trim()) errors.learningGoals = 'This answer is required.' 
  }

  return errors
}

const isValidStep = (form: ApplicationForm, stepIndex: number) => {
  const errors = getStepValidation(form, stepIndex)
  return Object.keys(errors).length === 0
}

function App() {
  const [view, setView] = useState<'landing' | 'application' | 'success' | 'admin-login' | 'admin'>(() => {
    if (typeof window === 'undefined') return 'landing'
    if (window.location.pathname === '/admin') return 'admin-login'
    return demoMode && localStorage.getItem(DEMO_ADMIN_KEY) === 'true' ? 'admin' : 'landing'
  })
  const [currentStep, setCurrentStep] = useState(0)
  const [form, setForm] = useState<ApplicationForm>(() => {
    if (typeof window === 'undefined') return emptyForm
    const saved = localStorage.getItem('bytezen-recruitment-form')
    return saved ? ({ ...emptyForm, ...JSON.parse(saved) } as ApplicationForm) : emptyForm
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [applicationId, setApplicationId] = useState('')
  const [submittedSummary, setSubmittedSummary] = useState({ tech: '', nonTech: '' })
  const [selectedApplication, setSelectedApplication] = useState<ApplicationRecord | null>(null)
  const [applications, setApplications] = useState<ApplicationRecord[]>(() => getDemoApplications())
  const [adminLoggedIn, setAdminLoggedIn] = useState(() => (
    demoMode && typeof window !== 'undefined' && localStorage.getItem(DEMO_ADMIN_KEY) === 'true'
  ))
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [techFilter, setTechFilter] = useState('All')
  const [nonTechFilter, setNonTechFilter] = useState('All')
  const [yearFilter, setYearFilter] = useState('All')
  const [dateFilter, setDateFilter] = useState('')
  const [notice, setNotice] = useState('')
  const [isFormClosed, setIsFormClosed] = useState(() => new Date() >= FORM_CLOSES_AT)

  useEffect(() => {
    const remaining = FORM_CLOSES_AT.getTime() - Date.now()
    if (remaining <= 0) return

    const timer = window.setTimeout(() => setIsFormClosed(true), remaining)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    localStorage.setItem('bytezen-recruitment-form', JSON.stringify(form))
  }, [form])

  const totalApplications = useMemo(() => applications.length, [applications])

  const techBreakdown = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const dept of techDepartments) {
      counts[dept.id] = applications.filter((app) => app.techDepartment === dept.id).length
    }
    return counts
  }, [applications])

  const nonTechBreakdown = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const dept of nonTechDepartments) {
      counts[dept.id] = applications.filter((app) => app.nonTechDepartment === dept.id).length
    }
    return counts
  }, [applications])

  const selectedTechDept = useMemo(
    () => techDepartments.find((dept) => dept.id === form.techDepartment),
    [form.techDepartment],
  )

  const selectedNonTechDept = useMemo(
    () => nonTechDepartments.find((dept) => dept.id === form.nonTechDepartment),
    [form.nonTechDepartment],
  )

  const requiredSelectionComplete = Boolean(form.techDepartment && form.nonTechDepartment)

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const q = searchTerm.trim().toLowerCase()
      const matchesSearch =
        !q || [app.fullName, app.email, app.application_id ?? ''].join(' ').toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'All' || app.application_status === statusFilter
      const matchesTech = techFilter === 'All' || app.techDepartment === techFilter
      const matchesNonTech = nonTechFilter === 'All' || app.nonTechDepartment === nonTechFilter
      const matchesYear = yearFilter === 'All' || app.year === yearFilter
      const matchesDate = !dateFilter || (app.created_at || '').slice(0, 10) === dateFilter
      return matchesSearch && matchesStatus && matchesTech && matchesNonTech && matchesYear && matchesDate
    })
  }, [applications, dateFilter, nonTechFilter, searchTerm, statusFilter, techFilter, yearFilter])

  const setField = (name: keyof ApplicationForm, value: string | string[]) => {
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const toggleSkill = (skill: string) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((item) => item !== skill)
        : [...prev.skills, skill],
    }))
  }

  const selectTechDepartment = (departmentId: string) => {
    setForm((prev) => ({ ...prev, techDepartment: prev.techDepartment === departmentId ? '' : departmentId }))
    setErrors((prev) => ({ ...prev, techDepartment: '' }))
  }

  const selectNonTechDepartment = (departmentId: string) => {
    setForm((prev) => ({ ...prev, nonTechDepartment: prev.nonTechDepartment === departmentId ? '' : departmentId }))
    setErrors((prev) => ({ ...prev, nonTechDepartment: '' }))
  }

  const validateAndAdvance = () => {
    const nextErrors = getStepValidation(form, currentStep)
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleNext = () => {
    if (!validateAndAdvance()) return
    setCurrentStep((prev) => Math.min(prev + 1, appSteps.length - 1))
  }

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0))
  }

  async function loadDashboardData() {
    try {
      if (supabase && !demoMode) {
        const { data, error } = await supabase.from('applications').select('*').order('created_at', { ascending: false })
        if (error) throw new Error(error.message)
        setApplications((data || []).map((record) => normalizeApplicationRecord(record as Record<string, unknown>)))
        return
      }
      setApplications(getDemoApplications())
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to load applications.'
      setNotice(message)
    }
  }

  useEffect(() => {
    if (view !== 'admin') return
    // oxlint-disable-next-line react/set-state-in-effect
    void loadDashboardData()
  }, [view])

  const handleSubmitApplication = async () => {
    if (isFormClosed) {
      setNotice('The form is closed.')
      return
    }

    if (!validateAndAdvance()) return

    setIsSubmitting(true)
    setNotice('')

    try {
      const existingApps = getDemoApplications()
      const applicationIdValue = generateApplicationId(existingApps)
      const safeApplicationId = String(applicationIdValue)
      const payload: ApplicationRecord = {
        ...form,
        application_id: safeApplicationId,
        application_status: 'New',
        created_at: new Date().toISOString(),
      }

      if (supabase && !demoMode) {
        const { error } = await supabase.from('applications').insert([
          {
            application_id: payload.application_id,
            full_name: form.fullName,
            email: form.email,
            phone: form.phone,
            course: form.course,
            year: form.year,
            section: form.section,
            roll_number: form.rollNumber,
            linkedin_url: form.linkedinUrl,
            portfolio_url: form.portfolioUrl,
            tech_department: form.techDepartment,
            nontech_department: form.nonTechDepartment,
            skills: form.skills,
            previous_projects: form.previousProjects,
            society_experience: form.societyExperience,
            internship_experience: form.internshipExperience,
            achievements: form.achievements,
            portfolio_links: form.portfolioLinks,
            why_bytezen: form.whyBytezen,
            contribution: form.contribution,
            proud_project: form.proudProject,
            learning_goals: form.learningGoals,
            creative_answer: form.creativeAnswer,
            application_status: 'New',
          },
        ])

        if (error) throw new Error(error.message)
        setApplicationId(safeApplicationId)
        setSubmittedSummary({
          tech: getDepartmentTitle(payload.techDepartment, 'tech'),
          nonTech: getDepartmentTitle(payload.nonTechDepartment, 'nontech'),
        })
      } else {
        const updated = [...existingApps, payload]
        saveDemoApplications(updated)
        setApplications(updated)
        setApplicationId(safeApplicationId)
        setSubmittedSummary({
          tech: getDepartmentTitle(payload.techDepartment, 'tech'),
          nonTech: getDepartmentTitle(payload.nonTechDepartment, 'nontech'),
        })
      }

      setView('success')
      setCurrentStep(0)
      setForm(emptyForm)
      localStorage.removeItem('bytezen-recruitment-form')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to submit your application. Please try again.'
      setNotice(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAdminLogin = async () => {
    try {
      if (supabase && !demoMode) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: loginForm.email,
          password: loginForm.password,
        })
        if (error) throw new Error(error.message)
        setAdminLoggedIn(Boolean(data.user))
        setView('admin')
        return
      }

      if (!loginForm.email.trim() || !loginForm.password.trim()) {
        throw new Error('Enter admin email and password.')
      }

      setAdminLoggedIn(true)
      localStorage.setItem(DEMO_ADMIN_KEY, 'true')
      setView('admin')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to sign in.'
      setNotice(message)
    }
  }

  const handleAdminLogout = () => {
    if (supabase && !demoMode) {
      void supabase.auth.signOut()
    }
    setAdminLoggedIn(false)
    localStorage.removeItem(DEMO_ADMIN_KEY)
    setView('admin-login')
  }

  const updateApplicationStatus = async (targetId: string, nextStatus: string) => {
    try {
      if (supabase && !demoMode) {
        const { error } = await supabase
          .from('applications')
          .update({ application_status: nextStatus })
          .eq('id', targetId)
        if (error) throw new Error(error.message)
      } else {
        const updated = applications.map((app) =>
          app.id === targetId || app.application_id === targetId
            ? { ...app, application_status: nextStatus as ApplicationStatus }
            : app,
        )
        setApplications(updated)
        saveDemoApplications(updated)
      }

      const refreshed = applications.map((app) =>
        app.id === targetId || app.application_id === targetId
          ? { ...app, application_status: nextStatus as ApplicationStatus }
          : app,
      )
      setApplications(refreshed)
      setSelectedApplication((current) =>
        current && (current.id === targetId || current.application_id === targetId)
          ? { ...current, application_status: nextStatus as ApplicationStatus }
          : current,
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Status update failed.'
      setNotice(message)
    }
  }

  const exportApplications = () => {
    try {
      const rows = applications.map((app) => ({
        'Application ID': app.application_id || 'N/A',
        Timestamp: app.created_at || '',
        Name: app.fullName,
        Email: app.email,
        Phone: app.phone,
        Course: app.course,
        Year: app.year,
        Section: app.section,
        'Roll Number': app.rollNumber,
        'Tech Department': getDepartmentTitle(app.techDepartment, 'tech'),
        'Non-Tech Department': getDepartmentTitle(app.nonTechDepartment, 'nontech'),
        Skills: (app.skills || []).join(', '),
        'Previous Projects': app.previousProjects,
        'Society/Club Experience': app.societyExperience,
        'Internship/Work Experience': app.internshipExperience,
        Achievements: app.achievements,
        'Why ByteZen': app.whyBytezen,
        Contribution: app.contribution,
        'Proud Project': app.proudProject,
        'Learning Goals': app.learningGoals,
        'Creative Answer': app.creativeAnswer,
        'Application Status': app.application_status || 'New',
      }))

      const sheet = XLSX.utils.json_to_sheet(rows)
      const book = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(book, sheet, 'Applications')
      XLSX.writeFile(book, 'bytezen-recruitment-applications.xlsx')
    } catch {
      setNotice('The export failed. Please try again.')
    }
  }

  const renderInput = (
    label: string,
    value: string,
    onChange: (value: string) => void,
    placeholder: string,
    error?: string,
    type = 'text',
    required = true,
  ) => (
    <label className="field">
      <span className="field-label">
        {label}
        {required ? <em>*</em> : null}
      </span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={error ? 'input-error' : ''}
      />
      {error ? <small className="error-text">{error}</small> : null}
    </label>
  )

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="step-grid two-col">
            {renderInput('Full Name', form.fullName, (value) => setField('fullName', value), 'Enter your full name', errors.fullName)}
            {renderInput('Email', form.email, (value) => setField('email', value), 'your@email.com', errors.email, 'email')}
            {renderInput('Phone Number', form.phone, (value) => setField('phone', value), '+91 98765 43210', errors.phone)}
            {renderInput('Course', form.course, (value) => setField('course', value), 'B.A. (Hons.)', errors.course)}
            {renderInput('Year', form.year, (value) => setField('year', value), '1st Year', errors.year)}
            {renderInput('Section', form.section, (value) => setField('section', value), 'A', errors.section)}
            {renderInput('Roll Number', form.rollNumber, (value) => setField('rollNumber', value), '23DABC001', errors.rollNumber)}
            {renderInput('LinkedIn URL', form.linkedinUrl, (value) => setField('linkedinUrl', value), 'https://linkedin.com/in/yourname', errors.linkedinUrl, 'url', false)}
            {renderInput('Portfolio URL', form.portfolioUrl, (value) => setField('portfolioUrl', value), 'https://yourportfolio.dev', errors.portfolioUrl, 'url', false)}
          </div>
        )
      case 1:
        return (
          <div className="department-panel">
            <div className="department-group">
              <div className="section-headline">
                <span>TECH</span>
                <p>Choose exactly ONE</p>
              </div>
              <div className="card-grid">
                {techDepartments.map((dept) => (
                  <button
                    key={dept.id}
                    type="button"
                    className={`dept-card ${form.techDepartment === dept.id ? 'selected' : ''}`}
                    onClick={() => selectTechDepartment(dept.id)}
                  >
                    <div className="card-topline">
                      <span>{dept.label}</span>
                      {form.techDepartment === dept.id ? <span className="check-mark">✓</span> : null}
                    </div>
                    <p>{dept.description}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="department-group">
              <div className="section-headline">
                <span>NON-TECH</span>
                <p>Choose exactly ONE</p>
              </div>
              <div className="card-grid large-grid">
                {nonTechDepartments.map((dept) => (
                  <button
                    key={dept.id}
                    type="button"
                    className={`dept-card ${form.nonTechDepartment === dept.id ? 'selected' : ''}`}
                    onClick={() => selectNonTechDepartment(dept.id)}
                  >
                    <div className="card-topline">
                      <span>{dept.label}</span>
                      {form.nonTechDepartment === dept.id ? <span className="check-mark">✓</span> : null}
                    </div>
                    <p>{dept.description}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="selection-summary">
              <div>
                <span>YOUR SELECTION</span>
                <strong>TECH → {selectedTechDept ? selectedTechDept.label : 'Not selected'}</strong>
              </div>
              <div>
                <strong>NON-TECH → {selectedNonTechDept ? selectedNonTechDept.label : 'Not selected'}</strong>
              </div>
            </div>

            {errors.techDepartment || errors.nonTechDepartment ? (
              <small className="error-text">{errors.techDepartment || errors.nonTechDepartment}</small>
            ) : null}
          </div>
        )
      case 2:
        return (
          <div className="skill-panel">
            <div className="section-headline narrow">
              <span>SKILLS</span>
              <p>Select the skills that best match you.</p>
            </div>
            <div className="skill-grid">
              {skillOptions.map((skill) => (
                <button
                  type="button"
                  key={skill}
                  className={`skill-card ${form.skills.includes(skill) ? 'selected' : ''}`}
                  onClick={() => toggleSkill(skill)}
                >
                  {skill}
                  {form.skills.includes(skill) ? <span>✓</span> : null}
                </button>
              ))}
            </div>
          </div>
        )
      case 3:
        return (
          <div className="step-grid two-col">
            <label className="field textarea-field">
              <span className="field-label">Previous Projects <em>*</em></span>
              <textarea value={form.previousProjects} onChange={(event) => setField('previousProjects', event.target.value)} placeholder="Describe key projects, assignments, or builds you have worked on." />
              {errors.previousProjects ? <small className="error-text">{errors.previousProjects}</small> : null}
            </label>

            <label className="field textarea-field">
              <span className="field-label">Society / Club Experience <em>*</em></span>
              <textarea value={form.societyExperience} onChange={(event) => setField('societyExperience', event.target.value)} placeholder="Share any leadership, involvement, or experience in societies or clubs." />
              {errors.societyExperience ? <small className="error-text">{errors.societyExperience}</small> : null}
            </label>

            <label className="field textarea-field">
              <span className="field-label">Internship / Work Experience <em>*</em></span>
              <textarea value={form.internshipExperience} onChange={(event) => setField('internshipExperience', event.target.value)} placeholder="Mention any internship, freelance work, or professional experience." />
              {errors.internshipExperience ? <small className="error-text">{errors.internshipExperience}</small> : null}
            </label>

            <label className="field textarea-field">
              <span className="field-label">Achievements <em>*</em></span>
              <textarea value={form.achievements} onChange={(event) => setField('achievements', event.target.value)} placeholder="List awards, certificates, recognitions, or notable accomplishments." />
              {errors.achievements ? <small className="error-text">{errors.achievements}</small> : null}
            </label>

            <label className="field textarea-field full-width">
              <span className="field-label">Portfolio / Project Links</span>
              <textarea value={form.portfolioLinks} onChange={(event) => setField('portfolioLinks', event.target.value)} placeholder="Add portfolio, Behance, Notion, project pages, or links you want us to see." />
            </label>
          </div>
        )
      case 4:
        return (
          <div className="step-grid two-col">
            <label className="field textarea-field full-width">
              <span className="field-label">Why do you want to join ByteZen? <em>*</em></span>
              <textarea value={form.whyBytezen} onChange={(event) => setField('whyBytezen', event.target.value)} placeholder="Tell us why you want to be part of ByteZen." />
              {errors.whyBytezen ? <small className="error-text">{errors.whyBytezen}</small> : null}
            </label>

            <label className="field textarea-field full-width">
              <span className="field-label">What can you contribute to ByteZen? <em>*</em></span>
              <textarea value={form.contribution} onChange={(event) => setField('contribution', event.target.value)} placeholder="Share your strengths, perspective, or ideas that can help the community." />
              {errors.contribution ? <small className="error-text">{errors.contribution}</small> : null}
            </label>

            <label className="field textarea-field full-width">
              <span className="field-label">Tell us about one project, achievement or experience you are proud of. <em>*</em></span>
              <textarea value={form.proudProject} onChange={(event) => setField('proudProject', event.target.value)} placeholder="Share a project or achievement you are proud of." />
              {errors.proudProject ? <small className="error-text">{errors.proudProject}</small> : null}
            </label>

            <label className="field textarea-field full-width">
              <span className="field-label">What would you like to learn through ByteZen? <em>*</em></span>
              <textarea value={form.learningGoals} onChange={(event) => setField('learningGoals', event.target.value)} placeholder="Tell us what skills or experiences you want to build here." />
              {errors.learningGoals ? <small className="error-text">{errors.learningGoals}</small> : null}
            </label>

            <label className="field textarea-field full-width">
              <span className="field-label">If ByteZen gave you one problem to solve, what would you build or do?</span>
              <textarea value={form.creativeAnswer} onChange={(event) => setField('creativeAnswer', event.target.value)} placeholder="Optional creative answer." />
            </label>
          </div>
        )
      case 5:
        return (
          <div className="review-panel">
            <div className="review-grid">
              <div className="review-group">
                <h3>Personal Information</h3>
                <ul>
                  <li><span>Name</span><strong>{form.fullName}</strong></li>
                  <li><span>Email</span><strong>{form.email}</strong></li>
                  <li><span>Phone</span><strong>{form.phone}</strong></li>
                  <li><span>Course</span><strong>{form.course}</strong></li>
                  <li><span>Year</span><strong>{form.year}</strong></li>
                  <li><span>Section</span><strong>{form.section}</strong></li>
                  <li><span>Roll Number</span><strong>{form.rollNumber}</strong></li>
                  <li><span>LinkedIn</span><strong>{form.linkedinUrl || 'Not added'}</strong></li>
                  <li><span>Portfolio</span><strong>{form.portfolioUrl || 'Not added'}</strong></li>
                </ul>
              </div>

              <div className="review-group">
                <h3>Department Selection</h3>
                <ul>
                  <li><span>Tech</span><strong>{getDepartmentTitle(form.techDepartment, 'tech')}</strong></li>
                  <li><span>Non-Tech</span><strong>{getDepartmentTitle(form.nonTechDepartment, 'nontech')}</strong></li>
                </ul>
              </div>

              <div className="review-group">
                <h3>Skills</h3>
                <ul>
                  <li><span>Selected</span><strong>{form.skills.length ? form.skills.join(', ') : 'No skills selected'}</strong></li>
                </ul>
              </div>

              <div className="review-group">
                <h3>Experience</h3>
                <ul>
                  <li><span>Projects</span><strong>{form.previousProjects}</strong></li>
                  <li><span>Society</span><strong>{form.societyExperience}</strong></li>
                  <li><span>Internship</span><strong>{form.internshipExperience}</strong></li>
                  <li><span>Achievements</span><strong>{form.achievements}</strong></li>
                </ul>
              </div>

              <div className="review-group full-width">
                <h3>ByteZen Answers</h3>
                <ul>
                  <li><span>Why ByteZen</span><strong>{form.whyBytezen}</strong></li>
                  <li><span>Contribution</span><strong>{form.contribution}</strong></li>
                  <li><span>Proud Project</span><strong>{form.proudProject}</strong></li>
                  <li><span>Learning Goals</span><strong>{form.learningGoals}</strong></li>
                  <li><span>Creative Answer</span><strong>{form.creativeAnswer || 'Not provided'}</strong></li>
                </ul>
              </div>
            </div>
          </div>
        )
      default:
        return null
    }
  }

  const renderLandingPage = () => (
    <div className="page-shell">
      <header className="topbar">
        <div className="brand-wrap" aria-label="ByteZen home">
          <img src={bytezenLogo} alt="ByteZen logo" className="brand-logo" />
        </div>
        <nav className="topnav" aria-label="Main navigation">
          <a href="#about">About</a>
          <a href="#departments">Departments</a>
          <a href="#process">Process</a>
          <a href="#faq">FAQ</a>
        </nav>
      </header>

      <main className="landing-page">
        <section className="hero-section">
          <div className="hero-copy">
            <p className="eyebrow">BYTEZEN</p>
            <h1>BUILD. LEARN. LEAD.</h1>
            <p className="subtitle">Recruitment 2026–27</p>
            <p className="hero-description">
              Join the community building the next generation of technology, creativity and innovation at DCAC.
            </p>
            <div className="cta-row">
              {isFormClosed ? (
                <div className="closed-message" role="status">The form is closed.</div>
              ) : (
                <button type="button" className="primary-button" onClick={() => setView('application')}>
                  START APPLICATION →
                </button>
              )}
              <button type="button" className="secondary-button" onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })}>
                EXPLORE BYTEZEN
              </button>
            </div>
          </div>
          <div className="hero-card">
            <img src={bytezenLogo} alt="ByteZen logo" className="hero-logo" />
          </div>
        </section>

        <section id="about" className="info-panel">
          <div className="panel-heading">
            <span>ABOUT BYTEZEN</span>
            <h2>Tech, creativity, and leadership for the next generation.</h2>
          </div>
          <p>
            ByteZen is the Computer Science &amp; Technology Society at Delhi College of Arts &amp; Commerce,
            University of Delhi. We bring together students to build meaningful projects, learn together, and grow
            as future innovators and leaders.
          </p>
        </section>

        <section id="departments" className="feature-grid">
          <div className="panel-heading compact">
            <span>WHAT WE DO</span>
            <h2>Build practical experiences beyond the classroom.</h2>
          </div>
          <div className="feature-card-list">
            <article className="feature-card">
              <h3>Projects</h3>
              <p>Turn ideas into real solutions with peers, mentors, and hands-on learning.</p>
            </article>
            <article className="feature-card">
              <h3>Learning</h3>
              <p>Explore technology, digital tools, professional growth, and creative skill-building.</p>
            </article>
            <article className="feature-card">
              <h3>Community</h3>
              <p>Collaborate with students who are passionate about innovation, creativity, and leadership.</p>
            </article>
          </div>
        </section>

        <section className="department-overview">
          <div className="panel-heading compact">
            <span>DEPARTMENTS</span>
            <h2>One Tech + one Non-Tech department for every applicant.</h2>
          </div>
          <div className="mini-grid">
            {techDepartments.map((dept) => (
              <div key={dept.id} className="mini-card">
                <strong>{dept.label}</strong>
                <p>{dept.description}</p>
              </div>
            ))}
            {nonTechDepartments.map((dept) => (
              <div key={dept.id} className="mini-card">
                <strong>{dept.label}</strong>
                <p>{dept.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="why-grid">
          <div className="panel-heading compact">
            <span>WHY JOIN BYTEZEN</span>
            <h2>Gain exposure, confidence, and a stronger community network.</h2>
          </div>
          <div className="feature-card-list">
            <article className="feature-card">
              <h3>Hands-on learning</h3>
              <p>Work on real projects and practical problem solving in a collaborative environment.</p>
            </article>
            <article className="feature-card">
              <h3>Leadership growth</h3>
              <p>Build your communication, planning, and initiative while working with a community of peers.</p>
            </article>
            <article className="feature-card">
              <h3>Career readiness</h3>
              <p>Develop portfolio-worthy work and skills that strengthen both your learning and future opportunities.</p>
            </article>
          </div>
        </section>

        <section id="process" className="process-section">
          <div className="panel-heading compact">
            <span>RECRUITMENT PROCESS</span>
            <h2>Simple, transparent, and built around student growth.</h2>
          </div>
          <div className="process-steps">
            <div className="process-step"><span>01</span><p>Submit your application</p></div>
            <div className="process-step"><span>02</span><p>Department review</p></div>
            <div className="process-step"><span>03</span><p>Shortlisting and interviews</p></div>
            <div className="process-step"><span>04</span><p>Final selection</p></div>
          </div>
        </section>

        <section id="faq" className="faq-block">
          <div className="panel-heading compact">
            <span>FAQ</span>
            <h2>Questions students often ask.</h2>
          </div>
          <div className="faq-list">
            <div className="faq-item">
              <strong>Do I need prior experience?</strong>
              <p>No. We welcome students who are motivated to learn and contribute.</p>
            </div>
            <div className="faq-item">
              <strong>Can I apply for multiple Tech departments?</strong>
              <p>No. Every applicant selects exactly one Tech department and one Non-Tech department.</p>
            </div>
            <div className="faq-item">
              <strong>Is the process only for CS students?</strong>
              <p>ByteZen is open to students who are passionate about technology, creativity, and innovation.</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  )

  const renderAdminLoginPage = () => (
    <div className="auth-shell">
      <div className="auth-card">
        <img src={bytezenLogo} alt="ByteZen logo" className="brand-logo auth-logo" />
        <div className="panel-heading compact auth-heading">
          <span>ADMIN ACCESS</span>
          <h2>ByteZen Recruitment Dashboard</h2>
        </div>
        <label className="field">
          <span className="field-label">Admin Email</span>
          <input
            type="email"
            value={loginForm.email}
            onChange={(event) => setLoginForm((prev) => ({ ...prev, email: event.target.value }))}
            placeholder="admin@bytezen.in"
          />
        </label>
        <label className="field">
          <span className="field-label">Password</span>
          <input
            type="password"
            value={loginForm.password}
            onChange={(event) => setLoginForm((prev) => ({ ...prev, password: event.target.value }))}
            placeholder="Enter your admin password"
          />
        </label>
        {notice ? <div className="error-banner">{notice}</div> : null}
        <button type="button" className="primary-button full-width" onClick={handleAdminLogin}>
          LOGIN TO DASHBOARD
        </button>
      </div>
    </div>
  )

  const renderAdminDashboard = () => {
    const yearOptions = ['All', ...new Set(applications.map((app) => app.year).filter(Boolean))]

    return (
      <div className="admin-shell">
        <header className="admin-header">
          <div className="brand-wrap" aria-label="ByteZen admin dashboard">
            <img src={bytezenLogo} alt="ByteZen logo" className="brand-logo" />
          </div>
          <div>
            <p className="eyebrow small">BYTEZEN</p>
            <h1>Recruitment Dashboard</h1>
          </div>
          <div className="admin-actions">
            <button type="button" className="ghost-button" onClick={exportApplications}>EXPORT APPLICATIONS</button>
            <button type="button" className="secondary-button" onClick={handleAdminLogout}>LOG OUT</button>
          </div>
        </header>

        <div className="overview-grid">
          <div className="stat-card">
            <span>Total Applications</span>
            <strong>{totalApplications}</strong>
          </div>
          <div className="stat-card">
            <span>Tech Applications</span>
            <strong>{Object.values(techBreakdown).reduce((sum, value) => sum + value, 0)}</strong>
          </div>
          <div className="stat-card">
            <span>Non-Tech Applications</span>
            <strong>{Object.values(nonTechBreakdown).reduce((sum, value) => sum + value, 0)}</strong>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stats-panel">
            <h3>Tech Statistics</h3>
            <div className="stats-list">
              {techDepartments.map((dept) => (
                <div key={dept.id} className="stat-row">
                  <span>{dept.label}</span>
                  <strong>{techBreakdown[dept.id] || 0}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="stats-panel">
            <h3>Non-Tech Statistics</h3>
            <div className="stats-list">
              {nonTechDepartments.map((dept) => (
                <div key={dept.id} className="stat-row">
                  <span>{dept.label}</span>
                  <strong>{nonTechBreakdown[dept.id] || 0}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="admin-filters">
          <input
            type="search"
            placeholder="Search by name, email, or application ID"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <select value={techFilter} onChange={(event) => setTechFilter(event.target.value)}>
            {['All', ...techDepartments.map((dept) => dept.id)].map((option) => (
              <option key={option} value={option}>{option === 'All' ? 'All Tech Departments' : getDepartmentTitle(option, 'tech')}</option>
            ))}
          </select>
          <select value={nonTechFilter} onChange={(event) => setNonTechFilter(event.target.value)}>
            {['All', ...nonTechDepartments.map((dept) => dept.id)].map((option) => (
              <option key={option} value={option}>{option === 'All' ? 'All Non-Tech Departments' : getDepartmentTitle(option, 'nontech')}</option>
            ))}
          </select>
          <select value={yearFilter} onChange={(event) => setYearFilter(event.target.value)}>
            {yearOptions.map((option) => (
              <option key={option} value={option}>{option === 'All' ? 'All Years' : option}</option>
            ))}
          </select>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            {['All', ...statusOptions].map((option) => (
              <option key={option} value={option}>{option === 'All' ? 'All Statuses' : option}</option>
            ))}
          </select>
          <input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} />
        </div>

        <div className="table-card">
          <div className="table-header">
            <h3>Applications</h3>
            <span>{filteredApplications.length} results</span>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Application ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Year</th>
                  <th>Tech Department</th>
                  <th>Non-Tech Department</th>
                  <th>Submission Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplications.map((app) => (
                  <tr key={app.application_id || app.id} onClick={() => setSelectedApplication(app)} className="clickable-row">
                    <td>{app.application_id}</td>
                    <td>{app.fullName}</td>
                    <td>{app.email}</td>
                    <td>{app.year}</td>
                    <td>{getDepartmentTitle(app.techDepartment, 'tech')}</td>
                    <td>{getDepartmentTitle(app.nonTechDepartment, 'nontech')}</td>
                    <td>{app.created_at ? new Date(app.created_at).toLocaleDateString() : '—'}</td>
                    <td>
                      <span className={`status-badge ${String(app.application_status || 'New').toLowerCase()}`}>
                        {app.application_status || 'New'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {selectedApplication ? (
          <div className="detail-card">
            <div className="detail-header">
              <div>
                <p className="eyebrow small">APPLICATION DETAIL</p>
                <h3>{selectedApplication.fullName}</h3>
              </div>
              <select
                value={selectedApplication.application_status || 'New'}
                onChange={(event) => updateApplicationStatus(selectedApplication.id || selectedApplication.application_id || '', event.target.value)}
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
            <div className="detail-content">
              <div className="detail-column">
                <p><strong>ID:</strong> {selectedApplication.application_id}</p>
                <p><strong>Email:</strong> {selectedApplication.email}</p>
                <p><strong>Phone:</strong> {selectedApplication.phone}</p>
                <p><strong>Course:</strong> {selectedApplication.course}</p>
                <p><strong>Year:</strong> {selectedApplication.year}</p>
                <p><strong>Section:</strong> {selectedApplication.section}</p>
                <p><strong>Roll No:</strong> {selectedApplication.rollNumber}</p>
              </div>
              <div className="detail-column">
                <p><strong>Tech:</strong> {getDepartmentTitle(selectedApplication.techDepartment, 'tech')}</p>
                <p><strong>Non-Tech:</strong> {getDepartmentTitle(selectedApplication.nonTechDepartment, 'nontech')}</p>
                <p><strong>Skills:</strong> {selectedApplication.skills.join(', ') || 'None selected'}</p>
                <p><strong>LinkedIn:</strong> {selectedApplication.linkedinUrl || 'Not added'}</p>
                <p><strong>Portfolio:</strong> {selectedApplication.portfolioUrl || 'Not added'}</p>
              </div>
              <div className="detail-column full-span">
                <p><strong>Previous Projects:</strong> {selectedApplication.previousProjects}</p>
                <p><strong>Society Experience:</strong> {selectedApplication.societyExperience}</p>
                <p><strong>Internship Experience:</strong> {selectedApplication.internshipExperience}</p>
                <p><strong>Achievements:</strong> {selectedApplication.achievements}</p>
                <p><strong>Why ByteZen:</strong> {selectedApplication.whyBytezen}</p>
                <p><strong>Contribution:</strong> {selectedApplication.contribution}</p>
                <p><strong>Proud Project:</strong> {selectedApplication.proudProject}</p>
                <p><strong>Learning Goals:</strong> {selectedApplication.learningGoals}</p>
                <p><strong>Creative Answer:</strong> {selectedApplication.creativeAnswer || 'Not provided'}</p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    )
  }

  const renderSuccessPage = () => (
    <div className="success-shell">
      <div className="success-card">
        <img src={bytezenLogo} alt="ByteZen logo" className="brand-logo auth-logo" />
        <div className="success-ticker"></div>
        <p className="eyebrow">APPLICATION RECEIVED</p>
        <h2>Your ByteZen recruitment application has been successfully submitted.</h2>
        <div className="success-meta">
          <p><strong>Application ID:</strong> {applicationId || 'BZ-000000'}</p>
          <p><strong>TECH →</strong> {submittedSummary.tech || 'Not selected'}</p>
          <p><strong>NON-TECH →</strong> {submittedSummary.nonTech || 'Not selected'}</p>
        </div>
        <button type="button" className="primary-button" onClick={() => setView('landing')}>
          RETURN HOME
        </button>
      </div>
    </div>
  )

  const renderApplicationPage = () => {
    if (isFormClosed) {
      return (
        <div className="success-shell">
          <div className="success-card closed-card">
            <img src={bytezenLogo} alt="ByteZen logo" className="brand-logo auth-logo" />
            <p className="eyebrow">APPLICATIONS CLOSED</p>
            <h2>The form is closed.</h2>
            <p>Applications for ByteZen Recruitment 2026–27 are no longer being accepted.</p>
            <button type="button" className="primary-button" onClick={() => setView('landing')}>
              RETURN HOME
            </button>
          </div>
        </div>
      )
    }

    return (
    <div className="app-shell">
      <header className="application-header">
        <div className="brand-wrap" aria-label="ByteZen recruitment application">
          <img src={bytezenLogo} alt="ByteZen logo" className="brand-logo" />
        </div>
        <div className="application-title-wrap">
          <p className="eyebrow small">BYTEZEN</p>
          <h1>Recruitment 2026–27</h1>
        </div>
      </header>

      <div className="progress-bar" aria-label="Application progress">
        {appSteps.map((step, index) => (
          <div key={step.key} className={`progress-step ${index === currentStep ? 'active' : ''} ${index < currentStep ? 'done' : ''}`}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <small>{step.label}</small>
          </div>
        ))}
      </div>

      <div className="application-card">
        {renderStepContent()}

        <div className="form-actions">
          {currentStep > 0 ? (
            <button type="button" className="secondary-button" onClick={handleBack}>BACK</button>
          ) : (
            <button type="button" className="ghost-button" onClick={() => setView('landing')}>HOME</button>
          )}

          {currentStep < appSteps.length - 1 ? (
            <button
              type="button"
              className="primary-button"
              onClick={handleNext}
              disabled={!isValidStep(form, currentStep)}
            >
              CONTINUE
            </button>
          ) : (
            <button type="button" className="primary-button" onClick={handleSubmitApplication} disabled={isSubmitting || !requiredSelectionComplete}>
              {isSubmitting ? 'SUBMITTING...' : 'SUBMIT APPLICATION'}
            </button>
          )}
        </div>
      </div>
    </div>
    )
  }

  return (
    <>
      {view === 'landing' && renderLandingPage()}
      {view === 'application' && renderApplicationPage()}
      {view === 'success' && renderSuccessPage()}
      {view === 'admin-login' && renderAdminLoginPage()}
      {view === 'admin' && (adminLoggedIn ? renderAdminDashboard() : renderAdminLoginPage())}
    </>
  )
}

export default App
