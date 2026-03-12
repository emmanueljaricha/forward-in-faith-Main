import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import api from '../../lib/api';

export default function AnnouncementSend() {
    const [message, setMessage] = useState('');
    const [sent, setSent] = useState(null);

    const previewMutation = useMutation({
        mutationFn: () => api.post('/announcements/preview', {}),
    });

    const sendMutation = useMutation({
        mutationFn: () => api.post('/announcements', { message }),
        onSuccess: (res) => setSent(res.data),
    });

    const { data: history } = useQuery({
        queryKey: ['announcements'],
        queryFn: () => api.get('/announcements').then(r => r.data.data?.data || []),
    });

    if (sent) {
        return (
            <div className="max-w-md mx-auto text-center">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
                    <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">✅</div>
                    <h2 className="text-xl font-bold text-slate-900 mb-2">Announcement Queued</h2>
                    <p className="text-slate-500 text-sm mb-4">Estimated recipients: {sent.estimated_recipients}</p>
                    <button onClick={() => setSent(null)} className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg">Send Another</button>
                </div>
            </div>
        );
    }

    return (
        <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-6">Send SMS Announcement</h1>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <label className="block text-sm font-medium text-slate-700 mb-2">Message</label>
                    <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={6}
                        className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        placeholder="Type your announcement..." maxLength={480} />
                    <div className="flex justify-between mt-2">
                        <span className={`text-xs ${message.length > 320 ? 'text-amber-500' : 'text-slate-400'}`}>{message.length}/480</span>
                        <span className="text-xs text-slate-400">{Math.ceil(message.length / 160)} SMS part(s)</span>
                    </div>
                    <div className="flex gap-2 mt-4">
                        <button onClick={() => previewMutation.mutate()} className="px-4 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">
                            Preview ({previewMutation.data?.data?.estimated_recipients ?? '?'} recipients)
                        </button>
                        <button onClick={() => { if (confirm('Send announcement?')) sendMutation.mutate(); }} disabled={!message || sendMutation.isPending}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg disabled:opacity-50">
                            {sendMutation.isPending ? 'Sending...' : 'Send'}
                        </button>
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <h3 className="text-sm font-semibold text-slate-700 mb-4">Recent Announcements</h3>
                    <div className="space-y-3">
                        {(history || []).slice(0, 10).map((a, i) => (
                            <div key={i} className="p-3 bg-slate-50 rounded-lg">
                                <p className="text-sm text-slate-900 line-clamp-2">{a.message}</p>
                                <div className="flex gap-3 mt-1 text-xs text-slate-400">
                                    <span>📅 {a.created_at?.split('T')[0]}</span>
                                    <span>✉️ {a.total_sent}/{a.total_recipients}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
