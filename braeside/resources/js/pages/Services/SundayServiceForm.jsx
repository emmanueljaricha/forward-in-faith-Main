import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import api from '../../lib/api';

export default function SundayServiceForm() {
    const navigate = useNavigate();
    const [success, setSuccess] = useState(null);
    const [serverError, setServerError] = useState('');

    const { register, handleSubmit, formState: { errors } } = useForm({
        defaultValues: { date: new Date().toISOString().split('T')[0] },
    });

    const { data: speakers } = useQuery({
        queryKey: ['lookups', 'speakers'],
        queryFn: () => api.get('/lookups/speakers').then(r => r.data.data),
    });

    const mutation = useMutation({
        mutationFn: (data) => api.post('/sunday-services', data),
        onSuccess: (res) => setSuccess(res.data),
        onError: (err) => setServerError(err.response?.data?.message || 'Error recording service'),
    });

    const onSubmit = (data) => {
        setServerError('');
        mutation.mutate(data);
    };

    if (success) {
        return (
            <div className="max-w-md mx-auto">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
                    <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 mb-2">Service Recorded</h2>
                    <div className="flex gap-3 mt-4">
                        <button onClick={() => setSuccess(null)}
                            className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">Record Another</button>
                        <button onClick={() => navigate('/sunday-services')}
                            className="flex-1 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors">View All</button>
                    </div>
                </div>
            </div>
        );
    }

    const inputCls = "w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500";

    return (
        <div className="max-w-lg mx-auto">
            <h1 className="text-2xl font-bold text-slate-900 mb-6">Record Sunday Service</h1>
            {serverError && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm" role="alert">{serverError}</div>}
            <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Date *</label>
                        <input type="date" {...register('date', { required: 'Required' })} className={inputCls} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Speaker</label>
                        <select {...register('speaker')} className={inputCls}>
                            <option value="">Select...</option>
                            {speakers?.map(s => <option key={s.id || s.name} value={s.name}>{s.name}</option>)}
                        </select>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Topic</label>
                    <input type="text" {...register('topic')} maxLength={300} className={inputCls} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Summary</label>
                    <textarea {...register('summary')} rows={3} maxLength={2000} className={inputCls} />
                </div>
                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Attendance</label>
                        <input type="number" min="0" {...register('attendance')} className={inputCls} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">New Believers</label>
                        <input type="number" min="0" {...register('new_believers')} className={inputCls} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Visitors</label>
                        <input type="number" min="0" {...register('visitors')} className={inputCls} />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Tithes (ZAR)</label>
                        <input type="number" step="0.01" min="0" {...register('tithes')} className={inputCls} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Offering (ZAR)</label>
                        <input type="number" step="0.01" min="0" {...register('freewill_offering')} className={inputCls} />
                    </div>
                </div>
                <button type="submit" disabled={mutation.isPending}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-all disabled:opacity-50">
                    {mutation.isPending ? 'Recording...' : 'Record Service'}
                </button>
            </form>
        </div>
    );
}
