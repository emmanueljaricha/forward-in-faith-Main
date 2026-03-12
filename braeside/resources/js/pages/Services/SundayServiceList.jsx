import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';

export default function SundayServiceList() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);

    const { data, isLoading } = useQuery({
        queryKey: ['sunday-services', page],
        queryFn: () => api.get('/sunday-services', { params: { page, per_page: 20 } }).then(r => r.data),
    });

    const services = data?.data?.data || [];
    const meta = data?.data;

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Sunday Services</h1>
                <button onClick={() => navigate('/sunday-services/new')}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">
                    + Record Service
                </button>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="p-12 text-center text-slate-400">Loading...</div>
                ) : services.length === 0 ? (
                    <div className="p-12 text-center text-slate-400">No services recorded yet</div>
                ) : (
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="text-left px-4 py-3 font-medium text-slate-600">Date</th>
                                <th className="text-left px-4 py-3 font-medium text-slate-600">Speaker</th>
                                <th className="text-left px-4 py-3 font-medium text-slate-600">Topic</th>
                                <th className="text-right px-4 py-3 font-medium text-slate-600">Attendance</th>
                                <th className="text-right px-4 py-3 font-medium text-slate-600">New Believers</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {services.map((s, i) => (
                                <tr key={s.id || i} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-4 py-3">{s.date}</td>
                                    <td className="px-4 py-3">{s.speaker || '—'}</td>
                                    <td className="px-4 py-3 max-w-xs truncate">{s.topic || '—'}</td>
                                    <td className="px-4 py-3 text-right">{s.attendance ?? '—'}</td>
                                    <td className="px-4 py-3 text-right">{s.new_believers ?? '—'}</td>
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
