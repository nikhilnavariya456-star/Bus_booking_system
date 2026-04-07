import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { searchSchedules, bookTicket, getUserBookings as getBookings, cancelBooking } from '../api/userApi'
import { getUsername, logoutUser } from '../api/authApi'
import { fetchCities } from '../api/cityApi'
import SeatMap from '../components/SeatMap'
import Modal from '../components/Modal'
import { useToast } from '../components/Toast'
import ToastContainer from '../components/Toast'

/* ─── tiny inline SVG icons ─── */
const Icon = {
  Arrow:  () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4"><path d="M5 12h14M13 6l6 6-6 6"/></svg>,
  Clock:  () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Rupee:  () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M6 3h12M6 8h12M6 13l8.5 8L19 13"/><path d="M6 8a5 5 0 0 0 0 10"/></svg>,
  Seat:   () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M4 17v-5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5"/><rect x="6" y="17" width="12" height="4" rx="1"/><line x1="12" y1="9" x2="12" y2="3"/></svg>,
  Search: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>,
  Logout: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  Bus:    () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><rect x="2" y="7" width="20" height="13" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/><circle cx="7" cy="20" r="1"/><circle cx="17" cy="20" r="1"/></svg>,
  User:   () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Check:  () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3.5 h-3.5"><polyline points="20 6 9 17 4 12"/></svg>,
  Cancel: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>,
  Pin:    () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>,
}

/* ─── Helper for duration ─── */
const formatTimeDuration = (h) => {
  if (!h) return '0h'
  const hrs = Math.floor(h)
  const mins = Math.round((h - hrs) * 60)
  return `${hrs > 0 ? hrs + 'h ' : ''}${mins > 0 ? mins + 'm' : ''}`.trim() || '0h'
}

/* ─── Result card ─── */
const ResultCard = ({ item, onBook, bookingLoading }) => {
  const dep     = new Date(item.departure_time)
  const depDate = dep.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  const depTime = dep.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
  const soldOut = item.seats_available < 1

  return (
    <div className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
      soldOut ? 'border-white/5 opacity-60' : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8'
    }`}>
      <div className="p-5">
        {/* Route */}
        <div className="flex items-center gap-2 mb-1">
          <span className="text-lg font-bold text-white">{item.from_city}</span>
          <span className="text-blue-400"><Icon.Arrow /></span>
          <span className="text-lg font-bold text-white">{item.to_city}</span>
          {soldOut && <span className="ml-auto px-2 py-0.5 text-xs font-bold rounded-full bg-red-500/20 text-red-400 border border-red-500/30">SOLD OUT</span>}
        </div>
        
        {/* Availability Message */}
        {item.availability_message && (
          <p className={`text-xs font-semibold mb-3 ${item.availability_message.includes('not') ? 'text-red-400' : 'text-emerald-400'}`}>
            {item.is_recurring && "🕒 Recurring Rule: "} 
            {item.availability_message}
          </p>
        )}

        {/* Time */}
        <div className="flex items-center gap-3 mb-3 text-sm text-gray-300">
          <span className="text-gray-500"><Icon.Clock /></span>
          <span>Daily at</span>
          <span className="font-semibold text-white">{depTime}</span>
          <span className="text-gray-600">·</span>
          <span className="text-gray-400">{formatTimeDuration(item.duration)} journey</span>
        </div>
        {/* Chips */}
        <div className="flex flex-wrap gap-2">
          <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-sm font-bold border border-emerald-500/20">
            <Icon.Rupee />₹{item.price}
          </span>
          <span className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${
            item.seats_available > 5 ? 'bg-green-500/10 text-green-400 border-green-500/20'
              : item.seats_available > 0 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
              : 'bg-red-500/10 text-red-400 border-red-500/20'
          }`}>
            <Icon.Seat />{item.seats_available} seats
          </span>
          <span className="px-2.5 py-1 rounded-full bg-slate-700/60 text-slate-300 text-xs border border-slate-600/40">{item.bus_type}</span>
          <span className="px-2.5 py-1 rounded-full bg-slate-700/60 text-slate-300 text-xs border border-slate-600/40">{item.seat_type}</span>
        </div>
        <div className="flex items-center gap-1.5 mt-3 text-gray-500 text-xs"><Icon.Bus />{item.bus_name}</div>
      </div>
      {!soldOut && !item.availability_message?.includes('not') && (
        <div className="px-5 pb-5">
          <button
            onClick={() => onBook(item)}
            disabled={bookingLoading}
            className="w-full py-2.5 rounded-xl font-semibold text-sm text-white transition-all active:scale-95"
            style={{ background: 'linear-gradient(135deg,#3b82f6,#6366f1)', boxShadow: '0 4px 20px rgba(99,102,241,0.3)' }}
          >
            Book Now
          </button>
        </div>
      )}
    </div>
  )
}

