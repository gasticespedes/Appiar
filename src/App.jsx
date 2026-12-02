import { useEffect, useRef, useState } from 'react'
import { cloudSyncConfigured, createSharedTrip, loadSharedTrip, saveSharedTrip } from './cloudTrips.js'
import { CalendarDays, LayoutDashboard, MapPin, WalletCards } from 'lucide-react'
import './App.css'

const tripStorageKey = 'appiar-trip-v1'
const exchangeStorageKey = 'appiar-exchange-v1'
const accessCodeStorageKey = 'appiar-share-code'
const currencies = ['EUR', 'USD', 'ARS']
const categories = ['Comida', 'Transporte', 'Hospedaje', 'Experiencias', 'Otro']
const activityTypes = ['Visita', 'Comida', 'Hospedaje', 'Actividad', 'Traslado', 'Otro']
const transportOptions = ['Por definir', 'Tren', 'Autobús', 'Avión', 'Ferry', 'Auto']

const initialTrip = {
  name: 'Eurotrip de verano',
  startDate: '2027-06-12',
  endDate: '2027-07-02',
  budget: { amount: 3200, currency: 'EUR' },
  destinations: [
    { id: 'paris', city: 'París', country: 'Francia', days: 4, transport: 'Inicio', arrivalTime: '', transportNote: '', imageUrl: '' },
    { id: 'roma', city: 'Roma', country: 'Italia', days: 5, transport: 'Tren', arrivalTime: '', transportNote: '', imageUrl: '' },
    { id: 'florencia', city: 'Florencia', country: 'Italia', days: 3, transport: 'Tren', arrivalTime: '', transportNote: '', imageUrl: '' },
    { id: 'barcelona', city: 'Barcelona', country: 'España', days: 4, transport: 'Avión', arrivalTime: '', transportNote: '', imageUrl: '' },
    { id: 'lisboa', city: 'Lisboa', country: 'Portugal', days: 5, transport: 'Tren', arrivalTime: '', transportNote: '', imageUrl: '' },
  ],
  expenses: [
    { id: 1, title: 'Cena en Trastevere', place: 'Roma', category: 'Comida', amount: 34, currency: 'EUR' },
    { id: 2, title: 'Museos Vaticanos', place: 'Roma', category: 'Experiencias', amount: 21, currency: 'EUR' },
    { id: 3, title: 'Pase de tren Eurail', place: 'Antes del viaje', category: 'Transporte', amount: 105, currency: 'EUR' },
    { id: 4, title: 'Vuelos internacionales', place: 'Antes del viaje', category: 'Transporte', amount: 420, currency: 'EUR' },
    { id: 5, title: 'Reserva en París', place: 'París', category: 'Hospedaje', amount: 720, currency: 'EUR' },
  ],
  activities: [],
}

function makeEmptyTrip(name, startDate, endDate) {
  return {
    name,
    startDate,
    endDate,
    budget: { amount: 0, currency: 'EUR' },
    destinations: [],
    expenses: [],
    activities: [],
  }
}

const cityPhotos = {
  amsterdam: 'photo-1512470876302-972faa2aa9a4',
  amalfi: 'photo-1612698093158-e07ac200d44e',
  barcelona: 'photo-1539037116277-4db20889f2d4',
  berlin: 'photo-1560969184-10fe8719e047',
  'costa amalfi': {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Sunset_looking_South_down_the_Amalfi_Coast_toward_Salerno_%2852786584725%29.jpg/960px-Sunset_looking_South_down_the_Amalfi_Coast_toward_Salerno_%2852786584725%29.jpg',
    credit: 'Tracey Hind',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Sunset_looking_South_down_the_Amalfi_Coast_toward_Salerno_(52786584725).jpg',
  },
  'costa amalfitana': {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Sunset_looking_South_down_the_Amalfi_Coast_toward_Salerno_%2852786584725%29.jpg/960px-Sunset_looking_South_down_the_Amalfi_Coast_toward_Salerno_%2852786584725%29.jpg',
    credit: 'Tracey Hind',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Sunset_looking_South_down_the_Amalfi_Coast_toward_Salerno_(52786584725).jpg',
  },
  'costa amalfita': {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Sunset_looking_South_down_the_Amalfi_Coast_toward_Salerno_%2852786584725%29.jpg/960px-Sunset_looking_South_down_the_Amalfi_Coast_toward_Salerno_%2852786584725%29.jpg',
    credit: 'Tracey Hind',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Sunset_looking_South_down_the_Amalfi_Coast_toward_Salerno_(52786584725).jpg',
  },
  'giardini naxos': {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Giardini_Naxos_panorama_23-01-2023_cropped_2.jpg/960px-Giardini_Naxos_panorama_23-01-2023_cropped_2.jpg',
    credit: 'Jeanne Griffin',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Giardini_Naxos_panorama_23-01-2023_cropped_2.jpg',
  },
  'giardinni naxos': {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Giardini_Naxos_panorama_23-01-2023_cropped_2.jpg/960px-Giardini_Naxos_panorama_23-01-2023_cropped_2.jpg',
    credit: 'Jeanne Griffin',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Giardini_Naxos_panorama_23-01-2023_cropped_2.jpg',
  },
  lisboa: 'photo-1555881400-74d7acaacd8b',
  londres: 'photo-1513635269975-59663e0ac1ad',
  madrid: 'photo-1603540356709-815bf17ff427',
  paris: 'photo-1502602898657-3e91760cbb34',
  roma: 'photo-1552832230-c0197dd311b5',
  salerno: {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/Approaching_town_of_Salerno.jpg/960px-Approaching_town_of_Salerno.jpg',
    credit: 'Naval S',
    license: 'CC BY 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Approaching_town_of_Salerno.jpg',
  },
  scicilia: {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Cliffs_and_beach_in_Sicily_-_P7180140_%289702012650%29.jpg/960px-Cliffs_and_beach_in_Sicily_-_P7180140_%289702012650%29.jpg',
    credit: 't_y_l',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Cliffs_and_beach_in_Sicily_-_P7180140_(9702012650).jpg',
  },
  sicilia: {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Cliffs_and_beach_in_Sicily_-_P7180140_%289702012650%29.jpg/960px-Cliffs_and_beach_in_Sicily_-_P7180140_%289702012650%29.jpg',
    credit: 't_y_l',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Cliffs_and_beach_in_Sicily_-_P7180140_(9702012650).jpg',
  },
  sicily: {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Cliffs_and_beach_in_Sicily_-_P7180140_%289702012650%29.jpg/960px-Cliffs_and_beach_in_Sicily_-_P7180140_%289702012650%29.jpg',
    credit: 't_y_l',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Cliffs_and_beach_in_Sicily_-_P7180140_(9702012650).jpg',
  },
  sorrento: 'photo-1529914266944-527632c9ea58',
  taormina: {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/Costa_de_Taormina%2C_Sicilia%2C_Italia%2C_2025-04-06%2C_DD_02.jpg/960px-Costa_de_Taormina%2C_Sicilia%2C_Italia%2C_2025-04-06%2C_DD_02.jpg',
    credit: 'Diego Delso',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Costa_de_Taormina,_Sicilia,_Italia,_2025-04-06,_DD_02.jpg',
  },
  venecia: 'photo-1514890547357-a9ee288728e0',
}

const currencyNames = { EUR: 'Euros', USD: 'Dólares', ARS: 'Pesos argentinos' }
const categoryColors = { Comida: 'coral', Experiencias: 'gold', Transporte: 'blue', Hospedaje: 'green', Otro: 'gray' }

function normalizeExpense(expense, index) {
  return {
    id: expense.id ?? `expense-${Date.now()}-${index}`,
    title: expense.title ?? 'Gasto del viaje',
    place: expense.place ?? 'Agregado hoy',
    category: categories.includes(expense.category) ? expense.category : 'Otro',
    amount: Number(expense.amount ?? 0),
    currency: currencies.includes(expense.currency) ? expense.currency : 'EUR',
  }
}

