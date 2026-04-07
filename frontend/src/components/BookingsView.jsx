import React, { useState, useEffect } from 'react'
import DataTable from './DataTable'
import LoadingSpinner from './LoadingSpinner'
import { getAgentBookings } from '../api/agentApi'

const BookingsView = () => {
  const [loading, setLoading] = useState(true)
  const [bookings, setBookings] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    setLoading(true)
    setError(null)
    const res = await getAgentBookings()
    if (res.success) {
      setBookings(res.data)
    } else {
      setError(res.error || 'Failed to fetch bookings')
    }
    setLoading(false)
  }

  const columns = [
    {
      key: 'booker_username',
      label: 'Booked By',
      sortable: true,
      render: (val, row) => (
        <div>
          <div className="font-medium text-blue-400">@{val}</div>
          {row.booker_email && (
            <div className="text-xs text-gray-400">{row.booker_email}</div>
          )}
        </div>
      )
    },
    {
      key: 'passenger_name',
      label: 'Passengers',
      sortable: true,
      render: (val, row) => (
        <div className="space-y-3">
          {row.passengers && row.passengers.length > 0 ? (
            row.passengers.map((p, idx) => (
              <div key={idx} className="p-2 rounded bg-white/5 border border-white/5">
                <div className="font-medium text-white text-xs">{p.name} {p.seat && <span className="text-blue-400 font-mono ml-1">({p.seat})</span>}</div>
                <div className="text-[10px] text-gray-500 mt-1 flex flex-wrap gap-x-2">
                  <span>📱 {p.mobile}</span>
                  <span>👤 Age: {p.age} • {p.gender}</span>
                </div>
              </div>
            ))
          ) : (
            <div>
              <div className="font-medium text-white">{val || 'N/A'}</div>
              <div className="text-xs text-gray-400 ml-1 mt-1 space-y-0.5">
                {row.passenger_mobile && <div>📱 {row.passenger_mobile}</div>}
                {row.passenger_age && <div>👤 Age: {row.passenger_age} • {row.passenger_gender}</div>}
              </div>
            </div>
          )}
        </div>
      )
    },
    {
      key: 'route',
      label: 'Route & Schedule',
      render: (_, row) => (
        <div>
          <div className="text-white">{`${row.from_city} to ${row.to_city}`}</div>
          <div className="text-sm text-gray-400">
            {new Date(row.departure_time).toLocaleString()}
          </div>
        </div>
      )
    },
    {
      key: 'bus_name',
      label: 'Bus',
      render: (val, row) => (
        <div>
          <div className="text-white">{val}</div>
          <div className="text-xs text-blue-400">{row.bus_type} - {row.seat_type}</div>
        </div>
      )
    },
    {
      key: 'seats_booked',
      label: 'Seats',
      sortable: true,
      render: (val, row) => (
        <div>
          <div className="text-white font-medium mb-1">{val} seat(s)</div>
          <div className="flex flex-wrap gap-1">
            {row.seat_numbers && row.seat_numbers.length > 0 ? (
              row.seat_numbers.map((seat, idx) => (
                <span 
                  key={idx} 
                  className="px-2 py-0.5 bg-blue-500/20 border border-blue-500/40 text-blue-300 text-xs font-bold rounded"
                >
                  {seat}
                </span>
              ))
            ) : (
              <span className="text-xs text-gray-500">N/A</span>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'total_price',
      label: 'Amount',
      sortable: true,
      render: (val) => <span className="text-green-400 font-medium">₹{val}</span>
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (val) => {
        const isCompleted = val.toLowerCase() === 'completed'
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            isCompleted 
              ? 'bg-green-500/20 text-green-400' 
              : 'bg-red-500/20 text-red-400'
          }`}>
            {val.toUpperCase()}
          </span>
        )
      }
    },
    {
      key: 'booking_date',
      label: 'Booked On',
      sortable: true,
      render: (val) => (
        <span className="text-sm text-gray-300">
          {new Date(val).toLocaleDateString()}
        </span>
      )
    }
  ]

  if (loading) {
    return <LoadingSpinner size="lg" />
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Passenger Bookings</h2>
          <p className="text-gray-400">View all bookings made on your buses.</p>
        </div>
        <button
          onClick={fetchBookings}
          className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors border border-white/10 flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeLinewidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>

      {error ? (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
          <p className="text-red-400">{error}</p>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={bookings}
          keyField="booking_id"
          searchPlaceholder="Search passengers, cities, or buses..."
          searchableKeys={['passenger_name', 'passenger_mobile', 'from_city', 'to_city', 'bus_name', 'booker_username', 'booker_email']}
          emptyMessage="No bookings found for your schedules."
        />
      )}
    </div>
  )
}

export default BookingsView