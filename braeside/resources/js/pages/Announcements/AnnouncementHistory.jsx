import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';

export default function AnnouncementHistory() {
    const navigate = useNavigate();
    const [page, setPage] = useState(1);

    const { data, isLoading } = useQuery({
        queryKey: ['announcements', page],
        queryFn: () => api.get('/announcements', { params: { page, per_page: 20 } }).then(r => r.data),
    });

    const announcements = data?.data?.data || data?.data || [];
    const meta = data?.data;

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Announcement History</h1>
                <button onClick={() => navigate('/announcements')}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">
                    + Send Announcement
                </button>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="p-12 text-center text-slate-400">Loading...</div>
                ) : announcements.length === 0 ? (
                    <div className="p-12 text-center text-slate-400">No announcements sent yet</div>
                ) : (
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="text-left px-4 py-3 font-medium text-slate-600">Date</th>
                                <th className="text-left px-4 py-3 font-medium text-slate-600">Message</th>
                                <th className="text-right px-4 py-3 font-medium text-slate-600">Sent</th>
                                <th className="text-right px-4 py-3 font-medium text-slate-600">Failed</th>
                                <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {announcements.map((a, i) => (
                                <tr key={a.id || i} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-4 py-3 whitespace-nowrap">{a.created_at ? new Date(a.created_at).toLocaleDateString() : '—'}</td>
                                    <td className="px-4 py-3 max-w-xs truncate">{a.message || a.body || '—'}</td>
                                    <td className="px-4 py-3 text-right">
                                        <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded text-xs font-medium">{a.total_sent ?? a.sent_count ?? '—'}</span>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <span className="bg-red-50 text-red-700 px-2 py-0.5 rounded text-xs font-medium">{a.total_failed ?? a.fail_count ?? 0}</span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${a.status === 'sent' || a.status === 'completed' ? 'bg-green-50 text-green-700' :
                                                a.status === 'pending' ? 'bg-yellow-50 text-yellow-700' :
                                                    'bg-slate-100 text-slate-600'
                                            }`}>{a.status || 'sent'}</span>
                                    </td>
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
