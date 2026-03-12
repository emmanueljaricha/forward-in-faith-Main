import React from 'react';

export default function FormField({
    label,
    name,
    type = 'text',
    error,
    required = false,
    register,
    className = '',
    children,
    ...props
}) {
    // If children provided (e.g., a select or textarea), render children instead of input
    if (children) {
        return (
            <div className={`mb-4 ${className}`}>
                {label && (
                    <label htmlFor={name} className="block text-sm font-medium text-slate-700 mb-1.5">
                        {label}
                        {required && <span className="text-red-500 ml-0.5">*</span>}
                    </label>
                )}
                {children}
                {error && (
                    <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
                        <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd"
                                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                                clipRule="evenodd" />
                        </svg>
                        {error}
                    </p>
                )}
            </div>
        );
    }

    return (
        <div className={`mb-4 ${className}`}>
            {label && (
                <label htmlFor={name} className="block text-sm font-medium text-slate-700 mb-1.5">
                    {label}
                    {required && <span className="text-red-500 ml-0.5">*</span>}
                </label>
            )}
            <input
                id={name}
                type={type}
                className={`w-full px-3 py-2.5 text-sm border rounded-lg bg-white transition-colors
                    focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500
                    ${error
                        ? 'border-red-300 text-red-900 placeholder-red-300'
                        : 'border-slate-300 text-slate-900 placeholder-slate-400 hover:border-slate-400'
                    }`}
                {...(register ? register(name) : {})}
                {...props}
            />
            {error && (
                <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
                    <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                            clipRule="evenodd" />
                    </svg>
                    {error}
                </p>
            )}
        </div>
    );
}
