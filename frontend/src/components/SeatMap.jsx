import React from 'react'
import { User, Armchair } from 'lucide-react'

/**
 * SeatMap Component
 * @param {number} capacity - Total seats
 * @param {string} seatType - 'Seater' or 'Sleeper'
 * @param {string[]} occupiedSeats - List of booked seat labels (e.g. ["1A", "1B"])
 * @param {string[]} selectedSeats - List of currently selected seat labels
 * @param {function} onSeatSelect - Callback when a seat is clicked
 * @param {boolean} interactive - Whether selection is enabled
 */
const SeatMap = ({ 
  capacity = 40, 
  seatType = 'Seater', 
  occupiedSeats = [], 
  selectedSeats = [], 
  onSeatSelect = null,
  interactive = false 
}) => {
  // Constants for layout
  const SEATER_COLUMNS = 4 // 2+2 layout
  const SLEEPER_COLUMNS = 3 // 2+1 layout
  
  const columns = seatType === 'Sleeper' ? SLEEPER_COLUMNS : SEATER_COLUMNS
  const rows = Math.ceil(capacity / columns)
  
  // Generate seats based on capacity and layout
  const seats = []
  for (let i = 1; i <= capacity; i++) {
    const label = `${Math.ceil(i / columns)}${String.fromCharCode(65 + ((i - 1) % columns))}`
    seats.push({
      id: i,
      label: label,
      isBooked: occupiedSeats.includes(label),
      isSelected: selectedSeats.includes(label)
    })
  }

  const handleSeatClick = (seat) => {
    if (!interactive || seat.isBooked || !onSeatSelect) return
    onSeatSelect(seat.label)
  }

  return (
    <div className="flex flex-col items-center gap-6 p-6">
      {/* Legend */}
      <div className="flex gap-6 text-xs text-gray-400 mb-2">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-gray-700 border border-white/10"></div>
          Available
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-blue-500 shadow-sm shadow-blue-500/50"></div>
          Occupied
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-yellow-500/20 border border-yellow-500/50"></div>
          Selected
        </div>
      </div>

      {/* Bus Container */}
      <div className="relative bg-gray-800/40 border-2 border-white/10 rounded-[2rem] p-8 pb-12 shadow-2xl overflow-hidden min-w-[280px]">
        {/* Front of Bus (Steering) */}
        <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-white/5 to-transparent flex items-center justify-center border-b border-white/5">
           <div className="w-8 h-8 rounded-full border-4 border-gray-600 flex items-center justify-center opacity-40">
             <div className="w-1 h-4 bg-gray-600 rotate-45"></div>
           </div>
        </div>

        {/* Seat Grid */}
        <div className={`grid gap-4 mt-8`} style={{ 
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          columnGap: seatType === 'Sleeper' ? '2.5rem' : '1rem' // Aisle
        }}>
          {seats.map((seat, idx) => (
            <div 
              key={seat.id} 
              className={`
                aspect-square flex items-center justify-center rounded-lg transition-all duration-300 relative group
                ${seat.isBooked 
                  ? 'bg-blue-600 shadow-lg shadow-blue-600/20 cursor-not-allowed' 
                  : seat.isSelected
                    ? 'bg-yellow-500 shadow-lg shadow-yellow-500/20 cursor-pointer'
                    : `bg-gray-700/50 border border-white/5 active:scale-95 transition-transform ${interactive ? 'hover:bg-gray-600 cursor-pointer' : ''}`
                }
              `}
              onClick={() => handleSeatClick(seat)}
              title={`Seat ${seat.label}`}
            >
              <div className={`
                ${(seat.isBooked || seat.isSelected) ? 'text-white' : 'text-gray-500 group-hover:text-gray-300'}
              `}>
                {seatType === 'Sleeper' ? (
                  <div className="w-10 h-16 border rounded border-current opacity-60 flex items-center justify-center font-mono text-[10px]">
                    {seat.label}
                  </div>
                ) : (
                  <Armchair className="w-6 h-6" />
                )}
              </div>
              
              {/* Tooltip */}
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 border border-white/10 px-2 py-1 rounded text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                 {seat.isBooked ? 'Occupied' : seat.isSelected ? 'Deselect' : 'Select'} {seat.label}
              </div>

              {/* Aisle Spacer logic (mock 2+2) */}
              {seatType !== 'Sleeper' && (idx + 1) % 2 === 0 && (idx + 1) % 4 !== 0 && (
                <div className="absolute -right-4 top-0 bottom-0 w-2 bg-transparent"></div>
              )}
            </div>
          ))}
        </div>
        
        {/* Back of Bus */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-12 h-1 bg-white/10 rounded-full"></div>
      </div>

      <div className="text-gray-400 text-sm font-medium">
         Showing all <span className="text-white font-bold">{capacity}</span> seats for a <span className="text-blue-400">{seatType}</span> bus
      </div>
    </div>
  )
}

export default SeatMap