function normalizeActivity(activity, index) {
  return {
    id: activity.id ?? `activity-${index}`,
    title: activity.title ?? 'Actividad del viaje',
    date: isValidDateInput(activity.date) ? activity.date : '',
    time: /^\d{2}:\d{2}$/.test(activity.time ?? '') ? activity.time : '09:00',
    destinationId: activity.destinationId ?? '',
    location: activity.location ?? '',
    type: activityTypes.includes(activity.type) ? activity.type : 'Otro',
    notes: activity.notes ?? '',
  }
}

function isValidDateInput(value) {
  return typeof value === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(Date.parse(`${value}T00:00:00`))
}

function loadTrip() {
  try {
    const savedTrip = window.localStorage.getItem(tripStorageKey)
    if (savedTrip) {
      const parsedTrip = JSON.parse(savedTrip)
      const destinations = Array.isArray(parsedTrip.destinations)
        ? parsedTrip.destinations.map((destination, index) => ({
          id: destination.id ?? `destination-${index}`,
          city: destination.city ?? '',
          country: destination.country ?? '',
          days: Math.max(1, Number(destination.days) || 1),
          transport: destination.transport ?? (index === 0 ? 'Inicio' : 'Por definir'),
          arrivalTime: /^\d{2}:\d{2}$/.test(destination.arrivalTime ?? '') ? destination.arrivalTime : '',
          transportNote: String(destination.transportNote ?? ''),
          imageUrl: destination.imageUrl ?? '',
        }))
        : initialTrip.destinations
      const startDate = isValidDateInput(parsedTrip.startDate) ? parsedTrip.startDate : initialTrip.startDate
      const plannedDays = destinations.reduce((total, destination) => total + destination.days, 0)
      const endDate = isValidDateInput(parsedTrip.endDate) && parsedTrip.endDate >= startDate
        ? parsedTrip.endDate
        : shiftDate(startDate, Math.max(plannedDays - 1, 0))

      return {
        ...initialTrip,
        ...parsedTrip,
        startDate,
        endDate,
        budget: { ...initialTrip.budget, ...parsedTrip.budget },
        destinations,
        expenses: Array.isArray(parsedTrip.expenses)
          ? parsedTrip.expenses.map(normalizeExpense)
          : initialTrip.expenses,
        activities: Array.isArray(parsedTrip.activities)
          ? parsedTrip.activities.map(normalizeActivity)
          : [],
      }
    }

    const oldExpenses = window.localStorage.getItem('rumbo-expenses')
    return oldExpenses
      ? { ...initialTrip, expenses: JSON.parse(oldExpenses).map(normalizeExpense) }
      : initialTrip
  } catch {
    return initialTrip
  }
}

function readStoredAccessCode() {
  try {
    return window.localStorage.getItem(accessCodeStorageKey) ?? ''
  } catch {
    return ''
  }
}

function normalizeTripData(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('El viaje guardado no tiene un formato válido.')
  }

  const destinations = Array.isArray(value.destinations)
    ? value.destinations.filter((destination) => destination && typeof destination === 'object').map((destination, index) => ({
      id: destination.id ?? `destination-${index}`,
      city: String(destination.city ?? ''),
      country: String(destination.country ?? ''),
      days: Math.max(1, Number(destination.days) || 1),
      transport: transportOptions.includes(destination.transport) ? destination.transport : (index === 0 ? 'Inicio' : 'Por definir'),
      arrivalTime: /^\d{2}:\d{2}$/.test(destination.arrivalTime ?? '') ? destination.arrivalTime : '',
      transportNote: String(destination.transportNote ?? ''),
      imageUrl: String(destination.imageUrl ?? ''),
    }))
    : []
  const startDate = isValidDateInput(value.startDate) ? value.startDate : initialTrip.startDate
  const plannedDays = destinations.reduce((total, destination) => total + destination.days, 0)
  const endDate = isValidDateInput(value.endDate) && value.endDate >= startDate
    ? value.endDate
    : shiftDate(startDate, Math.max(plannedDays - 1, 0))
  const budgetAmount = Number(value.budget?.amount)

  return {
    ...initialTrip,
    ...value,
    name: typeof value.name === 'string' && value.name.trim() ? value.name : initialTrip.name,
    startDate,
    endDate,
    budget: {
      amount: Number.isFinite(budgetAmount) && budgetAmount >= 0 ? budgetAmount : initialTrip.budget.amount,
      currency: currencies.includes(value.budget?.currency) ? value.budget.currency : initialTrip.budget.currency,
    },
    destinations,
    expenses: Array.isArray(value.expenses)
      ? value.expenses.filter((expense) => expense && typeof expense === 'object').map(normalizeExpense)
      : [],
    activities: Array.isArray(value.activities)
      ? value.activities.filter((activity) => activity && typeof activity === 'object').map(normalizeActivity)
      : [],
  }
}

function loadExchange() {
  try {
    const savedExchange = window.localStorage.getItem(exchangeStorageKey)
    if (savedExchange) {
      const parsedExchange = JSON.parse(savedExchange)
      if (parsedExchange.rates?.USD > 0 && parsedExchange.rates?.ARS > 0) {
        return { ...parsedExchange, status: 'ready' }
      }
    }
  } catch {
    return { rates: null, manual: false, status: 'loading', updated: '' }
  }
  return { rates: null, manual: false, status: 'loading', updated: '' }
}

function formatMoney(value, currency) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency,
    currencyDisplay: 'code',
    maximumFractionDigits: currency === 'ARS' ? 0 : 2,
  }).format(value)
}

function formatDateRange(startDate, dayOffset, duration) {
  if (!startDate) return `${duration} días`
  const firstDay = new Date(`${startDate}T12:00:00`)
  if (Number.isNaN(firstDay.getTime())) return `${duration} días`
  firstDay.setDate(firstDay.getDate() + dayOffset)
  const lastDay = new Date(firstDay)
  lastDay.setDate(lastDay.getDate() + duration - 1)
  const formatter = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' })
  return `${formatter.format(firstDay)} — ${formatter.format(lastDay)}`
}

function getTripDuration(startDate, endDate) {
  if (!startDate || !endDate) return null
  const firstDay = Date.parse(`${startDate}T00:00:00Z`)
  const lastDay = Date.parse(`${endDate}T00:00:00Z`)
  if (Number.isNaN(firstDay) || Number.isNaN(lastDay) || lastDay < firstDay) return null
  return Math.round((lastDay - firstDay) / 86400000) + 1
}

