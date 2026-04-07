import React from 'react'

/**
 * Button Component
 * Premium gradient button with hover effects for SaaS auth page
 */
const Button = React.forwardRef(
  (
    {
      children,
      type = 'button',
      disabled = false,
      loading = false,
      className = '',
      ...props
    },
    ref
  ) => {
    React.useEffect(() => {
      console.log('✅ Button component mounted:', { type, loading, hasChildren: !!children })
    }, [type])

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={`
          w-full
          py-3
          px-4
          rounded-lg
          font-semibold
          text-white
          bg-gradient-to-r
          from-purple-500
          via-purple-600
          to-blue-500
          hover:from-purple-600
          hover:via-purple-700
          hover:to-blue-600
          focus:outline-none
          focus:ring-2
          focus:ring-purple-500
          focus:ring-offset-2
          focus:ring-offset-gray-900
          disabled:opacity-50
          disabled:cursor-not-allowed
          disabled:hover:from-purple-500
          disabled:hover:via-purple-600
          disabled:hover:to-blue-500
          transform
          hover:scale-105
          active:scale-95
          transition-all
          duration-200
          shadow-lg
          hover:shadow-purple-500/50
          ${className}
        `}
        {...props}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg
              className="animate-spin h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            Processing...
          </span>
        ) : (
          children
        )}
      </button>
    )
  }
)

Button.displayName = 'Button'

export default Button
