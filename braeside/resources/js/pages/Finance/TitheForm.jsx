import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import api from '../../lib/api';

export default function TitheForm() {
    const navigate = useNavigate();
    const [memberSearch, setMemberSearch] = useState('');
    const [selectedMember, setSelectedMember] = useState(null);
    const [receipt, setReceipt] = useState(null);
    const [serverError, setServerError] = useState('');

    const { register, handleSubmit, setValue, formState: { errors } } = useForm({
        defaultValues: { date_paid: new Date().toISOString().split('T')[0] },
    });

    // Member search  
    const { data: memberResults } = useQuery({
        queryKey: ['memberSearch', memberSearch],
        queryFn: () => api.get('/members', { params: { search: memberSearch, per_page: 8 } }).then(r => r.data.data?.data || []),
        enabled: memberSearch.length > 2,
    });

    // Payment modes lookup
    const { data: paymentModes } = useQuery({
        queryKey: ['lookups', 'payment-modes'],
        queryFn: () => api.get('/lookups/payment-modes').then(r => r.data.data),
    });

    const mutation = useMutation({
        mutationFn: (data) => api.post('/tithes', data),
        onSuccess: (res) => setReceipt(res.data),
        onError: (err) => setServerError(err.response?.data?.message || 'Error recording tithe'),
    });

    const onSubmit = (data) => {
        if (!selectedMember) { setServerError('Please select a member'); return; }
        setServerError('');
        mutation.mutate({ ...data, member_id: selectedMember.member_id });
    };

    if (receipt) {
        return (
            <div className="max-w-md mx-auto">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
                    <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 mb-2">Tithe Recorded</h2>
                    <p className="text-slate-500 text-sm mb-4">{receipt.member_name}</p>
                    <div className="bg-slate-50 rounded-lg p-4 mb-4">
                        <p className="text-sm text-slate-500">Receipt Number</p>
                        <p className="text-lg font-mono font-bold text-indigo-600">{receipt.receipt}</p>
                        <p className="text-2xl font-bold text-slate-900 mt-2">ZAR {Number(receipt.amount).toLocaleString()}</p>
                    </div>
                    <div className="flex gap-2 text-xs text-slate-400 justify-center mb-6">
                        {receipt.sms_queued && <span className="bg-green-50 text-green-600 px-2 py-1 rounded">SMS Queued</span>}
                        {receipt.email_queued && <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded">Email Queued</span>}
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => { setReceipt(null); setSelectedMember(null); }}
                            className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">Record Another</button>
                        <button onClick={() => navigate('/tithes')}
                            className="flex-1 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors">View All</button>
                    </div>
                </div>
            </div>
        );
    }

    const inputCls = "w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500";

    return (
        <div className="max-w-lg mx-auto">
            <h1 className="text-2xl font-bold text-slate-900 mb-6">Record Tithe</h1>

            {serverError && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{serverError}</div>}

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
                            <input type="text" value={memberSearch} onChange={(e) => setMemberSearch(e.target.value)}
                                placeholder="Search by name..." className={inputCls} autoComplete="off" />
                            {memberResults?.length > 0 && (
                                <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                                    {memberResults.map(m => (
                                        <button key={m.member_id} type="button"
                                            onClick={() => { setSelectedMember(m); setMemberSearch(''); }}
                                            className="w-full px-4 py-2.5 text-left text-sm hover:bg-indigo-50 transition-colors border-b border-slate-100 last:border-0">
                                            <span className="font-medium">{m.name} {m.surname}</span>
                                            <span className="text-slate-400 ml-2">{m.cell || m.email}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Amount */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Amount (ZAR) *</label>
                    <input type="number" step="0.01" min="0.01" {...register('amount', { required: 'Required', min: { value: 0.01, message: 'Must be > 0' } })} className={inputCls} />
                    {errors.amount && <p className="text-xs text-red-500 mt-1">{errors.amount.message}</p>}
                </div>

                {/* Date */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Date Paid *</label>
                    <input type="date" {...register('date_paid', { required: 'Required' })} className={inputCls} />
                </div>

                {/* Payment Mode */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Payment Mode *</label>
                    <select {...register('payment_mode', { required: 'Required' })} className={inputCls}>
                        <option value="">Select...</option>
                        {paymentModes?.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                    </select>
                </div>

                <button type="submit" disabled={mutation.isPending}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-all disabled:opacity-50">
                    {mutation.isPending ? 'Recording...' : 'Record Tithe'}
                </button>
            </form>
        </div>
    );
}
