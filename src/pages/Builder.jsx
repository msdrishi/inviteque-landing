import { useEffect, useState } from 'react'
import { useParams, useNavigate, useSearchParams, useLocation, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
const logo = "/assets/logo/inviteq-logo.webp"
import InvitequeLoader from '../components/InvitequeLoader.jsx'
import { useDraft } from '../context/DraftContext'
import { templates, houseWarmingTemplates } from '../templates/templates'

import { API_URL } from '../config'
import { useAuth } from '../context/AuthContext'
import { uploadToR2 } from '../utils/r2Upload'
import { compressImageForUpload } from '../utils/imageCompression'


// Function to format text to proper case (first letter capital, rest lowercase)
function toProperCase(str) {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
}

// Function to convert date input (YYYY-MM-DD) to day, month, year
function parseDateInput(dateString) {
  if (!dateString) return { day: '', month: '', year: '' }
  const date = new Date(dateString)
  if (isNaN(date)) return { day: '', month: '', year: '' }

  const day = String(date.getDate())
  const month = date.toLocaleString('en-US', { month: 'long' })
  const year = String(date.getFullYear())
  return { day, month, year }
}

// Function to convert day, month, year to date input format (YYYY-MM-DD)
function formatToDateInput(day, month, year) {
  if (!day || !month || !year) return ''
  const monthIndex = new Date(`${month} 1`).getMonth()
  const dateStr = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  return dateStr
}

// Function to get today's date in YYYY-MM-DD format (local time)
function getTodayDateString() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Function to parse HH:MM AM/PM time into separate parts
function parseTimeParts(timeString) {
  const defaultParts = { hours: '', minutes: '', ampm: 'AM' }
  if (!timeString) return defaultParts
  
  const trimmed = timeString.trim().toUpperCase()
  const ampm = trimmed.includes('PM') ? 'PM' : 'AM'
  
  const groups = trimmed.match(/\d+/g)
  if (groups && groups.length >= 1) {
    const hours = groups[0] || ''
    const minutes = groups[1] || ''
    return { hours, minutes, ampm }
  }
  
  return defaultParts
}

// Function to parse a time range (e.g. "09:00 AM - 10:30 AM") into start and end parts
function parseTimeRange(timeRangeString) {
  const parts = (timeRangeString || '').split('-')
  const startPart = parts[0] || ''
  const endPart = parts[1] || ''
  
  const start = parseTimeParts(startPart)
  const end = endPart.trim() ? parseTimeParts(endPart) : { hours: '', minutes: '', ampm: 'AM' }
  
  const hasEnd = endPart.trim() !== '' && endPart.match(/\d+/) !== null
  
  return {
    startHours: start.hours,
    startMinutes: start.minutes,
    startAmpm: start.ampm,
    endHours: hasEnd ? end.hours : '',
    endMinutes: hasEnd ? end.minutes : '',
    endAmpm: hasEnd ? end.ampm : 'AM',
    hasEnd
  }
}

// Function to format start and end parts into a time range string
function formatTimeRange(sh, sm, sa, eh, em, ea) {
  let start = ''
  if (sh) {
    const h = sh
    const m = sm || '00'
    start = `${h}:${m} ${sa}`
  }
  
  let end = ''
  if (eh) {
    const h = eh
    const m = em || '00'
    end = `${h}:${m} ${ea}`
  }
  
  if (start && end) {
    return `${start} - ${end}`
  }
  return start || end
}

// Function to check if Step 1 (Essential Details) is complete
function isStep1Complete(data, isHouseWarming) {
  if (!data) return false
  if (!data.groomName?.trim()) return false
  if (!isHouseWarming && !data.brideName?.trim()) return false
  if (!data.weddingDate?.trim()) return false
  if (!data.weddingMonth?.trim()) return false
  if (!data.weddingYear?.trim()) return false
  if (!data.weddingTime?.trim()) return false
  if (!data.mahalName?.trim()) return false
  if (!data.venueAddress?.trim()) return false
  if (!data.venueCity?.trim()) return false
  if (!data.state?.trim()) return false
  if (!data.mapLink?.trim()) return false

  // Verify selected date is not in the past
  if (data.weddingDate && data.weddingMonth && data.weddingYear) {
    const selectedDateStr = formatToDateInput(data.weddingDate, data.weddingMonth, data.weddingYear)
    const todayStr = getTodayDateString()
    if (selectedDateStr < todayStr) {
      return false
    }
  }

  return true
}

// Function to check if Step 2 (Schedule / Personalize) is complete
function isStep2Complete(data) {
  if (!data) return false
  if (data.showSchedule && Array.isArray(data.scheduleItems)) {
    for (const item of data.scheduleItems) {
      if (!item.title?.trim()) return false
      const timeVal = item.time || ''
      const hasDigits = /\d+/.test(timeVal)
      if (!timeVal.trim() || !hasDigits) return false
    }
  }
  return true
}

export default function Builder() {
  const { templateId } = useParams()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const editCode = searchParams.get('code') || searchParams.get('edit')
  const navigate = useNavigate()
  const { draftData, updateDraft, resetDraft } = useDraft()
  const isHouseWarmingDefault = templateId === 'modernhearth' || templateId === 'modern-hearth' || templateId === 'house-warming-1'
  const isHouseWarming = isHouseWarmingDefault

  const [step, setStep] = useState(() => {
    const stepParam = searchParams.get('step')
    let parsedStep = 1
    if (stepParam) {
      const parsed = parseInt(stepParam, 10)
      if (!isNaN(parsed) && parsed >= 1 && parsed <= 4) parsedStep = parsed
    } else if (location.state?.step) {
      const parsed = parseInt(location.state.step, 10)
      if (!isNaN(parsed) && parsed >= 1 && parsed <= 4) parsedStep = parsed
    }

    if (editCode) return parsedStep

    const shouldStartFreshInit = !editCode && draftData.status === 'PAID'
    const initialData = shouldStartFreshInit ? null : draftData

    if (parsedStep > 1 && !isStep1Complete(initialData, isHouseWarmingDefault)) {
      return 1
    }
    if (parsedStep > 2 && !isStep2Complete(initialData)) {
      return 2
    }
    return parsedStep
  })
  const [showMapTooltip, setShowMapTooltip] = useState(false)
  const { user, loading: authLoading, saveInvitation } = useAuth()
  const [loading, setLoading] = useState(!!editCode && !draftData.code)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login')
    }
  }, [user, authLoading, navigate])

  const defaultFormData = {
    groomName: isHouseWarmingDefault ? 'House Warming' : '',
    brideName: '',
    weddingDate: '',
    weddingMonth: '',
    weddingYear: '',
    weddingTime: '09:00 AM - 10:30 AM',
    mahalName: '',
    venueAddress: '',
    venueCity: '',
    state: '',
    mapLink: '',
    showGallery: !isHouseWarmingDefault,
    showSchedule: true,
    photos: [null, null, null],
    scheduleItems: isHouseWarmingDefault
      ? [
          { time: '09:00 AM', title: 'Pooja & Homam' },
          { time: '11:00 AM', title: 'House Warming Ceremony' },
          { time: '01:00 PM', title: 'Lunch' }
        ]
      : [
          { time: '11:00 AM', title: 'Haldi Ceremony' },
          { time: '04:00 PM', title: 'Wedding Vows' },
          { time: '07:00 PM', title: 'Grand Reception' }
        ],
    code: null,
    status: 'DRAFT',
    amountPaid: 0,
    showFamilySection: false,
    familyMessage: '',
    familyPhoto: null,
    showCustomSection: false,
    customSectionTitle: '',
    customSectionSubtitle: '',
    customSectionDate: '',
    customSectionLocation: '',
    customSectionContent: '',
    customSectionPosition: 'top-center',
    showWelcome: true,
    showVenue: true,
    showCountdown: true,
    welcomeMessage: '',
    hasRsvp: false,
    templateId: templateId || 'twilight-serenade',
    _pendingPhotoFiles: {},
    _pendingFamilyPhotoFile: null,
  }

  // If entering a creation flow (no editCode) but context has a PAID invitation, we must reset
  const shouldStartFresh = !editCode && draftData.status === 'PAID'

  // Initialize with draft data
  const [formData, setFormData] = useState(() => {
    if (shouldStartFresh) {
      return defaultFormData
    }
    
    // Check if the current schedule items are the default wedding ones and template is house warming
    const currentSchedule = draftData.scheduleItems || [];
    const isDefaultWeddingSchedule = currentSchedule.length === 3 &&
      currentSchedule[0].title === 'Haldi Ceremony' &&
      currentSchedule[1].title === 'Wedding Vows' &&
      currentSchedule[2].title === 'Grand Reception';

    const initialSchedule = (isHouseWarmingDefault && (isDefaultWeddingSchedule || currentSchedule.length === 0))
      ? [
          { time: '09:00 AM', title: 'Pooja & Homam' },
          { time: '11:00 AM', title: 'House Warming Ceremony' },
          { time: '01:00 PM', title: 'Lunch' }
        ]
      : (draftData.scheduleItems || [
          { time: '11:00 AM', title: 'Haldi Ceremony' },
          { time: '04:00 PM', title: 'Wedding Vows' },
          { time: '07:00 PM', title: 'Grand Reception' }
        ]);

    return {
      ...draftData,
      groomName: draftData.groomName || (isHouseWarmingDefault ? 'House Warming' : ''),
      brideName: draftData.brideName || '',
      weddingDate: draftData.weddingDate || '',
      weddingMonth: draftData.weddingMonth || '',
      weddingYear: draftData.weddingYear || '',
      weddingTime: draftData.weddingTime || '09:00 AM - 10:30 AM',
      mahalName: draftData.mahalName || '',
      venueAddress: draftData.venueAddress || '',
      venueCity: draftData.venueCity || '',
      state: draftData.state || '',
      mapLink: draftData.mapLink || '',
      showGallery: draftData.showGallery !== undefined ? draftData.showGallery : !isHouseWarmingDefault,
      showSchedule: draftData.showSchedule !== undefined ? draftData.showSchedule : true,
      photos: draftData.photos || [null, null, null],
      scheduleItems: initialSchedule,
      code: editCode || draftData.code || null,
      status: draftData.status || 'DRAFT',
      amountPaid: draftData.amountPaid || 0,
      hasRsvp: draftData.hasRsvp || false,
      wasRsvpPaid: Boolean(
        draftData.wasRsvpPaid ||
        draftData.isRsvpPaid ||
        draftData.rsvpData?.isPaid ||
        draftData.invitationData?.isRsvpPaid ||
        (String(draftData.status).toUpperCase() === 'PAID' && Number(draftData.amountPaid) >= 2999 && (draftData.rsvpData?.enabled || draftData.hasRsvp || draftData.invitationData?.hasRsvp))
      ),
      isRsvpPaid: Boolean(
        draftData.isRsvpPaid ||
        draftData.rsvpData?.isPaid ||
        draftData.invitationData?.isRsvpPaid ||
        draftData.wasRsvpPaid ||
        (String(draftData.status).toUpperCase() === 'PAID' && Number(draftData.amountPaid) >= 2999 && (draftData.rsvpData?.enabled || draftData.hasRsvp || draftData.invitationData?.hasRsvp))
      ),
      showFamilySection: draftData.showFamilySection !== undefined ? draftData.showFamilySection : false,
      familyMessage: draftData.familyMessage || '',
      familyPhoto: draftData.familyPhoto || null,
      showCustomSection: draftData.showCustomSection !== undefined ? draftData.showCustomSection : false,
      customSectionTitle: draftData.customSectionTitle || '',
      customSectionSubtitle: draftData.customSectionSubtitle || '',
      customSectionDate: draftData.customSectionDate || '',
      customSectionLocation: draftData.customSectionLocation || '',
      customSectionContent: draftData.customSectionContent || '',
      customSectionPosition: draftData.customSectionPosition || 'top-center',
      showWelcome: draftData.showWelcome !== undefined ? draftData.showWelcome : true,
      showVenue: draftData.showVenue !== undefined ? draftData.showVenue : true,
      showCountdown: draftData.showCountdown !== undefined ? draftData.showCountdown : true,
      welcomeMessage: draftData.welcomeMessage || '',
      templateId: templateId || draftData.templateId || 'twilight-serenade',
      _pendingPhotoFiles: draftData._pendingPhotoFiles || {},
      _pendingFamilyPhotoFile: draftData._pendingFamilyPhotoFile || null
    }
  })

  const [timeParts, setTimeParts] = useState(() => {
    const initialTime = shouldStartFresh ? '09:00 AM - 10:30 AM' : (draftData.weddingTime || '09:00 AM - 10:30 AM')
    return parseTimeRange(initialTime)
  })

  const handleTimePartChange = (field, value) => {
    setTimeParts(prev => {
      const updated = { ...prev, [field]: value }
      const formatted = formatTimeRange(
        updated.startHours,
        updated.startMinutes,
        updated.startAmpm,
        updated.endHours,
        updated.endMinutes,
        updated.endAmpm
      )
      setFormData(f => ({ ...f, weddingTime: formatted }))
      return updated
    })
  }

  const handleTimePartBlur = (field) => {
    setTimeParts(prev => {
      let val = prev[field].trim()
      if (field === 'startHours') {
        if (val) {
          let num = parseInt(val, 10)
          if (isNaN(num)) num = 12
          num = Math.min(Math.max(num, 1), 12)
          val = String(num).padStart(2, '0')
        } else {
          val = '12'
        }
      } else if (field === 'endHours') {
        if (val) {
          let num = parseInt(val, 10)
          if (isNaN(num)) num = 12
          num = Math.min(Math.max(num, 1), 12)
          val = String(num).padStart(2, '0')
        } else {
          val = ''
        }
      } else if (field === 'startMinutes') {
        if (val) {
          let num = parseInt(val, 10)
          if (isNaN(num)) num = 0
          num = Math.min(Math.max(num, 0), 59)
          val = String(num).padStart(2, '0')
        } else {
          val = '00'
        }
      } else if (field === 'endMinutes') {
        if (val) {
          let num = parseInt(val, 10)
          if (isNaN(num)) num = 0
          num = Math.min(Math.max(num, 0), 59)
          val = String(num).padStart(2, '0')
        } else {
          val = ''
        }
      }
      
      const updated = { ...prev, [field]: val }
      const formatted = formatTimeRange(
        updated.startHours,
        updated.startMinutes,
        updated.startAmpm,
        updated.endHours,
        updated.endMinutes,
        updated.endAmpm
      )
      setFormData(f => ({ ...f, weddingTime: formatted }))
      return updated
    })
  }

  useEffect(() => {
    if (shouldStartFresh) {
      resetDraft()
    }
  }, [shouldStartFresh, resetDraft])

  useEffect(() => {
    // If we have an editCode in the URL AND (we haven't loaded it yet OR it's different from what's in memory OR formData is empty)
    if (editCode && user?.token && (draftData.code !== editCode || !formData.groomName || formData.code !== editCode)) {
      setLoading(true)
      // Fetch existing data for editing
      fetch(`${API_URL}/api/invites/${editCode}`, {
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      })
        .then(res => res.json())
        .then(data => {
          if (data) {
            const resolvedTemplate = data.templateId || templateId
            if (data.templateId && data.templateId !== templateId) {
              const newParams = new URLSearchParams(searchParams)
              newParams.set('code', data.code || editCode)
              navigate(`/builder/${data.templateId}?${newParams.toString()}`, { replace: true })
              return
            }

            const mappedData = {
              id: data.id,
              code: data.code || editCode,
              templateId: resolvedTemplate,
              groomName: data.coupleData?.groomName || data.groomName || '',
              brideName: data.coupleData?.brideName || data.brideName || '',
              weddingDate: data.heroData?.weddingDate || (typeof data.weddingDate === 'string' ? data.weddingDate : data.weddingDate?.day) || '',
              weddingMonth: data.heroData?.weddingMonth || data.weddingDate?.month || '',
              weddingYear: data.heroData?.weddingYear || data.weddingDate?.year || '',
              weddingTime: data.heroData?.weddingTime || data.weddingTime || '',
              mahalName: data.venueData?.mahalName || data.mahalName || '',
              venueAddress: data.venueData?.venueAddress || data.venueAddress || '',
              venueCity: data.venueData?.venueCity || data.venueCity || '',
              state: data.venueData?.state || data.state || '',
              mapLink: data.venueData?.mapLink || data.mapLink || '',
              showGallery: data.scheduleData?.showGallery !== undefined ? data.scheduleData?.showGallery : true,
              showSchedule: data.scheduleData?.showSchedule !== undefined ? data.scheduleData?.showSchedule : true,
              photos: data.storyData?.photos || data.photos || [null, null, null],
              scheduleItems: data.scheduleData?.items || data.eventSchedule || (isHouseWarmingDefault
                ? [
                    { time: '09:00 AM', title: 'Pooja & Homam' },
                    { time: '11:00 AM', title: 'House Warming Ceremony' },
                    { time: '01:00 PM', title: 'Lunch' }
                  ]
                : [
                    { time: '11:00 AM', title: 'Haldi Ceremony' },
                    { time: '04:00 PM', title: 'Wedding Vows' },
                    { time: '07:00 PM', title: 'Grand Reception' }
                  ]),
              status: data.status,
              amountPaid: data.amountPaid || 0,
              hasRsvp: Boolean(data.hasRsvp ?? data.invitationData?.hasRsvp ?? data.rsvpData?.enabled ?? false),
              // The server's hasRsvp column is the RSVP entitlement (set only by a verified payment).
              wasRsvpPaid: typeof data.hasRsvp === 'boolean' ? data.hasRsvp : Boolean(
                data.hasRsvp ||
                data.isRsvpPaid ||
                data.rsvpData?.isPaid ||
                data.invitationData?.isRsvpPaid ||
                data.wasRsvpPaid ||
                (String(data.status).toUpperCase() === 'PAID' && Number(data.amountPaid) >= 2999)
              ),
              isRsvpPaid: typeof data.hasRsvp === 'boolean' ? data.hasRsvp : Boolean(
                data.hasRsvp ||
                data.isRsvpPaid ||
                data.rsvpData?.isPaid ||
                data.invitationData?.isRsvpPaid ||
                data.wasRsvpPaid ||
                (String(data.status).toUpperCase() === 'PAID' && Number(data.amountPaid) >= 2999)
              ),
              showFamilySection: data.invitationData?.showFamilySection !== undefined ? data.invitationData.showFamilySection : false,
              familyMessage: data.invitationData?.familyMessage || '',
              familyPhoto: data.invitationData?.familyPhoto || null,
              showCustomSection: data.invitationData?.showCustomSection !== undefined ? data.invitationData.showCustomSection : false,
              customSectionTitle: data.invitationData?.customSectionTitle || '',
              customSectionSubtitle: data.invitationData?.customSectionSubtitle || '',
              customSectionDate: data.invitationData?.customSectionDate || '',
              customSectionLocation: data.invitationData?.customSectionLocation || '',
              customSectionContent: data.invitationData?.customSectionContent || '',
              customSectionPosition: data.invitationData?.customSectionPosition || 'top-center',
              showWelcome: data.invitationData?.showWelcome !== undefined ? data.invitationData.showWelcome : true,
              showVenue: data.invitationData?.showVenue !== undefined ? data.invitationData.showVenue : true,
              showCountdown: data.invitationData?.showCountdown !== undefined ? data.invitationData.showCountdown : true,
              welcomeMessage: data.invitationData?.welcomeMessage || ''
            }
            setFormData(mappedData)
            updateDraft(mappedData)
            setTimeParts(parseTimeRange(mappedData.weddingTime))
          }
          setLoading(false)
        })
        .catch(err => {
          console.error('Error fetching invite for edit:', err)
          setLoading(false)
        })
    }
  }, [editCode, draftData.code, templateId, updateDraft, user])

  useEffect(() => {
    if (loading || authLoading) return

    const stepParam = searchParams.get('step')
    const targetStep = stepParam ? parseInt(stepParam, 10) : step

    if (targetStep > 1 && !isStep1Complete(formData, isHouseWarming)) {
      setStep(1)
      const newParams = new URLSearchParams(searchParams)
      newParams.delete('step')
      const newQuery = newParams.toString() ? `?${newParams.toString()}` : ''
      navigate(`/builder/${templateId}${newQuery}`, { replace: true })
    } else if (targetStep > 2 && !isStep2Complete(formData)) {
      setStep(2)
      const newParams = new URLSearchParams(searchParams)
      newParams.set('step', '2')
      navigate(`/builder/${templateId}?${newParams.toString()}`, { replace: true })
    }
  }, [loading, authLoading, searchParams, formData, isHouseWarming, templateId, navigate, step])

  const [errors, setErrors] = useState({})

  // Get template details — search both wedding and house warming templates
  const template = templates.find(t => t.id === templateId) || houseWarmingTemplates.find(t => t.id === templateId)

  if (loading || authLoading) {
    return <InvitequeLoader fullScreen={true} size="md" />
  }

  if (!user) return null

  const validateStep1 = () => {
    const newErrors = {}

    if (!formData.groomName?.trim()) newErrors.groomName = isHouseWarming ? 'Function title is required' : 'Groom\'s name is required'
    if (!isHouseWarming && !formData.brideName?.trim()) newErrors.brideName = 'Bride\'s name is required'
    if (!formData.weddingDate?.trim()) newErrors.weddingDate = 'Day is required'
    if (!formData.weddingMonth?.trim()) newErrors.weddingMonth = 'Month is required'
    if (!formData.weddingYear?.trim()) newErrors.weddingYear = 'Year is required'
    if (!formData.weddingTime?.trim()) newErrors.weddingTime = isHouseWarming ? 'Ceremony time is required' : 'Time of marriage is required'
    if (!formData.mahalName?.trim()) newErrors.mahalName = isHouseWarming ? 'House name is required' : 'Location of wedding is required'
    if (!formData.venueAddress?.trim()) newErrors.venueAddress = 'Venue address is required'
    if (!formData.venueCity?.trim()) newErrors.venueCity = 'City is required'
    if (!formData.state?.trim()) newErrors.state = 'State is required'
    if (!formData.mapLink?.trim()) newErrors.mapLink = 'Google Maps link is required'

    // Verify selected date is not in the past
    if (formData.weddingDate && formData.weddingMonth && formData.weddingYear) {
      const selectedDateStr = formatToDateInput(formData.weddingDate, formData.weddingMonth, formData.weddingYear)
      const todayStr = getTodayDateString()
      if (selectedDateStr < todayStr) {
        newErrors.weddingDate = 'Wedding date cannot be in the past'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validateStep2 = () => {
    const newErrors = {}
    if ((formData.showSchedule || formData.hasRsvp) && Array.isArray(formData.scheduleItems)) {
      formData.scheduleItems.forEach((item, index) => {
        if (!item.title?.trim()) {
          newErrors[`scheduleItem_${index}_title`] = 'Event name is required'
        }
        const timeVal = item.time || ''
        const hasDigits = /\d+/.test(timeVal)
        if (!timeVal.trim() || !hasDigits) {
          newErrors[`scheduleItem_${index}_time`] = 'Event time is required'
        }
      })
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNextStep = () => {
    if (step === 1 && !validateStep1()) {
      return
    }
    nextStep()
  }

  const handleNextStep2 = () => {
    if (!validateStep2()) {
      return
    }
    nextStep()
  }

  const handleFileChange = (index, e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB')
      return
    }

    // Create a local blob URL for preview
    const previewUrl = URL.createObjectURL(file)
    const newPhotos = [...(formData.photos || [null, null, null])]
    newPhotos[index] = previewUrl

    // Store the raw File object for later upload on purchase
    const pendingFiles = { ...(formData._pendingPhotoFiles || {}) }
    pendingFiles[index] = file

    setFormData(prev => ({ ...prev, photos: newPhotos, _pendingPhotoFiles: pendingFiles }))
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    let finalValue = type === 'checkbox' ? checked : value

    // Handle date input separately
    if (name === 'weddingDateInput' && type !== 'checkbox') {
      const { day, month, year } = parseDateInput(value)
      setFormData(prev => ({
        ...prev,
        weddingDate: day,
        weddingMonth: month,
        weddingYear: year
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: finalValue
      }))
    }

    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  const handleScheduleChange = (index, field, value) => {
    const newItems = [...formData.scheduleItems]
    newItems[index][field] = value
    setFormData({ ...formData, scheduleItems: newItems })
  }

  const handleAddScheduleItem = () => {
    setFormData(prev => ({
      ...prev,
      scheduleItems: [...prev.scheduleItems, { time: '', title: '' }]
    }))
  }

  const handleDuplicateScheduleItem = (index) => {
    const itemToClone = formData.scheduleItems[index]
    if (!itemToClone) return
    const cloned = { 
      ...itemToClone, 
      title: itemToClone.title ? `${itemToClone.title} (Copy)` : 'Ceremony (Copy)' 
    }
    const newItems = [...formData.scheduleItems]
    newItems.splice(index + 1, 0, cloned)
    setFormData(prev => ({ ...prev, scheduleItems: newItems }))
  }

  const handleDeleteScheduleItem = (index) => {
    setFormData(prev => ({
      ...prev,
      scheduleItems: prev.scheduleItems.filter((_, i) => i !== index)
    }))
  }

  const handleRemovePhoto = (index) => {
    // Revoke the blob URL to free memory if it's a local preview
    const currentUrl = formData.photos?.[index]
    if (currentUrl && currentUrl.startsWith('blob:')) {
      URL.revokeObjectURL(currentUrl)
    }
    const newPhotos = [...(formData.photos || [])]
    newPhotos[index] = null

    // Also remove the pending file
    const pendingFiles = { ...(formData._pendingPhotoFiles || {}) }
    delete pendingFiles[index]

    setFormData(prev => ({ ...prev, photos: newPhotos, _pendingPhotoFiles: pendingFiles }))
  }

  const handleFamilyPhotoUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB')
      return
    }

    // Create a local blob URL for preview
    const previewUrl = URL.createObjectURL(file)
    setFormData(prev => ({ ...prev, familyPhoto: previewUrl, _pendingFamilyPhotoFile: file }))
  }

  const handleFamilyMessageChange = (e) => {
    const text = e.target.value
    const words = text.trim().split(/\s+/).filter(Boolean)
    if (words.length <= 60) {
      setFormData(prev => ({ ...prev, familyMessage: text }))
    } else {
      const limitedText = text.split(/\s+/).slice(0, 60).join(" ")
      setFormData(prev => ({ ...prev, familyMessage: limitedText }))
    }
  }

  const nextStep = () => {
    setStep(s => s + 1)
    window.scrollTo(0, 0)
  }
  const prevStep = () => {
    setStep(s => s - 1)
    window.scrollTo(0, 0)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      if (editCode && saveInvitation) {
        // 1. Process pending image uploads if any
        const resolvedPhotos = [...(formData.photos || [null, null, null])]
        const pendingFiles = formData._pendingPhotoFiles || {}
        
        const photoUploadPromises = Object.entries(pendingFiles).map(async ([index, file]) => {
          if (file && (file instanceof Blob || file instanceof File)) {
            const compressed = await compressImageForUpload(file)
            const resultUrl = await uploadToR2(compressed)
            if (resultUrl) {
              resolvedPhotos[Number(index)] = resultUrl
            }
          }
        })

        let resolvedFamilyPhoto = formData.familyPhoto || null
        if (formData._pendingFamilyPhotoFile && (formData._pendingFamilyPhotoFile instanceof Blob || formData._pendingFamilyPhotoFile instanceof File)) {
          const compressedFamily = await compressImageForUpload(formData._pendingFamilyPhotoFile)
          const familyResultUrl = await uploadToR2(compressedFamily)
          if (familyResultUrl) {
            resolvedFamilyPhoto = familyResultUrl
          }
        }

        await Promise.all(photoUploadPromises)

        // Ensure any remaining local blob: URLs are cleared if not uploaded
        const finalPhotos = resolvedPhotos.map(p => (p && typeof p === 'string' && p.startsWith('blob:') ? null : p))
        const finalFamilyPhoto = resolvedFamilyPhoto && typeof resolvedFamilyPhoto === 'string' && resolvedFamilyPhoto.startsWith('blob:') 
          ? null 
          : resolvedFamilyPhoto

        const newFormData = { 
          ...formData, 
          photos: finalPhotos, 
          familyPhoto: finalFamilyPhoto 
        }
        delete newFormData._pendingPhotoFiles
        delete newFormData._pendingFamilyPhotoFile
        
        // Update draft with resolved photo URLs
        updateDraft(newFormData)

        const resolvedDraft = { ...draftData, ...newFormData }
        const isPaidStatus = resolvedDraft.status === 'PAID'
        const effectiveRsvpPaid = Boolean(
          resolvedDraft.wasRsvpPaid ||
          resolvedDraft.isRsvpPaid ||
          resolvedDraft.rsvpData?.isPaid ||
          resolvedDraft.invitationData?.isRsvpPaid ||
          (isPaidStatus && Number(resolvedDraft.amountPaid) >= 2999 && (resolvedDraft.rsvpData?.enabled || resolvedDraft.hasRsvp || resolvedDraft.invitationData?.hasRsvp))
        )
        const inviteRequest = {
          templateId,
          code: editCode,
          coupleNames: `${resolvedDraft.groomName || ''} & ${resolvedDraft.brideName || ''}`.trim(),
          groomName: resolvedDraft.groomName,
          brideName: resolvedDraft.brideName,
          weddingDate: {
            day: resolvedDraft.weddingDate,
            month: resolvedDraft.weddingMonth,
            year: resolvedDraft.weddingYear
          },
          weddingTime: resolvedDraft.weddingTime,
          mahalName: resolvedDraft.mahalName,
          venueAddress: resolvedDraft.venueAddress,
          venueCity: resolvedDraft.venueCity,
          venueName: resolvedDraft.venueAddress,
          state: resolvedDraft.state,
          mapLink: resolvedDraft.mapLink,
          photos: resolvedDraft.photos,
          eventSchedule: resolvedDraft.scheduleItems,
          scheduleData: {
            showSchedule: resolvedDraft.showSchedule !== undefined ? resolvedDraft.showSchedule : true,
            showGallery: resolvedDraft.showGallery !== undefined ? resolvedDraft.showGallery : true,
            items: resolvedDraft.scheduleItems
          },
          storyData: {
            photos: resolvedDraft.photos
          },
          isRsvpPaid: effectiveRsvpPaid,
          wasRsvpPaid: effectiveRsvpPaid,
          invitationData: {
            showGallery: resolvedDraft.showGallery !== undefined ? resolvedDraft.showGallery : true,
            showSchedule: resolvedDraft.showSchedule !== undefined ? resolvedDraft.showSchedule : true,
            showWelcome: resolvedDraft.showWelcome !== undefined ? resolvedDraft.showWelcome : true,
            showVenue: resolvedDraft.showVenue !== undefined ? resolvedDraft.showVenue : true,
            showCountdown: resolvedDraft.showCountdown !== undefined ? resolvedDraft.showCountdown : true,
            welcomeMessage: resolvedDraft.welcomeMessage,
            hasRsvp: Boolean(resolvedDraft.hasRsvp),
            isRsvpPaid: effectiveRsvpPaid,
            showFamilySection: resolvedDraft.showFamilySection,
            familyMessage: resolvedDraft.familyMessage,
            familyPhoto: resolvedDraft.familyPhoto,
            showCustomSection: resolvedDraft.showCustomSection,
            customSectionTitle: resolvedDraft.customSectionTitle,
            customSectionSubtitle: resolvedDraft.customSectionSubtitle,
            customSectionDate: resolvedDraft.customSectionDate,
            customSectionLocation: resolvedDraft.customSectionLocation,
            customSectionContent: resolvedDraft.customSectionContent,
            customSectionPosition: resolvedDraft.customSectionPosition
          },
          rsvpData: {
            enabled: Boolean(resolvedDraft.hasRsvp && effectiveRsvpPaid),
            isPaid: effectiveRsvpPaid,
            allowGuestCount: true,
            allowEventSelection: true,
            allowMessage: true,
            allowMaybe: false,
          }
          // status is server-controlled; editing a paid invite keeps it PAID
        }
        await saveInvitation(inviteRequest)
      } else {
        updateDraft({ ...formData, templateId: templateId || formData.templateId })
      }
      window.scrollTo(0, 0)
      if (editCode) {
        navigate(`/account/${editCode}`)
      } else {
        navigate(`/templates/${templateId}?customPreview=true`)
      }
    } catch (err) {
      console.error('Save failed:', err)
      alert(err.message || 'Failed to save changes. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }


  const handleUpgradeRsvp = async () => {
    setIsSaving(true)
    try {
      // 1. Process pending image uploads if any
      const resolvedPhotos = [...(formData.photos || [null, null, null])]
      const pendingFiles = formData._pendingPhotoFiles || {}
      
      const photoUploadPromises = Object.entries(pendingFiles).map(async ([index, file]) => {
        if (file && (file instanceof Blob || file instanceof File)) {
          const compressed = await compressImageForUpload(file)
          const resultUrl = await uploadToR2(compressed)
          if (resultUrl) {
            resolvedPhotos[Number(index)] = resultUrl
          }
        }
      })

      let resolvedFamilyPhoto = formData.familyPhoto || null
      if (formData._pendingFamilyPhotoFile && (formData._pendingFamilyPhotoFile instanceof Blob || formData._pendingFamilyPhotoFile instanceof File)) {
        const compressedFamily = await compressImageForUpload(formData._pendingFamilyPhotoFile)
        const familyResultUrl = await uploadToR2(compressedFamily)
        if (familyResultUrl) {
          resolvedFamilyPhoto = familyResultUrl
        }
      }

      await Promise.all(photoUploadPromises)

      const finalPhotos = resolvedPhotos.map(p => (p && typeof p === 'string' && p.startsWith('blob:') ? null : p))
      const finalFamilyPhoto = resolvedFamilyPhoto && typeof resolvedFamilyPhoto === 'string' && resolvedFamilyPhoto.startsWith('blob:') 
        ? null 
        : resolvedFamilyPhoto

      const resolvedTemplateId = formData.templateId || templateId || draftData?.templateId || 'twilight-serenade'
      const resolvedCode = editCode || formData.code || draftData?.code

      const newFormData = { 
        ...formData, 
        photos: finalPhotos, 
        familyPhoto: finalFamilyPhoto,
        code: resolvedCode,
        templateId: resolvedTemplateId,
        hasRsvp: true
      }
      delete newFormData._pendingPhotoFiles
      delete newFormData._pendingFamilyPhotoFile

      updateDraft(newFormData)
      navigate(`/payment?templateId=${encodeURIComponent(resolvedTemplateId)}${resolvedCode ? `&code=${encodeURIComponent(resolvedCode)}` : ''}`, {
        state: {
          draftData: newFormData,
          templateId: resolvedTemplateId,
          isRsvpUpgrade: true
        }
      })
    } catch (err) {
      console.error('Upgrade to RSVP failed:', err)
      alert('Failed to proceed to payment. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#FDFCFB] font-saas text-iqText flex flex-col">
      {/* Header */}
      <header className="border-b border-iqBorder bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2 min-w-0 hover:opacity-85 transition-opacity">
            <img src={logo} alt="Inviteque" className="h-8 w-auto flex-shrink-0" />
            <span className="text-sm md:text-lg font-bold hidden sm:inline">Builder</span>
          </Link>
          <div className="flex items-center gap-2 md:gap-4 text-xs md:text-sm font-medium overflow-x-auto">
            <span className={step >= 1 ? 'text-iqText' : 'text-iqText/30'}>Details</span>
            <div className="h-px w-2 md:w-4 bg-iqText/20 flex-shrink-0" />
            <span className={step >= 2 ? 'text-iqText' : 'text-iqText/30'}>Personalize</span>
            <div className="h-px w-2 md:w-4 bg-iqText/20 flex-shrink-0" />
            <span className={step >= 3 ? 'text-iqText' : 'text-iqText/30'}>Customize</span>
            <div className="h-px w-2 md:w-4 bg-iqText/20 flex-shrink-0" />
            <span className={step >= 4 ? 'text-iqText' : 'text-iqText/30'}>Review</span>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-2xl px-6 py-8 md:py-12">
        <form onSubmit={handleSubmit} className="space-y-10">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-gold">Step 01</span>
                  <h2 className="text-2xl md:text-3xl font-bold">{isHouseWarming ? 'House Warming Details' : 'Essential Details'}</h2>
                  <p className="text-sm md:text-base text-iqText/60">These details are mandatory for your {template?.name || 'invitation'}.</p>
                </div>

                {isHouseWarming ? (
                  /* House Warming: Function Title (full width) + House Name */
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider opacity-50">Function Title <span className="text-red-500">*</span></label>
                      <input
                        name="groomName"
                        value={formData.groomName}
                        onChange={handleChange}
                        placeholder="e.g. House Warming"
                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors ${errors.groomName
                          ? 'border-red-500 bg-red-50 focus:border-red-500'
                          : 'border-iqBorder bg-white focus:border-iqText'
                          }`}
                      />
                      {errors.groomName && <p className="text-xs text-red-500">{errors.groomName}</p>}
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider opacity-50">House Name <span className="text-red-500">*</span></label>
                      <input
                        name="mahalName"
                        value={formData.mahalName}
                        onChange={handleChange}
                        placeholder="e.g. Karthik Nest"
                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors ${errors.mahalName
                          ? 'border-red-500 bg-red-50 focus:border-red-500'
                          : 'border-iqBorder bg-white focus:border-iqText'
                          }`}
                      />
                      {errors.mahalName && <p className="text-xs text-red-500">{errors.mahalName}</p>}
                    </div>
                  </div>
                ) : (
                  /* Wedding: Groom + Bride names side by side */
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider opacity-50">Groom's Name <span className="text-red-500">*</span></label>
                      <input
                        name="groomName"
                        value={formData.groomName}
                        onChange={handleChange}
                        placeholder="Enter groom's name"
                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors ${errors.groomName
                          ? 'border-red-500 bg-red-50 focus:border-red-500'
                          : 'border-iqBorder bg-white focus:border-iqText'
                          }`}
                      />
                      {errors.groomName && <p className="text-xs text-red-500">{errors.groomName}</p>}
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider opacity-50">Bride's Name <span className="text-red-500">*</span></label>
                      <input
                        name="brideName"
                        value={formData.brideName}
                        onChange={handleChange}
                        placeholder="Enter bride's name"
                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors ${errors.brideName
                          ? 'border-red-500 bg-red-50 focus:border-red-500'
                          : 'border-iqBorder bg-white focus:border-iqText'
                          }`}
                      />
                      {errors.brideName && <p className="text-xs text-red-500">{errors.brideName}</p>}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider opacity-50">{isHouseWarming ? 'Ceremony Date' : 'Wedding Date'} <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    name="weddingDateInput"
                    min={getTodayDateString()}
                    value={formatToDateInput(formData.weddingDate, formData.weddingMonth, formData.weddingYear)}
                    onChange={handleChange}
                    className={`w-full rounded-xl border px-4 py-3 outline-none transition-colors text-sm uppercase ${errors.weddingDate || errors.weddingMonth || errors.weddingYear
                      ? 'border-red-500 bg-red-50 focus:border-red-500'
                      : 'border-iqBorder bg-white focus:border-iqText'
                      }`}
                  />
                  {(errors.weddingDate || errors.weddingMonth || errors.weddingYear) && (
                    <p className="text-xs text-red-500">
                      {errors.weddingDate && errors.weddingDate !== 'Day is required'
                        ? errors.weddingDate
                        : isHouseWarming ? 'Please select a valid ceremony date' : 'Please select a valid wedding date'}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider opacity-50">{isHouseWarming ? 'Ceremony Time' : 'Time of Marriage'} <span className="text-red-500">*</span></label>
                  <div className="flex items-center gap-4 flex-wrap">
                    {/* Start Time */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-iqText/50 font-medium mr-1">Start:</span>
                      <input
                        type="text"
                        placeholder="HH"
                        maxLength={2}
                        value={timeParts.startHours}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '')
                          handleTimePartChange('startHours', val)
                        }}
                        onBlur={() => handleTimePartBlur('startHours')}
                        className="w-12 text-center rounded-lg border border-iqBorder bg-white py-2 text-sm font-semibold outline-none focus:border-iqText transition-colors"
                      />
                      <span className="text-iqText/40 font-bold">:</span>
                      <input
                        type="text"
                        placeholder="MM"
                        maxLength={2}
                        value={timeParts.startMinutes}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '')
                          handleTimePartChange('startMinutes', val)
                        }}
                        onBlur={() => handleTimePartBlur('startMinutes')}
                        className="w-12 text-center rounded-lg border border-iqBorder bg-white py-2 text-sm font-semibold outline-none focus:border-iqText transition-colors"
                      />
                      <select
                        value={timeParts.startAmpm}
                        onChange={(e) => {
                          handleTimePartChange('startAmpm', e.target.value)
                        }}
                        className="rounded-lg border border-iqBorder bg-white py-2 px-1 text-sm font-semibold outline-none focus:border-iqText transition-colors cursor-pointer"
                      >
                        <option value="AM">AM</option>
                        <option value="PM">PM</option>
                      </select>
                    </div>

                    <div className="h-4 w-px bg-iqBorder hidden sm:block" />

                    {/* End Time */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-iqText/50 font-medium mr-1">End (Optional):</span>
                      <input
                        type="text"
                        placeholder="HH"
                        maxLength={2}
                        value={timeParts.endHours}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '')
                          handleTimePartChange('endHours', val)
                        }}
                        onBlur={() => handleTimePartBlur('endHours')}
                        className="w-12 text-center rounded-lg border border-iqBorder bg-white py-2 text-sm font-semibold outline-none focus:border-iqText transition-colors"
                      />
                      <span className="text-iqText/40 font-bold">:</span>
                      <input
                        type="text"
                        placeholder="MM"
                        maxLength={2}
                        value={timeParts.endMinutes}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '')
                          handleTimePartChange('endMinutes', val)
                        }}
                        onBlur={() => handleTimePartBlur('endMinutes')}
                        className="w-12 text-center rounded-lg border border-iqBorder bg-white py-2 text-sm font-semibold outline-none focus:border-iqText transition-colors"
                      />
                      <select
                        value={timeParts.endAmpm}
                        onChange={(e) => {
                          handleTimePartChange('endAmpm', e.target.value)
                        }}
                        className="rounded-lg border border-iqBorder bg-white py-2 px-1 text-sm font-semibold outline-none focus:border-iqText transition-colors cursor-pointer"
                      >
                        <option value="AM">AM</option>
                        <option value="PM">PM</option>
                      </select>
                    </div>
                  </div>
                  {errors.weddingTime && <p className="text-xs text-red-500">{errors.weddingTime}</p>}
                </div>

                <div className="space-y-4">
                  {/* For house warming, mahalName (house name) is already collected above */}
                  {!isHouseWarming && (
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider opacity-50">Location of Wedding <span className="text-red-500">*</span></label>
                      <input
                        name="mahalName"
                        value={formData.mahalName}
                        onChange={handleChange}
                        placeholder="Enter location of wedding"
                        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors ${errors.mahalName
                          ? 'border-red-500 bg-red-50 focus:border-red-500'
                          : 'border-iqBorder bg-white focus:border-iqText'
                          }`}
                      />
                      {errors.mahalName && <p className="text-xs text-red-500">{errors.mahalName}</p>}
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider opacity-50">Venue Address (Street / Area) <span className="text-red-500">*</span></label>
                    <input
                      name="venueAddress"
                      value={formData.venueAddress}
                      onChange={handleChange}
                      placeholder="Enter street or area..."
                      className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors ${errors.venueAddress
                        ? 'border-red-500 bg-red-50 focus:border-red-500'
                        : 'border-iqBorder bg-white focus:border-iqText'
                        }`}
                    />
                    {errors.venueAddress && <p className="text-xs text-red-500">{errors.venueAddress}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider opacity-50">City <span className="text-red-500">*</span></label>
                    <input
                      name="venueCity"
                      value={formData.venueCity}
                      onChange={handleChange}
                      placeholder="Enter city (e.g. Bangalore)"
                      className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors ${errors.venueCity
                        ? 'border-red-500 bg-red-50 focus:border-red-500'
                        : 'border-iqBorder bg-white focus:border-iqText'
                        }`}
                    />
                    {errors.venueCity && <p className="text-xs text-red-500">{errors.venueCity}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider opacity-50">State <span className="text-red-500">*</span></label>
                    <input
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      placeholder="Enter the State"
                      className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition-colors ${errors.state
                        ? 'border-red-500 bg-red-50 focus:border-red-500'
                        : 'border-iqBorder bg-white focus:border-iqText'
                        }`}
                    />
                    {errors.state && <p className="text-xs text-red-500">{errors.state}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider opacity-50">Google Map Link <span className="text-red-500">*</span></label>
                  <div className="flex items-center gap-2">
                    <input
                      name="mapLink"
                      value={formData.mapLink}
                      onChange={handleChange}
                      placeholder="https://goo.gl/maps/..."
                      className={`flex-1 rounded-xl border px-4 py-3 outline-none transition-colors text-sm ${errors.mapLink
                        ? 'border-red-500 bg-red-50 focus:border-red-500'
                        : 'border-iqBorder bg-white focus:border-iqText'
                        }`}
                    />
                    <div className="relative">
                      <button
                        type="button"
                        onMouseEnter={() => setShowMapTooltip(true)}
                        onMouseLeave={() => setShowMapTooltip(false)}
                        className="flex-shrink-0 flex h-10 w-10 items-center justify-center rounded-lg bg-iqBg text-iqText/60 hover:bg-iqText/10 transition-colors"
                      >
                        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                        </svg>
                      </button>
                      {showMapTooltip && (
                        <div className="absolute top-12 right-0 bg-black text-white text-xs rounded-lg p-3 whitespace-normal z-50 w-56 space-y-2">
                          <p className="font-semibold">How to get the Google Maps link:</p>
                          <ol className="list-decimal list-inside space-y-1">
                            <li>Open Google Maps</li>
                            <li>Search or navigate to your venue location</li>
                            <li>Right-click on the exact location pin</li>
                            <li>Click "What's here?"</li>
                            <li>Copy the link from the address bar</li>
                            <li>Paste it above</li>
                          </ol>
                        </div>
                      )}
                    </div>
                  </div>
                  {errors.mapLink && <p className="text-xs text-red-500">{errors.mapLink}</p>}
                </div>

                <div className="pt-6 flex gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="flex-1 rounded-full border border-iqBorder py-3 md:py-4 text-sm font-bold transition hover:bg-iqText/5"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="flex-[2] rounded-full bg-black py-3 md:py-4 text-sm font-bold text-white shadow-xl transition hover:opacity-90"
                  >
                    Continue
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-gold">Step 02</span>
                  <h2 className="text-2xl md:text-3xl font-bold">{isHouseWarming ? 'Ceremony Schedule' : 'Add Magic'}</h2>
                  <p className="text-sm md:text-base text-iqText/60">{isHouseWarming ? 'Customize the event timings for your house warming ceremony.' : 'Choose your optional sections and fill their details.'}</p>
                </div>

                <div className="space-y-6">
                  {/* Photo Gallery Option — Hidden for house warming */}
                  {!isHouseWarming && (
                    <div className="space-y-4">
                      <label className="flex items-center gap-4 cursor-pointer rounded-2xl border border-iqBorder bg-white p-4 md:p-5 transition-all hover:shadow-md">
                        <input
                          type="checkbox"
                          name="showGallery"
                          checked={formData.showGallery}
                          onChange={handleChange}
                          className="h-5 w-5 rounded accent-black flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-base md:text-lg">Photo Gallery</p>
                          <p className="text-xs text-iqText/50">Showcase your pre-wedding shoot.</p>
                        </div>
                      </label>

                      {formData.showGallery && (
                        <div className="ml-0 md:ml-9 space-y-4 rounded-2xl border border-dashed border-iqBorder p-4 md:p-6 bg-iqBg/30">
                          <p className="text-xs font-bold uppercase tracking-wider opacity-50">Upload Photos (Optional)</p>
                          <div className="grid grid-cols-3 gap-3 md:gap-4">
                            {[0, 1, 2].map(i => (
                              <div key={i} className="group relative aspect-square">
                                <label className="cursor-pointer overflow-hidden rounded-xl border border-iqBorder bg-white transition-all hover:border-iqText h-full w-full flex">
                                  {formData.photos?.[i] ? (
                                    <img src={formData.photos[i]} alt={`photo-${i}`} className="h-full w-full object-cover" />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center text-iqText/20 transition-colors group-hover:text-iqText">
                                      <span className="text-2xl md:text-3xl">+</span>
                                    </div>
                                  )}
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => handleFileChange(i, e)}
                                  />
                                </label>
                                {formData.photos?.[i] && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.preventDefault()
                                      e.stopPropagation()
                                      handleRemovePhoto(i)
                                    }}
                                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-red-500 text-white flex items-center justify-center opacity-100 transition-opacity shadow-md hover:bg-red-600 z-50"
                                  >
                                    <span className="text-xs font-bold">✕</span>
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                          <p className="text-[10px] text-iqText/40 italic">* These photos will be displayed in a cinematic grid. If no photos are uploaded, default images will be shown.</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Schedule Option */}
                  <div className="space-y-4">
                    <label className="flex items-center gap-4 cursor-pointer rounded-2xl border border-iqBorder bg-white p-4 md:p-5 transition-all hover:shadow-md">
                      <input
                        type="checkbox"
                        name="showSchedule"
                        checked={formData.showSchedule}
                        onChange={handleChange}
                        className="h-5 w-5 rounded accent-black flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-base md:text-lg">{isHouseWarming ? 'Event Schedule' : 'Wedding Schedule'}</p>
                        <p className="text-xs text-iqText/50">{isHouseWarming ? 'List your house warming event timings.' : 'List your ceremony timelines.'}</p>
                      </div>
                    </label>
                    {!formData.showSchedule && (
                      <div className="ml-0 md:ml-9 rounded-xl bg-amber-50/90 border border-amber-200/70 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
                        <span className="text-base leading-none">ℹ️</span>
                        <div className="space-y-1">
                          <p className="font-semibold text-amber-950">Visual Schedule Section is Hidden on Invitation</p>
                          <p className="text-amber-800/90 leading-relaxed">
                            The visual schedule timeline will not appear on your invitation, but the events below will still be used in your <strong>RSVP section</strong> so guests can select which events they will attend.
                          </p>
                        </div>
                      </div>
                    )}
                    <div className="ml-0 md:ml-9 space-y-3 md:space-y-4">
                        {formData.scheduleItems.length === 0 ? (
                          <div className="text-center py-8 border border-dashed border-iqBorder rounded-2xl bg-white text-sm text-iqText/40 font-medium">
                            No events added yet. Add events to display them in the schedule.
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {formData.scheduleItems.map((item, idx) => {
                              const { hours, minutes, ampm } = parseTimeParts(item.time)
                              return (
                                <div key={idx} className="relative rounded-2xl border border-iqBorder bg-white p-4 md:p-5 shadow-sm transition-all hover:shadow-md space-y-4">
                                  {/* Card Header */}
                                  <div className="flex items-center justify-between border-b border-iqBg pb-2">
                                    <span className="rounded-lg bg-iqBg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-iqText/50">
                                      Event {idx + 1}
                                    </span>
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => handleDuplicateScheduleItem(idx)}
                                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                                      >
                                        Duplicate
                                      </button>
                                      <span className="text-iqBorder opacity-40">|</span>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteScheduleItem(idx)}
                                        className="text-xs font-semibold text-red-500 hover:text-red-600 transition-colors"
                                      >
                                        Remove
                                      </button>
                                    </div>
                                  </div>

                                  {/* Inputs */}
                                  <div className="space-y-3">
                                    {/* Event Name */}
                                    <div className="space-y-1">
                                      <label className="text-[10px] font-bold uppercase tracking-wider opacity-45">Event Name</label>
                                      <input
                                        placeholder="e.g. Haldi Ceremony, Reception"
                                        value={item.title || ''}
                                        onChange={(e) => handleScheduleChange(idx, 'title', e.target.value)}
                                        className="w-full rounded-xl border border-iqBorder bg-transparent px-3 py-2 text-sm outline-none focus:border-iqText transition-colors"
                                      />
                                      {errors[`scheduleItem_${idx}_title`] && (
                                        <p className="text-xs text-red-500 mt-0.5">{errors[`scheduleItem_${idx}_title`]}</p>
                                      )}
                                    </div>

                                    <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                                      {/* Time Selectors */}
                                      <div className="space-y-1">
                                        <label className="text-[10px] font-bold uppercase tracking-wider opacity-45">Time</label>
                                        <div className="flex items-center gap-1">
                                          <input
                                            type="text"
                                            placeholder="HH"
                                            maxLength={2}
                                            value={hours}
                                            onChange={(e) => {
                                              const val = e.target.value.replace(/\D/g, '')
                                              const newTime = `${val}:${minutes} ${ampm}`
                                              handleScheduleChange(idx, 'time', newTime)
                                            }}
                                            onBlur={(e) => {
                                              let val = e.target.value.trim()
                                              if (val) {
                                                let num = parseInt(val, 10)
                                                if (isNaN(num)) num = 12
                                                num = Math.min(Math.max(num, 1), 12)
                                                val = String(num).padStart(2, '0')
                                              } else {
                                                val = '12'
                                              }
                                              const newTime = `${val}:${minutes} ${ampm}`
                                              handleScheduleChange(idx, 'time', newTime)
                                            }}
                                            className="w-10 text-center rounded-lg border border-iqBorder bg-transparent py-2 text-sm font-semibold outline-none focus:border-iqText transition-colors"
                                          />
                                          <span className="text-iqText/40 font-bold">:</span>
                                          <input
                                            type="text"
                                            placeholder="MM"
                                            maxLength={2}
                                            value={minutes}
                                            onChange={(e) => {
                                              const val = e.target.value.replace(/\D/g, '')
                                              const newTime = `${hours}:${val} ${ampm}`
                                              handleScheduleChange(idx, 'time', newTime)
                                            }}
                                            onBlur={(e) => {
                                              let val = e.target.value.trim()
                                              if (val) {
                                                let num = parseInt(val, 10)
                                                if (isNaN(num)) num = 0
                                                num = Math.min(Math.max(num, 0), 59)
                                                val = String(num).padStart(2, '0')
                                              } else {
                                                val = '00'
                                              }
                                              const newTime = `${hours}:${val} ${ampm}`
                                              handleScheduleChange(idx, 'time', newTime)
                                            }}
                                            className="w-10 text-center rounded-lg border border-iqBorder bg-transparent py-2 text-sm font-semibold outline-none focus:border-iqText transition-colors"
                                          />
                                          <select
                                            value={ampm}
                                            onChange={(e) => {
                                              const val = e.target.value
                                              const newTime = `${hours}:${minutes} ${val}`
                                              handleScheduleChange(idx, 'time', newTime)
                                            }}
                                            className="flex-1 rounded-lg border border-iqBorder bg-white py-2 px-1 text-sm font-semibold outline-none focus:border-iqText transition-colors cursor-pointer"
                                          >
                                            <option value="AM">AM</option>
                                            <option value="PM">PM</option>
                                          </select>
                                        </div>
                                        {errors[`scheduleItem_${idx}_time`] && (
                                          <p className="text-xs text-red-500 mt-0.5">{errors[`scheduleItem_${idx}_time`]}</p>
                                        )}
                                      </div>

                                      {/* Date / Day */}
                                      <div className="space-y-1">
                                        <label className="text-[10px] font-bold uppercase tracking-wider opacity-45">Date / Day</label>
                                        <input
                                          placeholder="e.g. Day 1, Jul 9"
                                          value={item.date || ''}
                                          onChange={(e) => handleScheduleChange(idx, 'date', e.target.value)}
                                          className="w-full rounded-xl border border-iqBorder bg-transparent px-3 py-2 text-sm outline-none focus:border-iqText transition-colors"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={handleAddScheduleItem}
                          className="w-full rounded-xl border-2 border-dashed border-iqBorder py-3.5 text-sm font-bold text-iqText/60 hover:text-iqText hover:border-iqText transition-colors bg-white/50"
                        >
                          + Add More Event
                        </button>
                      </div>
                  </div>

                  {/* Family Message / Picture Section (Housewarming Specific) */}
                  {isHouseWarming && (
                    <div className="space-y-4">
                      <label className="flex items-center gap-4 cursor-pointer rounded-2xl border border-iqBorder bg-white p-4 md:p-5 transition-all hover:shadow-md">
                        <input
                          type="checkbox"
                          name="showFamilySection"
                          checked={formData.showFamilySection}
                          onChange={handleChange}
                          className="h-5 w-5 rounded accent-black flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-base md:text-lg">Family Welcome Section</p>
                          <p className="text-xs text-iqText/50">Showcase a family picture and a custom message.</p>
                        </div>
                      </label>

                      {formData.showFamilySection && (
                        <div className="ml-0 md:ml-9 space-y-4 rounded-2xl border border-dashed border-iqBorder p-4 md:p-6 bg-iqBg/30">
                          {/* Welcome Message Textarea */}
                          <div className="space-y-1">
                            <div className="flex justify-between items-center">
                              <label className="text-xs font-bold uppercase tracking-wider opacity-50">Welcome Message</label>
                              <span className="text-[10px] font-bold text-iqText/40 uppercase">
                                {formData.familyMessage ? formData.familyMessage.trim().split(/\s+/).filter(Boolean).length : 0} / 60 Words
                              </span>
                            </div>
                            <textarea
                              rows={4}
                              placeholder="Add a welcoming family message for the guests (max 60 words)..."
                              value={formData.familyMessage}
                              onChange={handleFamilyMessageChange}
                              className="w-full rounded-xl border border-iqBorder bg-white px-4 py-3 text-sm outline-none focus:border-iqText transition-colors resize-none leading-relaxed"
                            />
                          </div>

                          {/* Family Picture Upload */}
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider opacity-50 block">Family Picture</label>
                            <div className="flex items-center gap-4">
                              <div className="relative h-28 w-28 rounded-xl border border-iqBorder bg-white overflow-hidden flex items-center justify-center flex-shrink-0">
                                {formData.familyPhoto ? (
                                  <img src={formData.familyPhoto} alt="Family" className="h-full w-full object-cover" />
                                ) : (
                                  <div className="text-[10px] text-center text-iqText/30 px-2 font-medium">No Image Uploaded</div>
                                )}
                              </div>
                              <div className="space-y-2">
                                <label className="inline-block rounded-xl bg-iqText text-white px-4 py-2 text-xs font-bold tracking-wide hover:bg-iqText/80 transition-colors cursor-pointer">
                                  Upload Picture
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleFamilyPhotoUpload}
                                  />
                                </label>
                                <p className="text-[10px] text-iqText/40 italic max-w-[280px]">
                                  * Upload a landscape/square photo of your family. If left empty, a default graphic will be used.
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-6 flex gap-4">
                  <button
                    type="button"
                    onClick={prevStep}
                    className="flex-1 rounded-full border border-iqBorder py-3 md:py-4 text-sm font-bold transition hover:bg-iqText/5"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep2}
                    className="flex-[2] rounded-full bg-black py-3 md:py-4 text-sm font-bold text-white shadow-xl transition hover:opacity-90"
                  >
                    Continue
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-gold">Step 03</span>
                  <h2 className="text-2xl md:text-3xl font-bold">Customize Sections &amp; Features</h2>
                  <p className="text-sm md:text-base text-iqText/60">
                    Enable or disable any section, add bespoke content, or configure RSVP settings to make your invitation truly yours.
                  </p>
                </div>

                <div className="space-y-6">
                  {/* Section Visibility Controls */}
                  <div className="rounded-2xl border border-iqBorder bg-white p-5 md:p-6 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-iqBg pb-3">
                      <div>
                        <h3 className="text-base font-bold text-iqText">Template Section Visibility</h3>
                        <p className="text-xs text-iqText/50">Turn individual sections on or off as desired</p>
                      </div>
                      <span className="text-xs font-bold px-2.5 py-1 bg-amber-50 text-amber-700 rounded-full border border-amber-200">
                        Modular
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {/* Photo Moments Toggle */}
                      <label className="flex items-center justify-between p-3 rounded-xl border border-iqBorder hover:bg-iqBg/20 cursor-pointer transition-colors">
                        <span className="text-xs font-bold">1. Our Moments / Photo Cards</span>
                        <input
                          type="checkbox"
                          name="showGallery"
                          checked={formData.showGallery !== false}
                          onChange={(e) => setFormData(prev => ({ ...prev, showGallery: e.target.checked }))}
                          className="h-4 w-4 rounded accent-black"
                        />
                      </label>

                      {/* Welcome Message Toggle */}
                      {!['twilight-serenade', 'sunflower-fields', 'everlastingvows'].includes(templateId) && (
                        <>
                          <label className="flex items-center justify-between p-3 rounded-xl border border-iqBorder hover:bg-iqBg/20 cursor-pointer transition-colors mt-2">
                            <span className="text-xs font-bold">2. Welcome Invitation Message</span>
                            <input
                              type="checkbox"
                              name="showWelcome"
                              checked={formData.showWelcome !== false}
                              onChange={(e) => setFormData(prev => ({ ...prev, showWelcome: e.target.checked }))}
                              className="h-4 w-4 rounded accent-black"
                            />
                          </label>
                          
                          {formData.showWelcome !== false && (
                            <div className="col-span-1 sm:col-span-2 space-y-2 mt-2 ml-4">
                              <label className="text-xs font-bold uppercase tracking-wider opacity-50">Custom Welcome Message (Optional)</label>
                              <textarea
                                name="welcomeMessage"
                                rows={3}
                                value={formData.welcomeMessage || ''}
                                onChange={handleChange}
                                placeholder="e.g. Together with our families, we joyfully invite you..."
                                className="w-full rounded-xl border border-iqBorder bg-white px-4 py-3 text-sm outline-none focus:border-iqText transition-colors resize-none leading-relaxed"
                              />
                            </div>
                          )}
                        </>
                      )}

                      {/* Schedule Toggle */}
                      <label className="flex items-center justify-between p-3 rounded-xl border border-iqBorder hover:bg-iqBg/20 cursor-pointer transition-colors mt-2">
                        <span className="text-xs font-bold">3. Event Schedule &amp; Timelines</span>
                        <input
                          type="checkbox"
                          name="showSchedule"
                          checked={formData.showSchedule !== false}
                          onChange={(e) => setFormData(prev => ({ ...prev, showSchedule: e.target.checked }))}
                          className="h-4 w-4 rounded accent-black"
                        />
                      </label>

                      {/* Venue Section Toggle */}
                      <label className="flex items-center justify-between p-3 rounded-xl border border-iqBorder hover:bg-iqBg/20 cursor-pointer transition-colors mt-2">
                        <span className="text-xs font-bold">4. Venue Details &amp; QR Map</span>
                        <input
                          type="checkbox"
                          name="showVenue"
                          checked={formData.showVenue !== false}
                          onChange={(e) => setFormData(prev => ({ ...prev, showVenue: e.target.checked }))}
                          className="h-4 w-4 rounded accent-black"
                        />
                      </label>

                      {/* Countdown Toggle */}
                      <label className="flex items-center justify-between p-3 rounded-xl border border-iqBorder hover:bg-iqBg/20 cursor-pointer transition-colors mt-2">
                        <span className="text-xs font-bold">5. Live Countdown Timer</span>
                        <input
                          type="checkbox"
                          name="showCountdown"
                          checked={formData.showCountdown !== false}
                          onChange={(e) => setFormData(prev => ({ ...prev, showCountdown: e.target.checked }))}
                          className="h-4 w-4 rounded accent-black"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Enable Switch */}
                  <label className="flex items-center gap-4 cursor-pointer rounded-2xl border border-iqBorder bg-white p-4 md:p-5 transition-all hover:shadow-md">
                    <input
                      type="checkbox"
                      name="showCustomSection"
                      checked={formData.showCustomSection}
                      onChange={handleChange}
                      className="h-5 w-5 rounded accent-black flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-base md:text-lg">Add Custom Section</p>
                      <p className="text-xs text-iqText/50">Display a full-screen custom section below the Hero section.</p>
                    </div>
                  </label>

                  {formData.showCustomSection && (
                    <div className="space-y-6 rounded-2xl border border-dashed border-iqBorder p-4 md:p-6 bg-iqBg/30">
                      {/* Section Title */}
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider opacity-50">Section Title</label>
                        <input
                          name="customSectionTitle"
                          value={formData.customSectionTitle || ''}
                          onChange={handleChange}
                          placeholder="e.g. Engagement Ceremony / Special Announcement"
                          className="w-full rounded-xl border border-iqBorder bg-white px-4 py-3 text-sm outline-none focus:border-iqText transition-colors"
                        />
                      </div>

                      {/* Subtitle / Tagline */}
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider opacity-50">Subtitle / Sub-heading (Optional)</label>
                        <input
                          name="customSectionSubtitle"
                          value={formData.customSectionSubtitle || ''}
                          onChange={handleChange}
                          placeholder="e.g. Joined Hands in Celebration"
                          className="w-full rounded-xl border border-iqBorder bg-white px-4 py-3 text-sm outline-none focus:border-iqText transition-colors"
                        />
                      </div>

                      {/* Date / Highlight Tag */}
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider opacity-50">Engagement / Special Date (Optional)</label>
                        <input
                          name="customSectionDate"
                          value={formData.customSectionDate || ''}
                          onChange={handleChange}
                          placeholder="e.g. Dec 12, 2025"
                          className="w-full rounded-xl border border-iqBorder bg-white px-4 py-3 text-sm outline-none focus:border-iqText transition-colors"
                        />
                      </div>

                      {/* Location / Venue Details */}
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider opacity-50">Location / Venue Details (Optional)</label>
                        <input
                          name="customSectionLocation"
                          value={formData.customSectionLocation || ''}
                          onChange={handleChange}
                          placeholder="e.g. Grand Ballroom, The Leela Palace, Bangalore"
                          className="w-full rounded-xl border border-iqBorder bg-white px-4 py-3 text-sm outline-none focus:border-iqText transition-colors"
                        />
                      </div>

                      {/* Main Text Content */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-bold uppercase tracking-wider opacity-50">Custom Text Content</label>
                          <span className="text-[10px] font-bold text-iqText/40 uppercase">
                            {formData.customSectionContent ? formData.customSectionContent.trim().split(/\s+/).filter(Boolean).length : 0} Words
                          </span>
                        </div>
                        <textarea
                          name="customSectionContent"
                          rows={5}
                          value={formData.customSectionContent || ''}
                          onChange={handleChange}
                          placeholder="Write your custom invitation message, engagement notes, or special details here..."
                          className="w-full rounded-xl border border-iqBorder bg-white px-4 py-3 text-sm outline-none focus:border-iqText transition-colors resize-none leading-relaxed"
                        />
                      </div>
                    </div>
                  )}
                  {/* RSVP & Guest Management Addon Option (+₹500) */}
                  <label className="flex items-center gap-4 cursor-pointer rounded-2xl border border-iqBorder bg-white p-4 md:p-5 transition-all hover:shadow-md">
                    <input
                      type="checkbox"
                      name="hasRsvp"
                      checked={Boolean(formData.hasRsvp)}
                      onChange={(e) => setFormData(prev => ({ ...prev, hasRsvp: e.target.checked }))}
                      className="h-5 w-5 rounded accent-emerald-700 flex-shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3 mb-1">
                        <p className="font-bold text-base md:text-lg">Enable RSVP &amp; Guest Management</p>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 flex-shrink-0 whitespace-nowrap">
                          +₹500
                        </span>
                      </div>
                      <p className="text-xs text-iqText/50">
                        Collect guest attendance, headcounts, event choices, and manage guest links with a live RSVP dashboard.
                      </p>
                      <p className="text-[10px] text-amber-600 mt-2 italic font-medium bg-amber-50 p-2 rounded-lg border border-amber-200">
                        Note: The events selected in the schedule section during this initial purchase flow will be fixed for your RSVP. You will not be able to change or remove these events after purchase, as they are permanently linked to your dashboard data.
                      </p>
                    </div>
                  </label>
                </div>

                <div className="pt-6 flex gap-4">
                  <button
                    type="button"
                    onClick={prevStep}
                    className="flex-1 rounded-full border border-iqBorder py-3 md:py-4 text-sm font-bold transition hover:bg-iqText/5"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={nextStep}
                    className="flex-[2] rounded-full bg-black py-3 md:py-4 text-sm font-bold text-white shadow-xl transition hover:opacity-90"
                  >
                    Continue
                  </button>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-gold">Step 04</span>
                  <h2 className="text-2xl md:text-3xl font-bold">Ready for Preview?</h2>
                  <p className="text-sm md:text-base text-iqText/60">You've successfully customized your {template?.name || 'invitation'}. Click below to see how it looks!</p>
                </div>

                <div className="rounded-2xl border border-iqBorder bg-white p-4 md:p-6 space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="opacity-50">Template</span>
                    <span className="font-bold">{template?.name || templateId}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="opacity-50">{isHouseWarming ? 'Function Title' : 'Couple'}</span>
                    <span className="font-bold">{isHouseWarming ? formData.groomName : `${formData.groomName} & ${formData.brideName}`}</span>
                  </div>
                  {isHouseWarming && (
                    <div className="flex justify-between text-sm">
                      <span className="opacity-50">House Name</span>
                      <span className="font-bold">{formData.mahalName}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="opacity-50">Date</span>
                    <span className="font-bold">{formData.weddingDate} {formData.weddingMonth} {formData.weddingYear}</span>
                  </div>
                  {formData.showCustomSection && (
                    <div className="flex justify-between text-sm">
                      <span className="opacity-50">Custom Section</span>
                      <span className="font-bold text-green-600">Enabled ({formData.customSectionTitle || 'Custom Info'})</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-sm">
                    <span className="opacity-50">RSVP &amp; Guest Management</span>
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold ${formData.hasRsvp ? 'text-emerald-700' : 'opacity-40'}`}>
                        {formData.hasRsvp ? 'Enabled' : 'Disabled'}
                      </span>
                      {formData.hasRsvp && formData.status === 'PAID' && !formData.wasRsvpPaid && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                          Upgrade: ₹500
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* RSVP Upgrade Banner (if pending) */}
                {editCode && formData.status === 'PAID' && formData.hasRsvp && !formData.wasRsvpPaid && (
                  <div className="w-full rounded-2xl border border-amber-200 bg-amber-50/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left shadow-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800 text-lg flex-shrink-0">
                        ⚡
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-amber-950">RSVP Add-on Selected (+₹500)</p>
                        <p className="text-xs text-amber-800/80 mt-0.5">Activate guest attendance tracking and dashboard on your live link</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleUpgradeRsvp}
                      disabled={isSaving}
                      className="self-start sm:self-auto px-5 h-10 rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-95 text-white font-semibold text-xs shadow-sm transition-all flex items-center justify-center gap-2 flex-shrink-0 whitespace-nowrap"
                    >
                      <span>💳</span>
                      <span>Pay ₹500 &amp; Activate</span>
                    </button>
                  </div>
                )}

                {/* Navigation and Action Buttons */}
                <div className="w-full pt-4 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    onClick={prevStep}
                    className="w-full sm:w-32 h-12 rounded-xl border border-neutral-300 bg-white text-sm font-semibold text-neutral-700 hover:bg-neutral-50 hover:text-black transition-all flex items-center justify-center flex-shrink-0 shadow-sm"
                  >
                    Back
                  </button>

                  {editCode ? (
                    <div className="w-full flex-1 flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          updateDraft(formData)
                          window.open(`/templates/${templateId}/${editCode}?preview=true`, '_blank')
                        }}
                        className="w-full sm:flex-1 h-12 rounded-xl border border-neutral-300 bg-white text-sm font-semibold text-neutral-800 shadow-sm transition-all hover:bg-neutral-50 flex items-center justify-center gap-2"
                      >
                        <span className="text-base leading-none">👁️</span>
                        <span>Preview Live</span>
                      </button>
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="w-full sm:flex-[1.5] h-12 rounded-xl bg-black hover:bg-neutral-800 text-sm font-semibold text-white shadow-md transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        <span>💾</span>
                        <span>{isSaving ? 'Saving Changes...' : 'Save Changes'}</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="submit"
                      className="w-full sm:flex-1 h-12 rounded-xl bg-black text-sm font-semibold text-white shadow-md transition-all hover:bg-neutral-800 flex items-center justify-center"
                    >
                      View Preview
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </main>

      <footer className="border-t border-iqBorder bg-white/80 backdrop-blur-md mt-auto">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <img src={logo} alt="Inviteque" className="h-6 w-auto" loading="lazy" />
            <span className="font-parisienne text-xl font-normal text-iqText leading-none">Inviteque</span>
          </div>
          <span className="text-xs font-medium text-iqText/40">© {new Date().getFullYear()} Inviteque</span>
        </div>
      </footer>
    </div>
  )
}
