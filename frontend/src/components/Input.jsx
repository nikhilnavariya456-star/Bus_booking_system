import React from 'react'

/**
 * Input Component
 * Premium glassmorphism input with validation error support
 */
const Input = React.forwardRef(
  (
    {
      label,
      type = 'text',
      placeholder,
      value,
      onChange,
      error,
      icon,
      disabled = false,
      autoComplete,
      ...props
    },
    ref
  ) => {
    React.useEffect(() => {
      console.log('✅ Input component mounted:', { label, type, error: !!error })
    }, [label, type])

    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-semibold text-white mb-2 uppercase tracking-wide">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            autoComplete={autoComplete}
            className={`
              w-full
              py-3
              pl-4
              pr-4
              ${icon ? 'pl-12' : ''}
              rounded-lg
              bg-white/10
              text-white
              placeholder-gray-400
              border
              ${error ? 'border-red-500/50' : 'border-white/20'}
              focus:outline-none
              focus:ring-2
              focus:ring-purple-500
              focus:border-transparent
              focus:bg-white/15
              disabled:opacity-50
              disabled:cursor-not-allowed
              backdrop-blur-md
              transition-all
              duration-200
              ${props.className || ''}
            `}
            {...props}
          />
        </div>
        {error && (
          <p className="mt-2 text-sm font-medium text-red-400 animate-slideDown">
            {error}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'

export default Input
