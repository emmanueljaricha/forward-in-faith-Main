import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';

export default function OfferingList() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    const { data, isLoading } = useQuery({
        queryKey: ['offerings', page, fromDate, toDate],
        queryFn: () => api.get('/offerings', { params: { page, per_page: 20, from: fromDate || undefined, to: toDate || undefined } }).then(r => r.data),
    });

    const offerings = data?.data?.data || [];
    const meta = data?.data;

    const inputCls = "px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500";

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Offerings</h1>
                <button onClick={() => navigate('/offerings/new')}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">
                    + Record Offering
                </button>
            </div>

            <div className="flex gap-3 mb-4">
                <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} className={inputCls} placeholder="From" />
                <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} className={inputCls} placeholder="To" />
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="p-12 text-center text-slate-400">Loading...</div>
                ) : offerings.length === 0 ? (
                    <div className="p-12 text-center text-slate-400">No offerings found</div>
                ) : (
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="text-left px-4 py-3 font-medium text-slate-600">Date</th>
                                <th className="text-right px-4 py-3 font-medium text-slate-600">Amount (ZAR)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {offerings.map((o, i) => (
                                <tr key={o.offering_id || i} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-4 py-3">{o.date}</td>
                                    <td className="px-4 py-3 text-right font-medium">{Number(o.amount_received).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {meta?.last_page > 1 && (
                <div className="flex items-center justify-between mt-4">
                    <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                        className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm disabled:opacity-40">Previous</button>
                    <span className="text-sm text-slate-500">Page {meta.current_page} of {meta.last_page}</span>
                    <button disabled={page >= meta.last_page} onClick={() => setPage(p => p + 1)}
                        className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm disabled:opacity-40">Next</button>
                </div>
            )}
        </div>
    );
}