function formatLongDate(dateValue) {
  if (!dateValue) return ''
  const date = new Date(`${dateValue}T12:00:00`)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

function shiftDate(dateValue, dayOffset) {
  if (!dateValue) return ''
  const [year, month, day] = dateValue.split('-').map(Number)
  const shifted = new Date(Date.UTC(year, month - 1, day + dayOffset))
  const shiftedMonth = String(shifted.getUTCMonth() + 1).padStart(2, '0')
  const shiftedDay = String(shifted.getUTCDate()).padStart(2, '0')
  return `${shifted.getUTCFullYear()}-${shiftedMonth}-${shiftedDay}`
}

function getDestinationPhoto(destination) {
  if (destination.imageUrl) return { src: destination.imageUrl, credit: '', license: '', source: '' }
  const normalizedCity = destination.city
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
  const photo = cityPhotos[normalizedCity]
  if (!photo) return null
  if (typeof photo === 'string') {
    return { src: `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=1000&q=80`, credit: '', license: '', source: '' }
  }
  return photo
}

function getDestinationImage(destination) {
  return getDestinationPhoto(destination)?.src ?? ''
}

function DatePickerField({ label, value, onChange, min, max, required = false }) {
  const inputRef = useRef(null)

  function openDatePicker() {
    const input = inputRef.current
    if (!input) return

    if (typeof input.showPicker === 'function') {
      input.showPicker()
    } else {
      input.focus()
      input.click()
    }
  }

  return (
    <label className="date-picker-field">
      <span>{label}</span>
      <span className="date-picker-control">
        <input ref={inputRef} type="date" value={value} min={min} max={max} onChange={onChange} required={required} />
        <button className="date-picker-trigger" type="button" title={`Abrir calendario: ${label.toLowerCase()}`} aria-label={`Abrir calendario: ${label.toLowerCase()}`} onClick={openDatePicker}>Abrir</button>
      </span>
    </label>
  )
}

function App() {
  const [trip, setTrip] = useState(loadTrip)
  const [exchange, setExchange] = useState(loadExchange)
  const [accessCode, setAccessCode] = useState(readStoredAccessCode)
  const [cloudCodeDraft, setCloudCodeDraft] = useState('')
  const [isCloudPanelOpen, setIsCloudPanelOpen] = useState(false)
  const [cloudReady, setCloudReady] = useState(() => !cloudSyncConfigured || !readStoredAccessCode())
  const [cloudStatus, setCloudStatus] = useState(() => cloudSyncConfigured && readStoredAccessCode() ? 'loading' : 'local')
  const [cloudMessage, setCloudMessage] = useState('')
  const [activeTab, setActiveTab] = useState('resumen')
  const [isNewTripFormOpen, setIsNewTripFormOpen] = useState(false)
  const [newTripDraft, setNewTripDraft] = useState({ name: '', startDate: '', endDate: '' })
  const [featuredDestinationIndex, setFeaturedDestinationIndex] = useState(0)
  const [isCarouselPaused, setIsCarouselPaused] = useState(false)
  const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false)
  const [isActivityFormOpen, setIsActivityFormOpen] = useState(false)
  const [isDestinationFormOpen, setIsDestinationFormOpen] = useState(false)
  const [isRateFormOpen, setIsRateFormOpen] = useState(false)
  const [expenseTitle, setExpenseTitle] = useState('')
  const [expenseAmount, setExpenseAmount] = useState('')
  const [expenseCurrency, setExpenseCurrency] = useState('EUR')
  const [expenseCategory, setExpenseCategory] = useState('Comida')
  const [rateDraft, setRateDraft] = useState({ USD: '', ARS: '' })
  const [destinationDraft, setDestinationDraft] = useState({ city: '', country: '', days: '3', transport: 'Tren', arrivalTime: '', transportNote: '', imageUrl: '' })
  const [activityDraft, setActivityDraft] = useState({ title: '', date: '', time: '09:00', destinationId: '', location: '', type: 'Visita', notes: '' })
  const hydratedAccessCodeRef = useRef('')

  useEffect(() => {
    if (!cloudSyncConfigured || !accessCode || hydratedAccessCodeRef.current === accessCode) return undefined

    let cancelled = false
    loadSharedTrip(accessCode)
      .then((savedTrip) => {
        if (cancelled) return
        setTrip(normalizeTripData(savedTrip))
        hydratedAccessCodeRef.current = accessCode
        setCloudReady(true)
        setCloudStatus('saved')
        setCloudMessage('Viaje cargado desde la nube.')
      })
      .catch((error) => {
        if (cancelled) return
        setCloudReady(false)
        setCloudStatus('error')
        setCloudMessage(error.message || 'No pudimos cargar el viaje guardado.')
      })

    return () => {
      cancelled = true
    }
  }, [accessCode])

  useEffect(() => {
    if (!cloudSyncConfigured || !accessCode || !cloudReady) return undefined

    const timeoutId = window.setTimeout(async () => {
      setCloudStatus('syncing')
      try {
        await saveSharedTrip(accessCode, trip)
        setCloudStatus('saved')
        setCloudMessage('Cambios guardados en la nube.')
      } catch (error) {
        setCloudStatus('error')
        setCloudMessage(error.message || 'No pudimos sincronizar los cambios.')
      }
    }, 900)

    return () => window.clearTimeout(timeoutId)
  }, [trip, accessCode, cloudReady])

  useEffect(() => {
    if (exchange.manual) return undefined

    const controller = new AbortController()
    fetch('https://open.er-api.com/v6/latest/EUR', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('No se pudo consultar la cotización')
        return response.json()
      })
      .then((data) => {
        if (data.result !== 'success' || !data.rates?.USD || !data.rates?.ARS) {
          throw new Error('La respuesta no incluye las monedas necesarias')
        }
        setExchange((current) => current.manual ? current : {
          rates: { EUR: 1, USD: data.rates.USD, ARS: data.rates.ARS },
          manual: false,
          status: 'ready',
          updated: data.time_last_update_utc,
        })
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setExchange((current) => current.manual ? current : {
          ...current,
          status: current.rates ? 'stale' : 'error',
        })
      })

    return () => controller.abort()
  }, [exchange.manual])

  useEffect(() => {
    window.localStorage.setItem(tripStorageKey, JSON.stringify(trip))
  }, [trip])

  useEffect(() => {
    if (accessCode) {
      window.localStorage.setItem(accessCodeStorageKey, accessCode)
    } else {
      window.localStorage.removeItem(accessCodeStorageKey)
    }
  }, [accessCode])

  useEffect(() => {
    if (exchange.rates) {
      window.localStorage.setItem(exchangeStorageKey, JSON.stringify(exchange))
    }
  }, [exchange])

  useEffect(() => {
    if (activeTab !== 'resumen' || isCarouselPaused || trip.destinations.length < 2) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const intervalId = window.setInterval(() => {
      setFeaturedDestinationIndex((index) => (index + 1) % trip.destinations.length)
    }, 6000)

    return () => window.clearInterval(intervalId)
  }, [activeTab, isCarouselPaused, trip.destinations.length])

  const rates = exchange.rates
  const spentInEUR = trip.expenses.reduce((total, expense) => {
    const rate = rates?.[expense.currency] ?? (expense.currency === 'EUR' ? 1 : null)
    return rate ? total + expense.amount / rate : total
  }, 0)
  const budgetRate = rates?.[trip.budget.currency] ?? (trip.budget.currency === 'EUR' ? 1 : null)
  const budgetInEUR = budgetRate ? trip.budget.amount / budgetRate : null
  const remainingInEUR = budgetInEUR === null ? null : budgetInEUR - spentInEUR
  const spentPercent = budgetInEUR > 0 ? Math.min((spentInEUR / budgetInEUR) * 100, 100) : 0
  const plannedDays = trip.destinations.reduce((total, destination) => total + destination.days, 0)
  const endDate = trip.endDate || shiftDate(trip.startDate, Math.max(plannedDays - 1, 0))
  const tripDuration = getTripDuration(trip.startDate, endDate)
  const totalDays = tripDuration ?? plannedDays
  const dayDifference = tripDuration === null ? 0 : tripDuration - plannedDays
  const canShowAllCurrencies = Boolean(rates?.USD && rates?.ARS)
  const firstDestination = trip.destinations[0]
  const secondDestination = trip.destinations[1]
  const featuredDestination = trip.destinations.length
    ? trip.destinations[featuredDestinationIndex % trip.destinations.length]
    : null
  const featuredPhoto = featuredDestination ? getDestinationPhoto(featuredDestination) : null
  const featuredDestinationImage = featuredPhoto?.src ?? ''

  function updateBudget(field, value) {
    setTrip((currentTrip) => ({
      ...currentTrip,
      budget: { ...currentTrip.budget, [field]: value },
    }))
  }

  function updateTripDate(field, value) {
    setTrip((currentTrip) => {
      const nextTrip = { ...currentTrip, [field]: value }
      if (field === 'startDate' && value && nextTrip.endDate && nextTrip.endDate < value) {
        nextTrip.endDate = value
      }
      if (field === 'endDate' && value && nextTrip.startDate && value < nextTrip.startDate) {
        nextTrip.startDate = value
      }
      return nextTrip
    })
  }

  function updateDestination(id, field, value) {
    setTrip((currentTrip) => ({
      ...currentTrip,
      destinations: currentTrip.destinations.map((destination) => destination.id === id
        ? { ...destination, [field]: field === 'days' ? Math.max(1, Number(value) || 1) : value }
        : destination),
    }))
  }

  function addDestination(event) {
    event.preventDefault()
    if (!destinationDraft.city.trim() || !destinationDraft.country.trim()) return

    setTrip((currentTrip) => ({
      ...currentTrip,
      destinations: [...currentTrip.destinations, {
        id: `destination-${Date.now()}`,
        city: destinationDraft.city.trim(),
        country: destinationDraft.country.trim(),
        days: Math.max(1, Number(destinationDraft.days) || 1),
        transport: currentTrip.destinations.length ? destinationDraft.transport : 'Inicio',
        arrivalTime: destinationDraft.arrivalTime,
        transportNote: destinationDraft.transportNote.trim(),
        imageUrl: destinationDraft.imageUrl.trim(),
      }],
    }))
    setDestinationDraft({ city: '', country: '', days: '3', transport: 'Tren', arrivalTime: '', transportNote: '', imageUrl: '' })
    setIsDestinationFormOpen(false)
  }

  function removeDestination(id) {
    setTrip((currentTrip) => ({
      ...currentTrip,
      destinations: currentTrip.destinations.filter((destination) => destination.id !== id),
    }))
  }

  function addExpense(event) {
    event.preventDefault()
    const parsedAmount = Number(expenseAmount)
    if (!expenseTitle.trim() || parsedAmount <= 0) return

    setTrip((currentTrip) => ({
      ...currentTrip,
      expenses: [{
        id: `expense-${Date.now()}`,
        title: expenseTitle.trim(),
        place: firstDestination?.city ?? 'Viaje',
        category: expenseCategory,
        amount: parsedAmount,
        currency: expenseCurrency,
      }, ...currentTrip.expenses],
    }))
    setExpenseTitle('')
    setExpenseAmount('')
    setExpenseCurrency('EUR')
    setExpenseCategory('Comida')
    setIsExpenseFormOpen(false)
  }

  function openActivityForm() {
    setActivityDraft((current) => ({
      ...current,
      date: trip.startDate,
      destinationId: trip.destinations[0]?.id ?? '',
    }))
    setIsActivityFormOpen(true)
  }

  function addActivity(event) {
    event.preventDefault()
    if (!activityDraft.title.trim() || !isValidDateInput(activityDraft.date)) return

    setTrip((currentTrip) => ({
      ...currentTrip,
      activities: [...currentTrip.activities, {
        id: `activity-${Date.now()}`,
        title: activityDraft.title.trim(),
        date: activityDraft.date,
        time: activityDraft.time,
        destinationId: activityDraft.destinationId,
        location: activityDraft.location.trim(),
        type: activityDraft.type,
        notes: activityDraft.notes.trim(),
      }],
    }))
    setActivityDraft({ title: '', date: trip.startDate, time: '09:00', destinationId: trip.destinations[0]?.id ?? '', location: '', type: 'Visita', notes: '' })
    setIsActivityFormOpen(false)
  }

  function getMapsUrl(activity) {
    const destination = trip.destinations.find((item) => item.id === activity.destinationId)
    const query = activity.location || [destination?.city, destination?.country].filter(Boolean).join(', ')
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query || activity.title)}`
  }

  function getTransferMapsUrl() {
    if (!firstDestination || !secondDestination) return '#'
    const origin = encodeURIComponent([firstDestination.city, firstDestination.country].filter(Boolean).join(', '))
    const destination = encodeURIComponent([secondDestination.city, secondDestination.country].filter(Boolean).join(', '))
    return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`
  }

  async function createCloudCode() {
    if (!cloudSyncConfigured) {
      setCloudStatus('error')
      setCloudMessage('Primero configurá Supabase siguiendo los pasos del README.')
      return
    }

    setCloudStatus('syncing')
    setCloudMessage('Creando un código privado para este viaje…')
    try {
      const newCode = await createSharedTrip(trip)
      setCloudCodeDraft(newCode)
      hydratedAccessCodeRef.current = newCode
      setAccessCode(newCode)
      setCloudReady(true)
      setCloudStatus('saved')
      setCloudMessage('Código creado. Guardalo para abrir este viaje en otro dispositivo.')
    } catch (error) {
      setCloudStatus('error')
      setCloudMessage(error.message || 'No pudimos crear el código.')
    }
  }

  async function loadCloudCode(event) {
    event.preventDefault()
    const requestedCode = cloudCodeDraft.trim().toUpperCase()
    if (!requestedCode) return

    const previousCloudReady = cloudReady
    setCloudReady(false)
    setCloudStatus('loading')
    setCloudMessage('Buscando el viaje…')
    try {
      const savedTrip = await loadSharedTrip(requestedCode)
      setTrip(normalizeTripData(savedTrip))
      hydratedAccessCodeRef.current = requestedCode
      setAccessCode(requestedCode)
      setCloudReady(true)
      setCloudStatus('saved')
      setCloudMessage('Viaje cargado. Los cambios se guardarán en la nube automáticamente.')
    } catch (error) {
      setCloudReady(previousCloudReady)
      setCloudStatus('error')
      setCloudMessage(error.message || 'No pudimos cargar ese código.')
    }
  }

  async function copyCloudCode() {
    if (!accessCode) return
    try {
      await window.navigator.clipboard.writeText(accessCode)
      setCloudMessage('Código copiado al portapapeles.')
    } catch {
      setCloudMessage('No se pudo copiar. Seleccioná el código para copiarlo manualmente.')
    }
  }

  function disconnectCloudCode() {
    setAccessCode('')
    hydratedAccessCodeRef.current = ''
    setCloudReady(true)
    setCloudStatus('local')
    setCloudMessage('Este dispositivo dejó de sincronizar. El viaje local no se borró.')
  }

  function openNewTripForm() {
    setNewTripDraft({ name: '', startDate: '', endDate: '' })
    setIsNewTripFormOpen(true)
  }

  function createNewTrip(event) {
    event.preventDefault()
    const name = newTripDraft.name.trim()
    if (!name || !isValidDateInput(newTripDraft.startDate) || !isValidDateInput(newTripDraft.endDate) || newTripDraft.endDate < newTripDraft.startDate) return

    setTrip(makeEmptyTrip(name, newTripDraft.startDate, newTripDraft.endDate))
    setAccessCode('')
    hydratedAccessCodeRef.current = ''
    setCloudReady(true)
    setCloudStatus('local')
    setCloudMessage('Viaje nuevo creado. El viaje anterior, si estaba en la nube, conserva su código.')
    setFeaturedDestinationIndex(0)
    setIsCarouselPaused(false)
    setIsCloudPanelOpen(false)
    setIsNewTripFormOpen(false)
    setActiveTab('destinos')
  }

  function openRateEditor() {
    setRateDraft({
      USD: rates?.USD ? String(rates.USD) : '',
      ARS: rates?.ARS ? String(rates.ARS) : '',
    })
    setIsRateFormOpen(true)
  }

  function saveRates(event) {
    event.preventDefault()
    const usdRate = Number(rateDraft.USD)
    const arsRate = Number(rateDraft.ARS)
    if (usdRate <= 0 || arsRate <= 0) return

    setExchange({
      rates: { EUR: 1, USD: usdRate, ARS: arsRate },
      manual: true,
      status: 'ready',
      updated: 'Cotización personalizada',
    })
    setIsRateFormOpen(false)
  }

  function restoreOnlineRates() {
    setExchange((current) => ({ ...current, manual: false, status: 'loading' }))
    setIsRateFormOpen(false)
  }

  function dateOffsetForDestination(index) {
    return trip.destinations.slice(0, index).reduce((total, destination) => total + destination.days, 0)
  }

  function displayTotalIn(currency, amountInEUR) {
    if (amountInEUR === null || !rates?.[currency]) return 'Configurar cambio'
    return formatMoney(amountInEUR * rates[currency], currency)
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#resumen" aria-label="Appiar, ir al resumen" onClick={() => setActiveTab('resumen')}>
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 48 48" focusable="false">
              <path className="brand-mark-a" d="M10 37 22 11l13 26M16 28h14" />
              <path className="brand-mark-route" d="M23 11c8-2 14 2 15 10" />
              <circle className="brand-mark-stop" cx="38" cy="22" r="3" />
            </svg>
          </span>
          <span className="brand-wordmark"><strong>Appiar</strong><small>PLANIFICÁ TU VIAJE</small></span>
        </a>
        <p className="side-label">TU VIAJE</p>
        <nav className="side-nav" aria-label="Secciones del viaje">
          <button className={`nav-link ${activeTab === 'resumen' ? 'active' : ''}`} type="button" aria-current={activeTab === 'resumen' ? 'page' : undefined} onClick={() => setActiveTab('resumen')}><LayoutDashboard className="nav-icon" size={16} strokeWidth={1.8} aria-hidden="true" /> Resumen <span className="nav-index">01</span></button>
          <button className={`nav-link ${activeTab === 'destinos' ? 'active' : ''}`} type="button" aria-current={activeTab === 'destinos' ? 'page' : undefined} onClick={() => setActiveTab('destinos')}><MapPin className="nav-icon" size={16} strokeWidth={1.8} aria-hidden="true" /> Destinos <span className="nav-index">02</span></button>
          <button className={`nav-link ${activeTab === 'gastos' ? 'active' : ''}`} type="button" aria-current={activeTab === 'gastos' ? 'page' : undefined} onClick={() => setActiveTab('gastos')}><WalletCards className="nav-icon" size={16} strokeWidth={1.8} aria-hidden="true" /> Gastos <span className="nav-index">03</span></button>
          <button className={`nav-link ${activeTab === 'actividades' ? 'active' : ''}`} type="button" aria-current={activeTab === 'actividades' ? 'page' : undefined} onClick={() => setActiveTab('actividades')}><CalendarDays className="nav-icon" size={16} strokeWidth={1.8} aria-hidden="true" /> Actividades <span className="nav-index">04</span></button>
        </nav>
        <button className="sidebar-new-trip" type="button" onClick={openNewTripForm}><span aria-hidden="true">+</span> Nuevo viaje</button>
        <div className="sidebar-trip">
          <div className="sidebar-trip-image">
            {firstDestination && getDestinationImage(firstDestination)
              ? <img src={getDestinationImage(firstDestination)} alt={firstDestination.city} />
              : <span>Tu próxima parada</span>}
          </div>
          <p className="side-label">VIAJE ACTIVO</p>
          <strong>{trip.name}</strong>
          <span>{trip.destinations.length} destinos · {totalDays} días</span>
        </div>
        <div className="sidebar-bottom"><span className={`cloud-status-dot ${cloudStatus}`} aria-hidden="true" />{cloudStatus === 'saved' ? 'Sincronizado' : cloudStatus === 'syncing' || cloudStatus === 'loading' ? 'Guardando cambios' : 'Solo este dispositivo'}</div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <p>Mis viajes <span>/</span> {activeTab === 'resumen' ? trip.name : activeTab === 'destinos' ? 'Destinos' : activeTab === 'gastos' ? 'Gastos' : 'Actividades'}</p>
          <div className="topbar-tools">
            <span className="topbar-section" aria-label={`Sección actual: ${activeTab}`}>{activeTab}</span>
          <button className="cloud-toggle" type="button" aria-expanded={isCloudPanelOpen} onClick={() => setIsCloudPanelOpen((isOpen) => !isOpen)}>
            <span className={`cloud-status-dot ${cloudStatus}`} aria-hidden="true" />
            Guardar / abrir
          </button>
        </div>
        </header>

        <div className="dashboard">
          {isNewTripFormOpen && (
            <form className="new-trip-panel" onSubmit={createNewTrip}>
              <div className="new-trip-heading"><div><p className="eyebrow">EMPEZAR DE CERO</p><h2>Crear un viaje</h2></div><button className="cloud-close" type="button" aria-label="Cerrar formulario" onClick={() => setIsNewTripFormOpen(false)}>×</button></div>
              <div className="new-trip-fields">
                <label>Nombre del viaje<input value={newTripDraft.name} onChange={(event) => setNewTripDraft((current) => ({ ...current, name: event.target.value }))} placeholder="Ej. Verano en Europa" required /></label>
                <DatePickerField label="Desde" value={newTripDraft.startDate} onChange={(event) => setNewTripDraft((current) => ({ ...current, startDate: event.target.value, endDate: current.endDate && current.endDate < event.target.value ? event.target.value : current.endDate }))} required />
                <DatePickerField label="Hasta" min={newTripDraft.startDate || undefined} value={newTripDraft.endDate} onChange={(event) => setNewTripDraft((current) => ({ ...current, endDate: event.target.value }))} required />
              </div>
              <p className="new-trip-warning">Esto reemplaza el viaje abierto en este dispositivo. Si ya estaba sincronizado, su copia en la nube conserva el código anterior.</p>
              <div className="form-actions"><button className="cancel-button" type="button" onClick={() => setIsNewTripFormOpen(false)}>Cancelar</button><button className="save-button" type="submit">Crear viaje vacío</button></div>
            </form>
          )}
          {isCloudPanelOpen && (
            <section className="cloud-panel" aria-labelledby="cloud-panel-title">
              <div className="cloud-panel-heading">
                <div><p className="eyebrow">APPIAR EN TUS DISPOSITIVOS</p><h2 id="cloud-panel-title">Guardá y abrí tu viaje</h2></div>
                <button className="cloud-close" type="button" aria-label="Cerrar panel de sincronización" onClick={() => setIsCloudPanelOpen(false)}>×</button>
              </div>
              {!cloudSyncConfigured ? (
                <div className="cloud-setup-note">
                  <p>Para sincronizar entre dispositivos falta conectar Supabase. Seguí los pasos de configuración del README y reiniciá la app.</p>
                  <code>VITE_SUPABASE_URL · VITE_SUPABASE_ANON_KEY</code>
                </div>
              ) : (
                <>
                  <p className="cloud-private-note">El código funciona como una llave privada: cualquiera que lo tenga puede abrir y modificar este viaje.</p>
                  {accessCode ? (
                    <div className="cloud-code-card">
                      <div><span>CÓDIGO PRIVADO DEL VIAJE</span><code>{accessCode}</code></div>
                      <button className="cloud-secondary-button" type="button" onClick={copyCloudCode}>Copiar código</button>
                      <button className="cloud-secondary-button" type="button" onClick={disconnectCloudCode}>Desvincular dispositivo</button>
                    </div>
                  ) : (
                    <button className="cloud-create-button" type="button" onClick={createCloudCode}>Guardar este viaje y crear código</button>
                  )}
                  <form className="cloud-load-form" onSubmit={loadCloudCode}>
                    <label>Cargar un viaje existente
                      <input value={cloudCodeDraft} onChange={(event) => setCloudCodeDraft(event.target.value)} placeholder="XXXX-XXXX-XXXX-XXXX" autoComplete="off" spellCheck="false" required />
                    </label>
                    <button className="cloud-secondary-button" type="submit">Cargar viaje</button>
                  </form>
                </>
              )}
              <p className={`cloud-feedback ${cloudStatus}`} role="status" aria-live="polite">{cloudMessage || (cloudStatus === 'local' ? 'Este viaje solo está guardado en este dispositivo.' : '')}</p>
            </section>
          )}

          {activeTab === 'resumen' || activeTab === 'destinos' ? (
            <>
          {activeTab === 'destinos' && (
          <section className="trip-dates-panel" aria-labelledby="trip-dates-title">
            <div className="trip-dates-heading">
              <p className="eyebrow">PRIMERO · FECHAS DEL VIAJE</p>
              <h2 id="trip-dates-title">¿Cuándo viajás?</h2>
            </div>
            <DatePickerField label="Desde" value={trip.startDate} max={endDate || undefined} onChange={(event) => updateTripDate('startDate', event.target.value)} />
            <span className="date-range-arrow" aria-hidden="true">→</span>
            <DatePickerField label="Hasta" value={endDate} min={trip.startDate || undefined} onChange={(event) => updateTripDate('endDate', event.target.value)} />
            <div className="trip-duration"><strong>{totalDays}</strong><span>días</span></div>
            <p className="date-range-caption">{formatLongDate(trip.startDate)} — {formatLongDate(endDate)}</p>
          </section>
          )}

          {activeTab === 'resumen' && (
            <>
          <section className="welcome" id="resumen">
            <div className="welcome-copy">
              <p className="eyebrow"><span /> TU PRÓXIMO VIAJE</p>
              <h1>{trip.name}</h1>
              <p className="welcome-summary">{formatLongDate(trip.startDate)} — {formatLongDate(endDate)}</p>
              <div className="trip-summary-meta"><span><strong>{trip.destinations.length}</strong> destinos</span><i /><span><strong>{totalDays}</strong> días</span></div>
              <button className="text-link" type="button" onClick={() => setActiveTab('destinos')}>Ver itinerario <span aria-hidden="true">↘</span></button>
            </div>
            <figure className="cover-photo" key={featuredDestination?.id ?? 'empty-destination'}>
              {featuredDestinationImage
                ? <img src={featuredDestinationImage} alt={`Vista de ${featuredDestination.city}, ${featuredDestination.country}`} />
                : <div className="cover-placeholder"><span>{featuredDestination?.city.slice(0, 1).toUpperCase() ?? '+'}</span><strong>{featuredDestination ? 'Imagen pendiente' : 'Sumá destinos para empezar'}</strong></div>}
              <figcaption><span>{featuredDestination?.country ?? 'EUROTRIP'}</span><strong>{featuredDestination?.city ?? 'Tu próximo destino'}</strong></figcaption>
              {featuredPhoto?.credit && <a className="photo-credit cover-photo-credit" href={featuredPhoto.source} target="_blank" rel="noreferrer" title={`${featuredPhoto.credit} · ${featuredPhoto.license}`}>Foto: {featuredPhoto.credit} · {featuredPhoto.license} ↗</a>}
              {trip.destinations.length > 1 && (
                <div className="cover-carousel-controls" aria-label="Fotos de destinos">
                  <div className="carousel-dots">
                    {trip.destinations.map((destination, index) => (
                      <button className={index === featuredDestinationIndex % trip.destinations.length ? 'active' : ''} type="button" key={destination.id} aria-label={`Mostrar foto de ${destination.city}`} aria-pressed={index === featuredDestinationIndex % trip.destinations.length} onClick={() => setFeaturedDestinationIndex(index)} />
                    ))}
                  </div>
                  <span className="carousel-count">{(featuredDestinationIndex % trip.destinations.length) + 1} / {trip.destinations.length}</span>
                  <button className="carousel-control" type="button" aria-label={isCarouselPaused ? 'Reanudar fotos' : 'Pausar fotos'} title={isCarouselPaused ? 'Reanudar fotos' : 'Pausar fotos'} onClick={() => setIsCarouselPaused((paused) => !paused)}>{isCarouselPaused ? '▶' : 'Ⅱ'}</button>
                  <button className="carousel-control" type="button" aria-label="Foto anterior" onClick={() => setFeaturedDestinationIndex((index) => (index - 1 + trip.destinations.length) % trip.destinations.length)}>‹</button>
                  <button className="carousel-control" type="button" aria-label="Foto siguiente" onClick={() => setFeaturedDestinationIndex((index) => (index + 1) % trip.destinations.length)}>›</button>
                </div>
              )}
            </figure>
          </section>

          <section className="overview-grid" aria-label="Resumen del viaje">
            <article className="budget-panel" aria-labelledby="budget-title">
              <div className="section-heading">
                <div><p className="eyebrow">CONTROL DEL VIAJE</p><h2 id="budget-title">Presupuesto</h2></div>
                <button className="rate-toggle" type="button" onClick={openRateEditor}>Cotización {exchange.manual ? 'manual' : 'de referencia'}</button>
              </div>
              <div className="budget-controls">
                <label>Presupuesto total
                  <input type="number" min="0" step="0.01" value={trip.budget.amount} onChange={(event) => updateBudget('amount', Number(event.target.value))} />
                </label>
                <label>Moneda
                  <select value={trip.budget.currency} onChange={(event) => updateBudget('currency', event.target.value)}>
                    {currencies.map((currency) => <option key={currency} value={currency}>{currency}</option>)}
                  </select>
                </label>
              </div>
              <div className="budget-numbers">
                <strong>{remainingInEUR === null ? '—' : formatMoney(remainingInEUR * (rates?.[trip.budget.currency] ?? 1), trip.budget.currency)}</strong>
                <span>restantes de {formatMoney(trip.budget.amount, trip.budget.currency)}</span>
              </div>
              <div className="budget-track" role="progressbar" aria-label="Presupuesto utilizado" aria-valuenow={Math.round(spentPercent)} aria-valuemin="0" aria-valuemax="100">
                <span style={{ width: `${spentPercent}%` }} />
              </div>
              <div className="budget-foot"><span>Gastado <strong>{Math.round(spentPercent)}%</strong></span><span>{exchange.status === 'loading' ? 'Actualizando cotización…' : 'Montos equivalentes'}</span></div>
              <div className="money-total-list">
                {currencies.map((currency) => (
                  <div className="money-total" key={currency}>
                    <span>Gastado · {currency}</span>
                    <strong>{canShowAllCurrencies ? displayTotalIn(currency, spentInEUR) : '—'}</strong>
                  </div>
                ))}
              </div>
              <div className="budget-equivalents">
                <span>Presupuesto equivalente</span>
                <div>{currencies.map((currency) => <strong key={currency}>{canShowAllCurrencies ? displayTotalIn(currency, budgetInEUR) : `${currency} —`}</strong>)}</div>
              </div>
              {!canShowAllCurrencies && <p className="rate-message">No pudimos obtener el cambio. Ajustalo para ver los totales en las tres monedas.</p>}

              {isRateFormOpen && (
                <form className="rate-form" onSubmit={saveRates}>
                  <p>La cotización ARS se puede ajustar al cambio que uses (MEP, tarjeta u otro).</p>
                  <label>1 EUR equivale a
                    <span><input type="number" min="0.0001" step="0.0001" value={rateDraft.USD} onChange={(event) => setRateDraft((current) => ({ ...current, USD: event.target.value }))} required /> USD</span>
                  </label>
                  <label>1 EUR equivale a
                    <span><input type="number" min="0.0001" step="0.01" value={rateDraft.ARS} onChange={(event) => setRateDraft((current) => ({ ...current, ARS: event.target.value }))} required /> ARS</span>
                  </label>
                  <div className="form-actions">
                    <button className="cancel-button" type="button" onClick={() => setIsRateFormOpen(false)}>Cancelar</button>
                    {exchange.manual && <button className="cancel-button" type="button" onClick={restoreOnlineRates}>Usar referencia online</button>}
                    <button className="save-button" type="submit">Guardar cambio</button>
                  </div>
                </form>
              )}
            </article>

            <article className="transfer-panel" aria-labelledby="transfer-title">
              <div className="transfer-topline"><p className="eyebrow">PRÓXIMO TRAMO</p><span>{firstDestination && secondDestination ? 'RUTA' : 'POR ARMAR'}</span></div>
              {firstDestination && secondDestination ? (
                <>
                  <h2 id="transfer-title">{firstDestination.city}<span aria-hidden="true"> → </span>{secondDestination.city}</h2>
                  <div className="transfer-endpoints">
                    <div><span>ORIGEN</span><strong>{firstDestination.city}, {firstDestination.country}</strong></div>
                    <span className="transfer-direction" aria-hidden="true">→</span>
                    <div><span>DESTINO</span><strong>{secondDestination.city}, {secondDestination.country}</strong></div>
                  </div>
                  <div className="transfer-controls">
                    <label>MEDIO DE TRANSPORTE
                      <select value={secondDestination.transport} onChange={(event) => updateDestination(secondDestination.id, 'transport', event.target.value)}>
                        {transportOptions.filter((option) => option !== 'Inicio').map((option) => <option key={option}>{option}</option>)}
                      </select>
                    </label>
                    <div className="transfer-date"><span>FECHA Y HORA DE LLEGADA</span><strong>{formatLongDate(shiftDate(trip.startDate, dateOffsetForDestination(1)))}{secondDestination.arrivalTime ? ` · ${secondDestination.arrivalTime}` : ' · Hora a definir'}</strong></div>
                    <label className="transfer-arrival-time">Hora de llegada
                      <input type="time" value={secondDestination.arrivalTime} onChange={(event) => updateDestination(secondDestination.id, 'arrivalTime', event.target.value)} />
                    </label>
                    <label className="transfer-booking-note">Reserva o referencia
                      <input value={secondDestination.transportNote} onChange={(event) => updateDestination(secondDestination.id, 'transportNote', event.target.value)} placeholder="Código o nota (opcional)" />
                    </label>
                    <a className="transfer-map-link" href={getTransferMapsUrl()} target="_blank" rel="noreferrer">Abrir ruta en Maps <span aria-hidden="true">↗</span></a>
                  </div>
                </>
              ) : (
                <>
                  <h2 id="transfer-title">Planificá el próximo tramo</h2>
                  <p className="empty-transfer">Agregá al menos dos destinos para ver el recorrido, elegir el transporte y abrir la ruta en Maps.</p>
                </>
              )}
            </article>
          </section>
            </>
          )}

          {activeTab === 'destinos' && (
          <section className="route-section" id="ruta" aria-labelledby="route-title">
            <div className="section-heading route-heading">
              <div><p className="eyebrow">SEGUNDO · ARMÁ TU RUTA</p><h2 id="route-title">Tus destinos</h2></div>
              <div className="route-actions"><span className="route-count">{String(trip.destinations.length).padStart(2, '0')} <span>PARADAS</span></span>
                <button className="add-expense" type="button" onClick={() => setIsDestinationFormOpen((isOpen) => !isOpen)}><span aria-hidden="true">+</span> Agregar destino</button>
              </div>
            </div>

            {trip.destinations.length > 0 && dayDifference !== 0 && (
              <p className="duration-note" role="status">
                {dayDifference > 0
                  ? `Hay ${dayDifference} ${dayDifference === 1 ? 'día' : 'días'} del viaje sin asignar a un destino.`
                  : `Las estadías superan el rango del viaje por ${Math.abs(dayDifference)} ${Math.abs(dayDifference) === 1 ? 'día' : 'días'}.`}
              </p>
            )}

            {isDestinationFormOpen && (
              <form className="destination-form" onSubmit={addDestination}>
                <label>Ciudad<input value={destinationDraft.city} onChange={(event) => setDestinationDraft((current) => ({ ...current, city: event.target.value }))} placeholder="Ej. Praga" required /></label>
                <label>País<input value={destinationDraft.country} onChange={(event) => setDestinationDraft((current) => ({ ...current, country: event.target.value }))} placeholder="República Checa" required /></label>
                <label>Días<input type="number" min="1" step="1" value={destinationDraft.days} onChange={(event) => setDestinationDraft((current) => ({ ...current, days: event.target.value }))} required /></label>
                <label>Cómo llegás<select value={destinationDraft.transport} onChange={(event) => setDestinationDraft((current) => ({ ...current, transport: event.target.value }))}>{transportOptions.filter((option) => option !== 'Inicio').map((option) => <option key={option}>{option}</option>)}</select></label>
                <label>Hora de llegada<input type="time" value={destinationDraft.arrivalTime} onChange={(event) => setDestinationDraft((current) => ({ ...current, arrivalTime: event.target.value }))} /></label>
                <label className="photo-url-field">Reserva o referencia <span>(opcional)</span><input value={destinationDraft.transportNote} onChange={(event) => setDestinationDraft((current) => ({ ...current, transportNote: event.target.value }))} placeholder="Código de reserva o nota" /></label>
                <label className="photo-url-field">URL de imagen <span>(opcional)</span><input type="url" value={destinationDraft.imageUrl} onChange={(event) => setDestinationDraft((current) => ({ ...current, imageUrl: event.target.value }))} placeholder="https://…" /></label>
                <div className="form-actions">
                  <button className="cancel-button" type="button" onClick={() => setIsDestinationFormOpen(false)}>Cancelar</button>
                  <button className="save-button" type="submit">Guardar destino</button>
                </div>
              </form>
            )}

            {trip.destinations.length ? (
              <>
                <div className="destination-table-head" aria-hidden="true"><span /><span>DESTINO</span><span>DÍAS / LLEGADA</span><span>FECHAS</span></div>
                <ol className="route-list">
                  {trip.destinations.map((destination, index) => {
                  const image = getDestinationPhoto(destination)
                  return (
                    <li className="destination-card" key={destination.id}>
                      <div className="destination-photo">
                        <span className="destination-initial">{destination.city.slice(0, 1).toUpperCase()}</span>
                        {image && <img src={image.src} alt={`Vista de ${destination.city}`} onError={(event) => { event.currentTarget.hidden = true }} />}
                        {image?.credit && <a className="photo-credit destination-photo-credit" href={image.source} target="_blank" rel="noreferrer" title={`${image.credit} · ${image.license}`}>CC ↗</a>}
                        <span className="destination-number">{String(index + 1).padStart(2, '0')}</span>
                      </div>
                      <div className="destination-card-body">
                        <div className="destination-title"><div><strong>{destination.city}</strong><span>{destination.country}</span></div>
                          <button type="button" className="remove-destination" onClick={() => removeDestination(destination.id)} aria-label={`Quitar ${destination.city}`} title="Quitar destino">×</button>
                        </div>
                        <div className="destination-controls">
                          <label>Días<input type="number" min="1" step="1" value={destination.days} aria-label={`Días en ${destination.city}`} onChange={(event) => updateDestination(destination.id, 'days', event.target.value)} /></label>
                          <label>Llegada<select value={destination.transport} onChange={(event) => updateDestination(destination.id, 'transport', event.target.value)}>{(index === 0 ? ['Inicio', ...transportOptions.filter((option) => option !== 'Inicio')] : transportOptions.filter((option) => option !== 'Inicio')).map((option) => <option key={option}>{option}</option>)}</select></label>
                          <label>Hora<input type="time" aria-label={`Hora de llegada a ${destination.city}`} value={destination.arrivalTime} onChange={(event) => updateDestination(destination.id, 'arrivalTime', event.target.value)} /></label>
                        </div>
                        <span className="destination-dates">{formatDateRange(trip.startDate, dateOffsetForDestination(index), destination.days)}</span>
                      </div>
                    </li>
                  )
                  })}
                </ol>
              </>
            ) : <p className="empty-destinations">Todavía no agregaste destinos. Empezá por la ciudad que más ganas tenés de visitar.</p>}
          </section>
          )}

            </>
          ) : activeTab === 'gastos' ? (
            <section className="tab-page expenses-page" id="gastos" aria-labelledby="expenses-title">
              <header className="page-heading">
                <div><p className="eyebrow">CONTROL DEL VIAJE <i>·</i> {trip.expenses.length} REGISTROS</p><h1 id="expenses-title">Gastos</h1><p>Un registro claro de lo que vas gastando, en la moneda original y sus equivalencias.</p></div>
                <button className="add-expense" type="button" onClick={() => setIsExpenseFormOpen((isOpen) => !isOpen)}><span aria-hidden="true">+</span> Anotar gasto</button>
              </header>
              <div className="expense-summary">
                {currencies.map((currency) => <div key={currency}><span>Total gastado · {currency}</span><strong>{canShowAllCurrencies ? displayTotalIn(currency, spentInEUR) : '—'}</strong></div>)}
              </div>
              {isExpenseFormOpen && (
                <form className="expense-form" onSubmit={addExpense}>
                  <label>¿En qué gastaste?<input autoFocus value={expenseTitle} onChange={(event) => setExpenseTitle(event.target.value)} placeholder="Ej. Almuerzo en Roma" required /></label>
                  <label>Importe<input type="number" min="0.01" step="0.01" value={expenseAmount} onChange={(event) => setExpenseAmount(event.target.value)} placeholder="0" required /></label>
                  <label>Moneda<select value={expenseCurrency} onChange={(event) => setExpenseCurrency(event.target.value)}>{currencies.map((currency) => <option key={currency} value={currency}>{currencyNames[currency]} · {currency}</option>)}</select></label>
                  <label>Categoría<select value={expenseCategory} onChange={(event) => setExpenseCategory(event.target.value)}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
                  <div className="form-actions"><button className="cancel-button" type="button" onClick={() => setIsExpenseFormOpen(false)}>Cancelar</button><button className="save-button" type="submit">Guardar gasto</button></div>
                </form>
              )}
              <section className="ledger-section" aria-labelledby="ledger-title">
                <div className="ledger-heading"><h2 id="ledger-title">Movimientos</h2><span>IMPORTE EN MONEDA ORIGINAL</span></div>
                <div className="expense-table-head" aria-hidden="true"><span /><span>CONCEPTO / CATEGORÍA</span><span>IMPORTE</span></div>
                <ul className="expense-list">
                  {trip.expenses.map((expense) => (
                    <li className="expense-row" key={expense.id}>
                      <span className={`expense-dot ${categoryColors[expense.category]}`} />
                      <div className="expense-description"><strong>{expense.title}</strong><span>{expense.place} · {expense.category}</span></div>
                      <strong className="expense-amount">{formatMoney(expense.amount, expense.currency)}</strong>
                    </li>
                  ))}
                </ul>
                {!trip.expenses.length && <p className="empty-panel">Todavía no anotaste gastos. Usá “Anotar gasto” para empezar el registro.</p>}
              </section>
            </section>
          ) : (
            <section className="tab-page activities-page" id="actividades" aria-labelledby="activities-title">
              <header className="page-heading">
                <div><p className="eyebrow">ITINERARIO PERSONAL <i>·</i> {trip.activities.length} PLANIFICADAS</p><h1 id="activities-title">Actividades</h1><p>Guardá visitas, comidas, alojamientos y lugares para volver a encontrar.</p></div>
                <button className="add-expense" type="button" onClick={openActivityForm}><span aria-hidden="true">+</span> Agregar actividad</button>
              </header>
              {isActivityFormOpen && (
                <form className="activity-form" onSubmit={addActivity}>
                  <label>Actividad<input autoFocus value={activityDraft.title} onChange={(event) => setActivityDraft((current) => ({ ...current, title: event.target.value }))} placeholder="Ej. Visitar el Coliseo" required /></label>
                  <DatePickerField label="Día" min={trip.startDate || undefined} max={endDate || undefined} value={activityDraft.date} onChange={(event) => setActivityDraft((current) => ({ ...current, date: event.target.value }))} required />
                  <label>Horario<input type="time" value={activityDraft.time} onChange={(event) => setActivityDraft((current) => ({ ...current, time: event.target.value }))} required /></label>
                  <label>Destino<select value={activityDraft.destinationId} onChange={(event) => setActivityDraft((current) => ({ ...current, destinationId: event.target.value }))}><option value="">Todo el viaje</option>{trip.destinations.map((destination) => <option value={destination.id} key={destination.id}>{destination.city}</option>)}</select></label>
                  <label>Tipo<select value={activityDraft.type} onChange={(event) => setActivityDraft((current) => ({ ...current, type: event.target.value }))}>{activityTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
                  <label className="activity-location">Lugar o dirección<input value={activityDraft.location} onChange={(event) => setActivityDraft((current) => ({ ...current, location: event.target.value }))} placeholder="Ej. Piazza del Colosseo, Roma" /></label>
                  <label className="activity-notes">Notas<input value={activityDraft.notes} onChange={(event) => setActivityDraft((current) => ({ ...current, notes: event.target.value }))} placeholder="Reserva, entrada, recordatorio…" /></label>
                  <div className="form-actions"><button className="cancel-button" type="button" onClick={() => setIsActivityFormOpen(false)}>Cancelar</button><button className="save-button" type="submit">Guardar actividad</button></div>
                </form>
              )}
              <div className="ledger-heading activities-list-heading"><h2>Agenda</h2><span>{formatLongDate(trip.startDate)} — {formatLongDate(endDate)}</span></div>
              {trip.activities.length > 0 && <div className="activity-table-head" aria-hidden="true"><span>DÍA / HORA</span><span>ACTIVIDAD / LUGAR</span></div>}
              {trip.activities.length ? (
                <ol className="activity-list">
                  {[...trip.activities].sort((first, second) => first.date.localeCompare(second.date) || first.time.localeCompare(second.time)).map((activity) => {
                    const destination = trip.destinations.find((item) => item.id === activity.destinationId)
                    return (
                      <li className="activity-row" key={activity.id}>
                        <time className="activity-time" dateTime={`${activity.date}T${activity.time}`}><strong>{activity.time}</strong><span>{formatLongDate(activity.date)}</span></time>
                        <span className="activity-marker" aria-hidden="true" />
                        <article className="activity-detail">
                          <div className="activity-title"><div><span className="activity-type">{activity.type}</span><h3>{activity.title}</h3></div><a className="maps-link" href={getMapsUrl(activity)} target="_blank" rel="noreferrer">Abrir en Maps <span aria-hidden="true">↗</span></a></div>
                          <p>{[activity.location, destination?.city, destination?.country].filter(Boolean).join(' · ') || 'Lugar a definir'}</p>
                          {activity.notes && <p className="activity-notes-text">{activity.notes}</p>}
                        </article>
                      </li>
                    )
                  })}
                </ol>
              ) : <p className="empty-panel">Tu agenda está vacía. Agregá una actividad con día, horario y lugar para armar tu plan.</p>}
            </section>
          )}
          <footer className="dashboard-footer"><span>APPIAR <i>·</i> TU VIAJE, A TU MANERA</span><span>{totalDays} DÍAS <i>·</i> {trip.destinations.length} DESTINOS</span></footer>
        </div>
      </main>
    </div>
  )
}

export default App
