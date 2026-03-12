import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import api from '../../lib/api';

export default function PledgeForm() {
    const navigate = useNavigate();
    const [memberSearch, setMemberSearch] = useState('');
    const [selectedMember, setSelectedMember] = useState(null);
    const [success, setSuccess] = useState(null);
    const [serverError, setServerError] = useState('');

    const { register, handleSubmit, formState: { errors } } = useForm({
        defaultValues: { date: new Date().toISOString().split('T')[0] },
    });

    const { data: memberResults } = useQuery({
        queryKey: ['memberSearch', memberSearch],
        queryFn: () => api.get('/members', { params: { search: memberSearch, per_page: 8 } }).then(r => r.data.data?.data || []),
        enabled: memberSearch.length > 2,
    });

    const mutation = useMutation({
        mutationFn: (data) => api.post('/pledges', data),
        onSuccess: (res) => setSuccess(res.data),
        onError: (err) => setServerError(err.response?.data?.message || 'Error creating pledge'),
    });

    const onSubmit = (data) => {
        if (!selectedMember) { setServerError('Please select a member'); return; }
        setServerError('');
        mutation.mutate({ ...data, member_id: selectedMember.member_id });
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
                    <h2 className="text-xl font-bold text-slate-900 mb-2">Pledge Created</h2>
                    <p className="text-slate-500 text-sm mb-4">Pledge ID: {success.pledge_id}</p>
                    <div className="flex gap-3">
                        <button onClick={() => { setSuccess(null); setSelectedMember(null); }}
                            className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">Create Another</button>
                        <button onClick={() => navigate('/pledges')}
                            className="flex-1 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors">View All</button>
                    </div>
                </div>
            </div>
        );
    }

    const inputCls = "w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500";

    return (
        <div className="max-w-lg mx-auto">
            <h1 className="text-2xl font-bold text-slate-900 mb-6">Create Pledge</h1>
            {serverError && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm" role="alert">{serverError}</div>}
            <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
                {/* Member Search */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Member *</label>
                    {selectedMember ? (
                        <div className="flex items-center justify-between bg-indigo-50 rounded-lg px-4 py-3">
                            <span className="text-sm font-medium text-indigo-700">{selectedMember.name} {selectedMember.surname}</span>
                            <button type="button" onClick={() => setSelectedMember(null)} className="text-indigo-400 hover:text-indigo-600">✕</button>
                        </div>
                    ) : (
                        <div className="relative">
                            <input type="text" name="member_search" value={memberSearch} onChange={(e) => setMemberSearch(e.target.value)}
                                placeholder="Search by name..." className={inputCls} autoComplete="off" />
                            {memberResults?.length > 0 && (
                                <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                                    {memberResults.map(m => (
                                        <button key={m.member_id} type="button" onClick={() => { setSelectedMember(m); setMemberSearch(''); }}
                                            className="autocomplete-option w-full px-4 py-2.5 text-left text-sm hover:bg-indigo-50 transition-colors border-b border-slate-100 last:border-0">
                                            <span className="font-medium">{m.name} {m.surname}</span>
                                            <span className="text-slate-400 ml-2">{m.cell || m.email}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Amount Pledged (ZAR) *</label>
                    <input type="number" step="0.01" min="0.01" {...register('amount_pledged', { required: 'Required', min: { value: 0.01, message: 'Must be > 0' } })} className={inputCls} />
                    {errors.amount_pledged && <p className="text-xs text-red-500 mt-1">{errors.amount_pledged.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Pledge Date *</label>
                    <input type="date" {...register('date', { required: 'Required' })} className={inputCls} />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Date to Honour</label>
                    <input type="date" {...register('date_to_honour_pledge')} className={inputCls} />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Pledge Towards</label>
                    <input type="text" {...register('pledge_towards')} placeholder="e.g. Building Fund, Missions" className={inputCls} />
                </div>

                <button type="submit" disabled={mutation.isPending}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-all disabled:opacity-50">
                    {mutation.isPending ? 'Creating...' : 'Create Pledge'}
                </button>
            </form>
        </div>
    );
}
