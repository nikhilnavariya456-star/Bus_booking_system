import React from 'react'

/**
 * Toggle Switch Component
 * Used for active/inactive agent status
 */
const ToggleSwitch = ({ 
  enabled, 
  onChange, 
  disabled = false,
  label = 'Toggle'
}) => {
  return (
    <label className="flex items-center gap-3 cursor-pointer">
      <div
        className={`
          relative
          inline-flex
          h-6
          w-11
          items-center
          rounded-full
          transition-colors
          duration-300
          ${enabled ? 'bg-green-500' : 'bg-gray-600'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => !disabled && onChange(e.target.checked)}
          disabled={disabled}
          className="sr-only"
        />
        <span
          className={`
            inline-block
            h-4
            w-4
            transform
            rounded-full
            bg-white
            transition-transform
            duration-300
            ${enabled ? 'translate-x-5' : 'translate-x-1'}
          `}
        />
      </div>
      <span className="text-sm text-gray-300">{label}</span>
    </label>
  )
}

export default ToggleSwitch