/* ─── Booking history card ─── */
const BookingCard = ({ item, onCancel }) => {
  const [expanded, setExpanded] = useState(false)
  const isCancelled = item.status === 'Cancelled'

  return (
    <div className={`rounded-2xl border p-5 transition-all ${isCancelled ? 'border-white/5 opacity-60' : 'border-white/10 bg-white/5'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-bold text-white">{item.from_city}</span>
            <span className="text-blue-400"><Icon.Arrow /></span>
            <span className="font-bold text-white">{item.to_city}</span>
          </div>
          <div className="text-xs text-gray-500 mb-2">
            {new Date(item.booking_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="px-2 py-0.5 rounded-full bg-slate-700/60 text-slate-300 text-xs border border-slate-600/30">{item.bus_name}</span>
            {item.seat_numbers?.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 text-xs border border-indigo-500/20 font-mono">
                Seats: {item.seat_numbers.join(', ')}
              </span>
            )}
          </div>
          {/* Passenger info (expandable) */}
          {(item.passenger_name || (item.passengers && item.passengers.length > 0)) && (
            <button onClick={() => setExpanded(v => !v)} className="mt-2 text-xs text-blue-400/70 hover:text-blue-400 transition-colors">
              {expanded ? '▲ Hide' : '▼ Passenger details'}
            </button>
          )}
          {expanded && item.passengers && item.passengers.length > 0 ? (
            <div className="mt-2 space-y-3">
              {item.passengers.map((p, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-white/5 border border-white/5 text-[11px] text-gray-400">
                  <p className="font-bold text-gray-200 mb-0.5">Passenger {idx + 1} {p.seat && `- Seat ${p.seat}`}</p>
                  <p>Name: <span className="text-gray-300">{p.name}</span></p>
                  <p>Age: <span className="text-gray-300">{p.age}</span> &nbsp;·&nbsp; Gender: <span className="text-gray-300">{p.gender}</span></p>
                  <p>Mobile: <span className="text-gray-300">{p.mobile}</span></p>
                </div>
              ))}
            </div>
          ) : (expanded && item.passenger_name && (
            <div className="mt-2 text-xs text-gray-400 space-y-0.5">
              <p>Name: <span className="text-gray-200">{item.passenger_name}</span></p>
              <p>Age: <span className="text-gray-200">{item.passenger_age}</span> &nbsp;·&nbsp; Gender: <span className="text-gray-200">{item.passenger_gender}</span></p>
              <p>Mobile: <span className="text-gray-200">{item.passenger_mobile}</span></p>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0">
          <span className="text-lg font-bold text-emerald-400">₹{item.total_price}</span>
          <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
            isCancelled ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
          }`}>
            {isCancelled ? <><Icon.Cancel /> Cancelled</> : <><Icon.Check /> Confirmed</>}
          </span>
        </div>
      </div>
      {!isCancelled && (
        <div className="mt-4 pt-4 border-t border-white/5">
          <button
            onClick={() => onCancel(item.booking_id)}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold text-red-400 border border-red-500/20 hover:bg-red-500/10 transition-colors"
          >
            Cancel Ticket
          </button>
        </div>
      )}
    </div>
  )
}

