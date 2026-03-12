import React from 'react';

export default function KpiCard({ icon, label, value, trend, trendDirection = 'up', className = '' }) {
    return (
        <div className={`bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow ${className}`}>
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
                    <p className="text-2xl font-bold text-slate-900">{value}</p>
                    {trend && (
                        <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trendDirection === 'up' ? 'text-green-600' : 'text-red-500'
                            }`}>
                            <svg className={`w-3.5 h-3.5 ${trendDirection === 'down' ? 'rotate-180' : ''}`}
                                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                            </svg>
                            <span>{trend}</span>
                        </div>
                    )}
                </div>
                {icon && (
                    <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600 shrink-0">
                        {icon}
                    </div>
                )}
            </div>
        </div>
    );
}
