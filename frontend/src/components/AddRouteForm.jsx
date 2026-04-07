import React, { useState } from 'react'

/**
 * Add Route Form Component
 * Form for creating and editing routes
 */
const AddRouteForm = ({ onSubmit, loading = false, initialData = null }) => {
  const [formData, setFormData] = useState(
    initialData || {
      from: '',
      to: '',
      stops: '',
      price: '',
      is_active: true
    }
  )

  const [errors, setErrors] = useState({})

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
    // Clear error on field change
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.from.trim()) newErrors.from = 'From city is required'
    if (!formData.to.trim()) newErrors.to = 'To city is required'
    if (formData.from === formData.to) newErrors.to = 'From and To cities must be different'
    if (!formData.price || parseFloat(formData.price) <= 0) newErrors.price = 'Valid price is required'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!validateForm()) return

    const routeData = {
      from: formData.from.trim(),
      to: formData.to.trim(),
      stops: formData.stops
        .split(',')
        .map(s => s.trim())
        .filter(s => s),
      price: parseFloat(formData.price),
      is_active: formData.is_active
    }

    onSubmit(routeData)
  }

  const commonInputClass = `
    w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg 
    text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500
    transition-all duration-200
  `

  const errorClass = `
    text-red-400 text-sm mt-1
  `

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* From City */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          From City *
        </label>
        <input
          type="text"
          name="from"
          value={formData.from}
          onChange={handleInputChange}
          placeholder="e.g., New Delhi"
          className={commonInputClass}
        />
        {errors.from && <p className={errorClass}>{errors.from}</p>}
      </div>

      {/* To City */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          To City *
        </label>
        <input
          type="text"
          name="to"
          value={formData.to}
          onChange={handleInputChange}
          placeholder="e.g., Mumbai"
          className={commonInputClass}
        />
        {errors.to && <p className={errorClass}>{errors.to}</p>}
      </div>

      {/* Intermediate Stops */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Intermediate Stops
        </label>
        <input
          type="text"
          name="stops"
          value={formData.stops}
          onChange={handleInputChange}
          placeholder="e.g., Agra, Gwalior, Indore (comma separated)"
          className={commonInputClass}
        />
        <p className="text-xs text-gray-500 mt-1">Leave empty if no stops</p>
      </div>

      {/* Price */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Ticket Price (₹) *
        </label>
        <input
          type="number"
          name="price"
          value={formData.price}
          onChange={handleInputChange}
          placeholder="e.g., 850"
          min="0"
          step="0.01"
          className={commonInputClass}
        />
        {errors.price && <p className={errorClass}>{errors.price}</p>}
      </div>

      {/* Status Toggle */}
      <div className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-lg">
        <input
          type="checkbox"
          name="is_active"
          checked={formData.is_active}
          onChange={handleInputChange}
          className="w-4 h-4 rounded accent-blue-500 cursor-pointer"
        />
        <label className="text-sm font-medium text-gray-300 cursor-pointer">
          Route is Active (Available for booking)
        </label>
      </div>

      {/* Success Message */}
      {Object.keys(errors).length === 0 && formData.from && formData.to && (
        <div className="p-3 bg-green-500/20 border border-green-500/30 rounded-lg">
          <p className="text-green-400 text-sm">✓ All fields are valid</p>
        </div>
      )}
    </form>
  )
}

export default AddRouteForm
