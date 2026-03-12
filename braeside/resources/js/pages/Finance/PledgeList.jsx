import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import DataTable from '../../components/DataTable';

export default function PledgeList() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [page, setPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState('');
    const [payingPledge, setPayingPledge] = useState(null);
    const [paymentData, setPaymentData] = useState({ amount: '', date: new Date().toISOString().split('T')[0], payment_mode: 'Cash' });
    const [paymentError, setPaymentError] = useState('');
    const [paymentSuccess, setPaymentSuccess] = useState('');

    const { data, isLoading } = useQuery({
        queryKey: ['pledges', { page, statusFilter }],
        queryFn: () => api.get('/pledges', { params: { page, per_page: 20, pledge_status: statusFilter || undefined } }).then(r => r.data),
    });

    const paymentMutation = useMutation({
        mutationFn: (data) => api.post(`/pledges/${payingPledge.pledge_id}/payments`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pledges'] });
            setPaymentSuccess('Payment recorded successfully');
            setTimeout(() => { setPayingPledge(null); setPaymentSuccess(''); setPaymentError(''); }, 1500);
        },
        onError: (err) => setPaymentError(err.response?.data?.message || 'Error recording payment'),
    });

    const handlePay = () => {
        const amt = parseFloat(paymentData.amount);
        if (!amt || amt <= 0) { setPaymentError('Amount must be greater than 0'); return; }
        if (amt > payingPledge.balance_due) { setPaymentError('Amount exceeds balance due'); return; }
        setPaymentError('');
        paymentMutation.mutate(paymentData);
    };

    const columns = [
        { accessorFn: (r) => `${r.firstname} ${r.surname}`, header: 'Member' },
        { accessorKey: 'pledge_towards', header: 'Purpose' },
        { accessorKey: 'amount_pledged', header: 'Pledged', cell: ({ getValue }) => <span className="font-medium">ZAR {Number(getValue()).toLocaleString()}</span> },
        { accessorKey: 'balance_due', header: 'Balance', cell: ({ getValue }) => <span className="text-amber-600 font-medium">ZAR {Number(getValue()).toLocaleString()}</span> },
        {
            accessorKey: 'pledge_status', header: 'Status', cell: ({ getValue }) => (
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getValue() === 'Honoured' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{getValue()}</span>
            )
        },
        { accessorKey: 'date_to_honour_pledge', header: 'Due Date' },
        {
            id: 'actions', header: '', cell: ({ row }) => (
                row.original.pledge_status !== 'Honoured' && row.original.balance_due > 0 ? (
                    <button onClick={() => { setPayingPledge(row.original); setPaymentData({ amount: '', date: new Date().toISOString().split('T')[0], payment_mode: 'Cash' }); setPaymentError(''); setPaymentSuccess(''); }}
                        className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-lg transition-colors">Pay</button>
                ) : null
            )
        },
    ];

    const inputCls = "w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500";

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Pledges</h1>
                <button onClick={() => navigate('/pledges/new')} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors">+ New Pledge</button>
            </div>
            <div className="mb-4">
                <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                    className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm">
                    <option value="">All Statuses</option>
                    <option value="Open">Open</option>
                    <option value="Honoured">Honoured</option>
                </select>
            </div>
            <DataTable data={data?.data?.data || []} columns={columns} loading={isLoading}
                serverPagination currentPage={data?.data?.current_page || 1} totalPages={data?.data?.last_page || 1} onPageChange={setPage} />

            {/* Payment Modal */}
            {payingPledge && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
                        <h3 className="text-lg font-bold text-slate-900 mb-1">Record Pledge Payment</h3>
                        <p className="text-sm text-slate-500 mb-4">
                            {payingPledge.firstname} {payingPledge.surname} — {payingPledge.pledge_towards}
                            <br />Balance: <span className="font-medium text-amber-600">ZAR {Number(payingPledge.balance_due).toLocaleString()}</span>
                        </p>

                        {paymentSuccess && <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">{paymentSuccess}</div>}
                        {paymentError && <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{paymentError}</div>}

                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Amount (ZAR) *</label>
                                <input type="number" step="0.01" min="0.01" max={payingPledge.balance_due} value={paymentData.amount}
                                    onChange={e => setPaymentData({ ...paymentData, amount: e.target.value })} className={inputCls} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Date *</label>
                                <input type="date" value={paymentData.date}
                                    onChange={e => setPaymentData({ ...paymentData, date: e.target.value })} className={inputCls} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Payment Mode *</label>
                                <select value={paymentData.payment_mode}
                                    onChange={e => setPaymentData({ ...paymentData, payment_mode: e.target.value })} className={inputCls}>
                                    <option>Cash</option>
                                    <option>EFT</option>
                                    <option>Card</option>
                                    <option>Mobile</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-4">
                            <button onClick={() => setPayingPledge(null)}
                                className="flex-1 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                            <button onClick={handlePay} disabled={paymentMutation.isPending}
                                className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg disabled:opacity-50">
                                {paymentMutation.isPending ? 'Recording...' : 'Record Payment'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