/* ─── Step indicator ─── */
const StepDot = ({ n, active, done, label }) => (
  <div className="flex flex-col items-center gap-1">
    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
      done  ? 'bg-emerald-500 border-emerald-500 text-white'
            : active ? 'bg-blue-500 border-blue-500 text-white'
            : 'bg-transparent border-white/20 text-gray-500'
    }`}>
      {done ? '✓' : n}
    </div>
    <span className={`text-xs ${active || done ? 'text-white' : 'text-gray-600'}`}>{label}</span>
  </div>
)

/* ─── Main Dashboard ─── */
const UserDashboard = () => {
  const navigate = useNavigate()
  const [fromCity, setFromCity]         = useState('')
  const [toCity, setToCity]             = useState('')
  const [searchDate, setSearchDate]     = useState(new Date().toISOString().split('T')[0])
  const [results, setResults]           = useState([])
  const [searched, setSearched]         = useState(false)
  const [loading, setLoading]           = useState(false)
  const [initialLoading, setInitial]    = useState(true)
  const [error, setError]               = useState(null)
  const [history, setHistory]           = useState([])
  const [cities, setCities]             = useState([])

  // Booking modal state
  const [bookingSchedule, setBookingSchedule] = useState(null)
  const [modalOpen, setModalOpen]             = useState(false)
  const [step, setStep]                       = useState(1) // 1=details, 2=seats

  // Passenger details (Array for multiple seats)
  const [passengers, setPassengers] = useState([])
  const [passengerErrors, setPassengerErrors] = useState([])

  // Seat selection
  const [selectedSeats, setSelectedSeats]   = useState([])
  const [bookingLoading, setBookingLoading] = useState(false)

  // Payment State
  const [paymentState, setPaymentState] = useState({ card: '', cvv: '', expiry: '' })
  const [paymentErrors, setPaymentErrors] = useState({})

  const { toasts, addToast, removeToast } = useToast()
  const username = getUsername() || 'Traveller'

  useEffect(() => {
    Promise.all([getBookings(), fetchCities()]).then(([hRes, cRes]) => {
      if (hRes.success) setHistory(hRes.data || [])
      if (cRes.success) setCities(cRes.data || [])
      setInitial(false)
    })
  }, [])

  const loadHistory = async () => {
    const res = await getBookings()
    if (res.success) setHistory(res.data || [])
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    setError(null)
    if (!fromCity && !toCity) { setError('Please select at least one city'); return }
    if (!searchDate) { setError('Please select a travel date'); return }
    setLoading(true); setSearched(true)
    const res = await searchSchedules(fromCity, toCity, searchDate)
    if (res.success) setResults(res.data || [])
    else { setError(res.error || 'Search failed'); setResults([]) }
    setLoading(false)
  }

  const openBookingModal = (schedule) => {
    setBookingSchedule(schedule)
    setPassengers([])
    setPassengerErrors([])
    setSelectedSeats([])
    setPaymentState({ card: '', cvv: '', expiry: '' })
    setPaymentErrors({})
    setStep(1) // Step 1 is now Seat Selection
    setModalOpen(true)
  }

  const handleNextToPassengers = () => {
    if (selectedSeats.length === 0) { addToast('Please select at least one seat', 'error'); return }
    
    // Initialize passengers array with empty objects for each seat
    const newPs = selectedSeats.map(seat => ({ seat, name: '', age: '', gender: '', mobile: '' }))
    setPassengers(newPs)
    setPassengerErrors(selectedSeats.map(() => ({})))
    setStep(2)
  }

  const validatePassengers = () => {
    const allErrs = passengers.map(p => {
      const e = {}
      if (!p.name.trim())                         e.name   = 'Name is required'
      if (!p.age || isNaN(p.age) || +p.age < 1 || +p.age > 120) e.age = 'Valid age required (1-120)'
      if (!p.gender)                              e.gender = 'Please select gender'
      if (!/^[6-9]\d{9}$/.test(p.mobile.trim())) e.mobile = 'Valid 10-digit mobile number required'
      return e
    })
    return allErrs
  }

  const handleSeatSelect = (label) =>
    setSelectedSeats(prev => prev.includes(label) ? prev.filter(s => s !== label) : [...prev, label])

  const handleNextToPayment = () => {
    const errs = validatePassengers()
    const hasError = errs.some(e => Object.keys(e).length > 0)
    if (hasError) {
      setPassengerErrors(errs)
      addToast('Please fix errors in passenger details', 'error')
      return
    }
    setPassengerErrors(errs)
    setStep(3)
  }

  const validatePayment = () => {
    const e = {}
    if (!/^\d{16}$/.test(paymentState.card.replace(/\s+/g, ''))) e.card = 'Valid 16-digit card required'
    if (!/^\d{3,4}$/.test(paymentState.cvv)) e.cvv = 'Valid CVV required'
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(paymentState.expiry)) e.expiry = 'Format MM/YY required'
    return e
  }

  const handleConfirmBooking = async () => {
    const errs = validatePayment()
    if (Object.keys(errs).length) { setPaymentErrors(errs); return }
    setPaymentErrors({})
    
    setBookingLoading(true)
    const res = await bookTicket({
      schedule_id:      bookingSchedule.schedule_id,
      travel_date:      searchDate,
      seat_numbers:     selectedSeats,
      passengers:       passengers,
      payment_data:     paymentState
    })
    if (res.success) {
      addToast(`🎉 Booked! ${selectedSeats.length} seats confirmed`, 'success')
      setModalOpen(false)
      await loadHistory()
    } else {
      addToast(res.error || 'Booking failed', 'error')
    }
    setBookingLoading(false)
  }

  const handleCancel = async (id) => {
    const res = await cancelBooking(id)
    if (res.success) { addToast('Booking cancelled', 'success'); await loadHistory() }
    else addToast(res.error || 'Cancel failed', 'error')
  }

  const activeBookings    = history.filter(b => b.status !== 'Cancelled')
  const cancelledBookings = history.filter(b => b.status === 'Cancelled')

  /* ─── input helper ─── */
  const pField = (label, index, key, props = {}) => (
    <div className="space-y-1.5">
      <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest">{label}</label>
      <input
        {...props}
        value={passengers[index][key]}
        onChange={e => {
          const newPs = [...passengers]
          newPs[index][key] = e.target.value
          setPassengers(newPs)
          if (passengerErrors[index][key]) {
            const newErrs = [...passengerErrors]
            newErrs[index][key] = ''
            setPassengerErrors(newErrs)
          }
        }}
        className={`w-full px-4 py-2 rounded-xl text-sm text-white placeholder-gray-600 outline-none
          bg-white/5 border transition-all duration-200
          focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50
          ${passengerErrors[index][key] ? 'border-red-500/40 bg-red-500/5' : 'border-white/10 hover:border-white/20'}`}
      />
      {passengerErrors[index][key] && <p className="text-[10px] text-red-400">⚠ {passengerErrors[index][key]}</p>}
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-slate-900 to-gray-950">

      {/* ── Sticky Top Nav ── */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-gray-950/70 border-b border-white/8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
              style={{ background: 'linear-gradient(135deg,#3b82f6,#6366f1)' }}>🚌</div>
            <div>
              <span className="text-white font-semibold text-sm">{username}</span>
              <span className="text-gray-500 text-xs block leading-none">Passenger</span>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
              <span className="font-bold text-blue-400">{results.length}</span> routes
            </span>
            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
              <span className="font-bold text-emerald-400">{activeBookings.length}</span> bookings
            </span>
          </div>
          <button
            onClick={() => { logoutUser(); navigate('/auth') }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/10 text-gray-400 hover:text-red-400 hover:border-red-500/30 text-xs font-medium transition-all"
          >
            <Icon.Logout /> Logout
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">

        {/* ── Search Hero ── */}
        <section>
          <div className="rounded-2xl border border-blue-500/20 p-6 sm:p-8"
            style={{ background: 'linear-gradient(135deg,rgba(59,130,246,0.08),rgba(99,102,241,0.05))' }}>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">Where are you going?</h1>
            <p className="text-gray-400 text-sm mb-6">Search across all available bus routes</p>
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">From</label>
                  <select value={fromCity} onChange={e => setFromCity(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-gray-900/80 border border-white/10 text-white text-sm focus:outline-none focus:border-blue-500 transition-all">
                    <option value="">Any city</option>
                    {cities.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">To</label>
                  <select value={toCity} onChange={e => setToCity(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-gray-900/80 border border-white/10 text-white text-sm focus:outline-none focus:border-blue-500 transition-all">
                    <option value="">Any city</option>
                    {cities.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">Travel Date</label>
                  <input 
                    type="date" 
                    value={searchDate} 
                    onChange={e => setSearchDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-gray-900/80 border border-white/10 text-white text-sm focus:outline-none focus:border-blue-500 transition-all"
                  />
                </div>
              </div>
              {error && <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2">{error}</p>}
              <button type="submit" disabled={loading}
                className="flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3 rounded-xl font-semibold text-sm text-white transition-all active:scale-95 disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg,#3b82f6,#6366f1)', boxShadow: '0 4px 20px rgba(99,102,241,0.3)' }}>
                {loading
                  ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Searching…</>
                  : <><Icon.Search /> Search Routes</>}
              </button>
            </form>
          </div>
        </section>

        {/* ── Results ── */}
        {searched && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white">
                {results.length > 0 ? `${results.length} route${results.length > 1 ? 's' : ''} available` : 'No routes found'}
              </h2>
            </div>
            {results.length === 0 && !loading ? (
              <div className="rounded-2xl border border-white/8 p-10 text-center">
                <div className="text-4xl mb-3">🔍</div>
                <p className="text-gray-400">No buses found. Try a different route.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {results.map(item => (
                  <ResultCard key={item.schedule_id} item={item} onBook={openBookingModal} bookingLoading={bookingLoading} />
                ))}
              </div>
            )}
          </section>
        )}

        {/* ── Booking History ── */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white">My Bookings</h2>
            {history.length > 0 && (
              <span className="text-xs text-gray-500">{activeBookings.length} active · {cancelledBookings.length} cancelled</span>
            )}
          </div>
          {initialLoading ? (
            <div className="flex items-center justify-center py-12">
              <span className="w-6 h-6 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
            </div>
          ) : history.length === 0 ? (
            <div className="rounded-2xl border border-white/8 p-10 text-center">
              <div className="text-4xl mb-3">🎫</div>
              <p className="text-gray-400">No bookings yet. Search and book your first trip!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeBookings.map(item => <BookingCard key={item.booking_id} item={item} onCancel={handleCancel} />)}
              {cancelledBookings.map(item => <BookingCard key={item.booking_id} item={item} onCancel={handleCancel} />)}
            </div>
          )}
        </section>
      </main>

      {/* ══════════════════════════════════════════════
          BOOKING MODAL — 2 Steps
      ══════════════════════════════════════════════ */}
      {bookingSchedule && modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setModalOpen(false)} />

          {/* Modal panel */}
          <div className="relative w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl border border-white/12 overflow-hidden shadow-2xl"
            style={{ background: 'rgba(10,15,30,0.95)', backdropFilter: 'blur(24px)' }}>

            {/* Header */}
            <div className="flex items-start justify-between px-6 py-5 border-b border-white/8 shrink-0">
              <div>
                <div className="flex items-center gap-2 text-lg font-bold text-white">
                  <span>{bookingSchedule.from_city}</span>
                  <span className="text-blue-400"><Icon.Arrow /></span>
                  <span>{bookingSchedule.to_city}</span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  {new Date(bookingSchedule.departure_time).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                  &nbsp;·&nbsp;{formatTimeDuration(bookingSchedule.duration)}&nbsp;·&nbsp;₹{bookingSchedule.price}/seat
                </p>
                {bookingSchedule.stops && bookingSchedule.stops.length > 0 && (
                  <p className="mt-1.5 text-xs text-emerald-400/80">
                    <span className="uppercase tracking-wider font-semibold text-emerald-500/70 mr-1">Stops:</span>
                    {bookingSchedule.stops.join(' → ')}
                  </p>
                )}
              </div>
              <button onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all">✕</button>
            </div>

            {/* Step indicator */}
            <div className="flex items-center justify-center gap-2 sm:gap-4 px-6 py-4 border-b border-white/8 shrink-0">
              <StepDot n={1} active={step === 1} done={step > 1} label="Seats" />
              <div className={`flex-1 h-px max-w-[40px] transition-all ${step > 1 ? 'bg-emerald-500' : 'bg-white/10'}`} />
              <StepDot n={2} active={step === 2} done={step > 2} label="Passengers" />
              <div className={`flex-1 h-px max-w-[40px] transition-all ${step > 2 ? 'bg-emerald-500' : 'bg-white/10'}`} />
              <StepDot n={3} active={step === 3} done={false}    label="Payment" />
            </div>

            {/* Scrollable body */}
            <div className="overflow-y-auto flex-1 px-6 py-5">

              {/* ── STEP 1: Seat Selection ── */}
              {step === 1 && (
                <div className="space-y-4">
                  {/* Seat / price summary */}
                  <div className="flex justify-between items-center bg-white/5 border border-white/8 rounded-xl px-4 py-3">
                    <div>
                      <p className="text-gray-500 text-xs uppercase tracking-wider font-bold">Selected Seats</p>
                      <p className="text-white font-mono mt-0.5 text-sm">{selectedSeats.length > 0 ? selectedSeats.join(', ') : '— tap seats below'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-500 text-xs uppercase tracking-wider font-bold">Total</p>
                      <p className="text-emerald-400 text-xl font-bold mt-0.5">₹{selectedSeats.length * bookingSchedule.price}</p>
                    </div>
                  </div>

                  {/* Seat map */}
                  <div className="bg-gray-900/60 rounded-2xl border border-white/5 overflow-hidden">
                    <SeatMap
                      capacity={bookingSchedule.capacity || 40}
                      seatType={bookingSchedule.seat_type}
                      occupiedSeats={bookingSchedule.occupied_seats || []}
                      selectedSeats={selectedSeats}
                      onSeatSelect={handleSeatSelect}
                      interactive={true}
                    />
                  </div>
                  <p className="text-center text-xs text-gray-600">Tap seats to select · multiple seats allowed</p>
                </div>
              )}

              {/* ── STEP 2: Passenger Details ── */}
              {step === 2 && (
                <div className="space-y-6">
                  <p className="text-sm text-gray-400 flex items-center gap-2">
                    <Icon.User />Enter details for each passenger
                  </p>
                  
                  {passengers.map((p, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-white/3 border border-white/5 space-y-4">
                      <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-2">
                        <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">Passenger {idx + 1}</span>
                        <span className="px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-300 text-[10px] font-bold border border-blue-500/30">Seat {p.seat}</span>
                      </div>
                      
                      {pField('Full Name', idx, 'name', { placeholder: 'e.g. Ramesh Kumar', type: 'text' })}
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest">Age</label>
                          <input
                            type="number" min="1" max="120" placeholder="28"
                            value={p.age}
                            onChange={e => {
                              const newPs = [...passengers]; newPs[idx].age = e.target.value; setPassengers(newPs);
                              if (passengerErrors[idx].age) { const newErrs = [...passengerErrors]; newErrs[idx].age = ''; setPassengerErrors(newErrs); }
                            }}
                            className={`w-full px-4 py-2 rounded-xl text-sm text-white placeholder-gray-600 outline-none bg-white/5 border transition-all focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 ${passengerErrors[idx].age ? 'border-red-500/40' : 'border-white/10 hover:border-white/20'}`}
                          />
                          {passengerErrors[idx].age && <p className="text-[10px] text-red-400">⚠ {passengerErrors[idx].age}</p>}
                        </div>
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest">Gender</label>
                          <select
                            value={p.gender}
                            onChange={e => {
                              const newPs = [...passengers]; newPs[idx].gender = e.target.value; setPassengers(newPs);
                              if (passengerErrors[idx].gender) { const newErrs = [...passengerErrors]; newErrs[idx].gender = ''; setPassengerErrors(newErrs); }
                            }}
                            className={`w-full px-4 py-2 rounded-xl text-sm text-white outline-none bg-white/5 border transition-all focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 ${passengerErrors[idx].gender ? 'border-red-500/40' : 'border-white/10 hover:border-white/20'}`}
                          >
                            <option value="" className="bg-gray-900">Select...</option>
                            <option value="Male" className="bg-gray-900">Male</option>
                            <option value="Female" className="bg-gray-900">Female</option>
                            <option value="Other" className="bg-gray-900">Other</option>
                          </select>
                          {passengerErrors[idx].gender && <p className="text-[10px] text-red-400">⚠ {passengerErrors[idx].gender}</p>}
                        </div>
                      </div>
                      {pField('Mobile Number', idx, 'mobile', { placeholder: '9876543210', type: 'tel', maxLength: 10 })}
                    </div>
                  ))}
                </div>
              )}

              {/* ── STEP 3: Dummy Payment ── */}
              {step === 3 && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between p-4 rounded-xl border border-blue-500/20 bg-blue-500/5">
                    <div>
                      <p className="text-gray-400 text-xs uppercase tracking-wider font-bold">Total Amount Due</p>
                      <p className="text-white text-2xl font-bold mt-1">₹{selectedSeats.length * bookingSchedule.price}</p>
                    </div>
                    <div className="text-3xl">💳</div>
                  </div>

                  <p className="text-sm text-blue-400 flex items-center gap-2 bg-blue-500/10 p-2 rounded border border-blue-500/20">
                    ℹ️ This is a dummy payment. Enter any fake details (16-digit card, 3-digit CVV, MM/YY).
                  </p>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Card Number</label>
                    <input
                      type="text" placeholder="xxxx xxxx xxxx xxxx" maxLength="16"
                      value={paymentState.card}
                      onChange={e => { setPaymentState(p => ({ ...p, card: e.target.value })); if (paymentErrors.card) setPaymentErrors(p => ({ ...p, card: '' })) }}
                      className={`w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-gray-600 outline-none bg-white/5 border transition-all focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 ${paymentErrors.card ? 'border-red-500/40 border-red-500/5' : 'border-white/10 hover:border-white/20'}`}
                    />
                    {paymentErrors.card && <p className="text-xs text-red-400">⚠ {paymentErrors.card}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Expiry (MM/YY)</label>
                      <input
                        type="text" placeholder="12/26" maxLength="5"
                        value={paymentState.expiry}
                        onChange={e => { setPaymentState(p => ({ ...p, expiry: e.target.value })); if (paymentErrors.expiry) setPaymentErrors(p => ({ ...p, expiry: '' })) }}
                        className={`w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-gray-600 outline-none bg-white/5 border transition-all focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 ${paymentErrors.expiry ? 'border-red-500/40 border-red-500/5' : 'border-white/10 hover:border-white/20'}`}
                      />
                      {paymentErrors.expiry && <p className="text-xs text-red-400">⚠ {paymentErrors.expiry}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">CVV</label>
                      <input
                        type="text" placeholder="123" maxLength="4"
                        value={paymentState.cvv}
                        onChange={e => { setPaymentState(p => ({ ...p, cvv: e.target.value })); if (paymentErrors.cvv) setPaymentErrors(p => ({ ...p, cvv: '' })) }}
                        className={`w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-gray-600 outline-none bg-white/5 border transition-all focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 ${paymentErrors.cvv ? 'border-red-500/40 border-red-500/5' : 'border-white/10 hover:border-white/20'}`}
                      />
                      {paymentErrors.cvv && <p className="text-xs text-red-400">⚠ {paymentErrors.cvv}</p>}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer actions */}
            <div className="px-6 py-4 border-t border-white/8 shrink-0 flex gap-3">
              {step === 1 && (
                <>
                  <button onClick={() => setModalOpen(false)}
                    className="flex-1 py-3 rounded-xl text-sm font-semibold text-gray-400 border border-white/10 hover:bg-white/5 transition-all">
                    Cancel
                  </button>
                  <button onClick={handleNextToPassengers}
                    className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all active:scale-95"
                    style={{ background: 'linear-gradient(135deg,#3b82f6,#6366f1)', boxShadow: '0 4px 20px rgba(99,102,241,0.3)' }}>
                    Next → Enter Details
                  </button>
                </>
              )}
              {step === 2 && (
                <>
                  <button onClick={() => setStep(1)}
                    className="flex-1 py-3 rounded-xl text-sm font-semibold text-gray-400 border border-white/10 hover:bg-white/5 transition-all">
                    ← Back
                  </button>
                  <button onClick={handleNextToPayment}
                    className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all active:scale-95 flex justify-center items-center gap-2"
                    style={{ background: 'linear-gradient(135deg,#3b82f6,#6366f1)', boxShadow: '0 4px 20px rgba(99,102,241,0.3)' }}>
                    Next → Payment
                  </button>
                </>
              )}
              {step === 3 && (
                <>
                  <button onClick={() => setStep(2)}
                    className="flex-1 py-3 rounded-xl text-sm font-semibold text-gray-400 border border-white/10 hover:bg-white/5 transition-all">
                    ← Back
                  </button>
                  <button
                    onClick={handleConfirmBooking}
                    disabled={bookingLoading || selectedSeats.length === 0}
                    className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    style={{ background: 'linear-gradient(135deg,#10b981,#059669)', boxShadow: '0 4px 20px rgba(16,185,129,0.3)' }}>
                    {bookingLoading
                      ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Booking…</>
                      : `Confirm Booking · ₹${selectedSeats.length * bookingSchedule.price}`}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  )
}

export default UserDashboard
