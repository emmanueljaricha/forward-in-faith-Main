import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';

export default function Dashboard() {
    const navigate = useNavigate();

    const { data: stats } = useQuery({
        queryKey: ['dashboard', 'stats'],
        queryFn: () => api.get('/dashboard/stats').then(r => r.data.data),
    });

    const { data: growth } = useQuery({
        queryKey: ['dashboard', 'member-growth'],
        queryFn: () => api.get('/dashboard/member-growth').then(r => r.data.data),
    });

    const { data: titheTrend } = useQuery({
        queryKey: ['dashboard', 'tithe-trend'],
        queryFn: () => api.get('/dashboard/tithe-trend').then(r => r.data.data),
    });

    const { data: activity } = useQuery({
        queryKey: ['dashboard', 'recent-activity'],
        queryFn: () => api.get('/dashboard/recent-activity').then(r => r.data.data),
    });

    const kpis = [
        { label: 'Total Members', value: stats?.total_members ?? '—', color: 'bg-indigo-50 text-indigo-600', icon: '👥' },
        { label: 'New This Month', value: stats?.new_members_this_month ?? '—', color: 'bg-green-50 text-green-600', icon: '🆕' },
        { label: 'Tithes (Month)', value: stats ? `ZAR ${Number(stats.total_tithes_this_month).toLocaleString()}` : '—', color: 'bg-purple-50 text-purple-600', icon: '💰' },
        { label: 'Offerings (Month)', value: stats ? `ZAR ${Number(stats.total_offerings_this_month).toLocaleString()}` : '—', color: 'bg-amber-50 text-amber-600', icon: '🙏' },
        { label: 'Cell Groups', value: stats?.active_cell_groups ?? '—', color: 'bg-blue-50 text-blue-600', icon: '🏘️' },
        { label: 'Open Pledges', value: stats?.pending_pledges ?? '—', color: 'bg-rose-50 text-rose-600', icon: '📋' },
    ];

    const maxTithe = Math.max(...(titheTrend?.map(t => t.total) || [1]));

    const actionIcons = {
        member_created: '👤', tithe_recorded: '💰', pledge_created: '📋', offering_recorded: '🙏',
        member_updated: '✏️', member_deactivated: '🗑️', announcement_sent: '📨', service_recorded: '⛪',
        login: '🔑', dsar_export: '📦', right_to_erasure: '🧹',
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
                <div className="flex gap-2">
                    <button onClick={() => navigate('/members/new')} className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg transition-colors">+ Member</button>
                    <button onClick={() => navigate('/tithes/new')} className="px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium rounded-lg transition-colors">+ Tithe</button>
                    <button onClick={() => navigate('/announcements')} className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium rounded-lg transition-colors">📨 SMS</button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
                {kpis.map(k => (
                    <div key={k.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm mb-2 ${k.color}`}>{k.icon}</div>
                        <p className="text-xs font-medium text-slate-500">{k.label}</p>
                        <p className="text-xl font-bold text-slate-900 mt-1">{k.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Member Growth */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                    <h3 className="text-sm font-semibold text-slate-700 mb-4">Member Growth (12 months)</h3>
                    <div className="flex items-end gap-1 h-32">
                        {growth?.map((g, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center">
                                <div className="w-full bg-indigo-500/80 rounded-t transition-all"
                                    style={{ height: `${Math.max((g.new_members / Math.max(...growth.map(x => x.new_members || 1))) * 100, 4)}%` }} />
                                <span className="text-[9px] text-slate-400 mt-1">{g.month.slice(5)}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Tithe Trend */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                    <h3 className="text-sm font-semibold text-slate-700 mb-4">Tithe Trend (12 months)</h3>
                    <div className="flex items-end gap-1 h-32">
                        {titheTrend?.map((t, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center">
                                <div className="w-full bg-purple-500/80 rounded-t transition-all"
                                    style={{ height: `${Math.max((t.total / maxTithe) * 100, 4)}%` }} />
                                <span className="text-[9px] text-slate-400 mt-1">{t.month.slice(5)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Activity Feed — F5.3 AC-4 */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-700 mb-4">Recent Activity</h3>
                <div className="space-y-3">
                    {(activity || []).map((a, i) => (
                        <div key={i} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                            <span className="text-lg">{actionIcons[a.action] || '📝'}</span>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-slate-800">{(a.action || '').replace(/_/g, ' ')}</p>
                                <p className="text-xs text-slate-500 truncate">
                                    {a.user && <span className="font-medium">{a.user} · </span>}
                                    {a.table_name && <span>{a.table_name} · </span>}
                                    {a.description && <span className="truncate">{String(a.description).substring(0, 60)}</span>}
                                </p>
                            </div>
                            <span className="text-xs text-slate-400 whitespace-nowrap">{a.created_at?.split('T')[0] || a.created_at?.substring(0, 10)}</span>
                        </div>
                    ))}
                    {(!activity || activity.length === 0) && <p className="text-center text-sm text-slate-400 py-4">No recent activity</p>}
                </div>
            </div>
        </div>
    );
}
