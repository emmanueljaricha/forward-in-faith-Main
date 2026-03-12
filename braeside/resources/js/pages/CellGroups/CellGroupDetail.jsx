import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';

export default function CellGroupDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [tab, setTab] = useState('members');
    const [memberSearch, setMemberSearch] = useState('');
    const [activityForm, setActivityForm] = useState(false);
    const [activityData, setActivityData] = useState({ date: new Date().toISOString().split('T')[0] });
    const [serverError, setServerError] = useState('');

    const { data, isLoading } = useQuery({
        queryKey: ['cell-group', id],
        queryFn: () => api.get(`/cell-groups/${id}`).then(r => r.data),
    });

    const { data: searchResults } = useQuery({
        queryKey: ['memberSearch', memberSearch],
        queryFn: () => api.get('/members', { params: { search: memberSearch, per_page: 8 } }).then(r => r.data.data?.data || []),
        enabled: memberSearch.length > 2,
    });

    const assignMutation = useMutation({
        mutationFn: (memberIds) => api.post(`/cell-groups/${id}/members`, { member_ids: memberIds }),
        onSuccess: () => { queryClient.invalidateQueries(['cell-group', id]); setMemberSearch(''); },
        onError: (err) => setServerError(err.response?.data?.message || 'Error assigning member'),
    });

    const removeMutation = useMutation({
        mutationFn: (memberId) => api.delete(`/cell-groups/${id}/members/${memberId}`),
        onSuccess: () => queryClient.invalidateQueries(['cell-group', id]),
    });

    const activityMutation = useMutation({
        mutationFn: (data) => api.post(`/cell-groups/${id}/activities`, data),
        onSuccess: () => { queryClient.invalidateQueries(['cell-group', id]); setActivityForm(false); setActivityData({ date: new Date().toISOString().split('T')[0] }); },
        onError: (err) => setServerError(err.response?.data?.message || 'Error recording activity'),
    });

    if (isLoading) return <div className="p-12 text-center text-slate-400">Loading...</div>;

    const group = data?.group;
    const members = data?.members || [];
    const activities = data?.activities || [];

    const inputCls = "w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500";
    const tabCls = (t) => `px-4 py-2 text-sm font-medium rounded-lg transition-colors ${tab === t ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`;

    return (
        <div>
            <button onClick={() => navigate('/cell-groups')} className="text-sm text-indigo-600 hover:text-indigo-800 mb-4">← Back to Groups</button>
            <h1 className="text-2xl font-bold text-slate-900 mb-1">{group?.group_name}</h1>
            <p className="text-sm text-slate-500 mb-6">{members.length} members · {activities.length} recent activities</p>

            {serverError && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm" role="alert">{serverError}</div>}

            <div className="flex gap-2 mb-4">
                <button className={tabCls('members')} onClick={() => setTab('members')}>Members</button>
                <button className={tabCls('activities')} onClick={() => setTab('activities')}>Activities</button>
            </div>

            {tab === 'members' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    {/* Add member search */}
                    <div className="relative mb-4">
                        <input type="text" value={memberSearch} onChange={e => setMemberSearch(e.target.value)}
                            placeholder="Search and add members..." className={inputCls} autoComplete="off" />
                        {searchResults?.length > 0 && (
                            <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                                {searchResults.map(m => (
                                    <button key={m.member_id} type="button"
                                        onClick={() => assignMutation.mutate([m.member_id])}
                                        className="w-full px-4 py-2.5 text-left text-sm hover:bg-indigo-50 transition-colors border-b border-slate-100 last:border-0">
                                        <span className="font-medium">{m.name} {m.surname}</span>
                                        <span className="text-slate-400 ml-2">{m.cell || m.email}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {members.length === 0 ? (
                        <p className="text-slate-400 text-sm text-center py-6">No members assigned yet</p>
                    ) : (
                        <div className="space-y-2">
                            {members.map(m => (
                                <div key={m.member_id} className="flex items-center justify-between px-4 py-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
                                    <div>
                                        <span className="text-sm font-medium text-slate-900">{m.name} {m.surname}</span>
                                        <span className="text-xs text-slate-400 ml-3">{m.cell || m.email}</span>
                                    </div>
                                    <button onClick={() => removeMutation.mutate(m.member_id)}
                                        className="text-xs text-red-500 hover:text-red-700 font-medium">Remove</button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {tab === 'activities' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-sm font-semibold text-slate-700">Recent Activities</h3>
                        <button onClick={() => setActivityForm(!activityForm)}
                            className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">
                            {activityForm ? 'Cancel' : '+ Record Activity'}
                        </button>
                    </div>

                    {activityForm && (
                        <div className="mb-6 p-4 bg-slate-50 rounded-lg space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <input type="date" value={activityData.date} onChange={e => setActivityData({ ...activityData, date: e.target.value })} className={inputCls} />
                                <input type="text" value={activityData.theme || ''} onChange={e => setActivityData({ ...activityData, theme: e.target.value })} placeholder="Theme" className={inputCls} />
                            </div>
                            <textarea value={activityData.summary || ''} onChange={e => setActivityData({ ...activityData, summary: e.target.value })} placeholder="Summary" rows={2} className={inputCls} />
                            <div className="grid grid-cols-3 gap-3">
                                <input type="number" min="0" value={activityData.attendance || ''} onChange={e => setActivityData({ ...activityData, attendance: e.target.value })} placeholder="Attendance" className={inputCls} />
                                <input type="number" min="0" value={activityData.new_believers || ''} onChange={e => setActivityData({ ...activityData, new_believers: e.target.value })} placeholder="New Believers" className={inputCls} />
                                <input type="number" min="0" value={activityData.visitors || ''} onChange={e => setActivityData({ ...activityData, visitors: e.target.value })} placeholder="Visitors" className={inputCls} />
                            </div>
                            <button onClick={() => activityMutation.mutate(activityData)} disabled={activityMutation.isPending}
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
                                {activityMutation.isPending ? 'Saving...' : 'Save Activity'}
                            </button>
                        </div>
                    )}

                    {activities.length === 0 ? (
                        <p className="text-slate-400 text-sm text-center py-6">No activities recorded yet</p>
                    ) : (
                        <div className="space-y-3">
                            {activities.map((a, i) => (
                                <div key={a.id || i} className="px-4 py-3 rounded-lg bg-slate-50">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-sm font-medium text-slate-900">{a.theme || 'Meeting'}</span>
                                        <span className="text-xs text-slate-400">{a.date}</span>
                                    </div>
                                    {a.summary && <p className="text-xs text-slate-500 mb-2">{a.summary}</p>}
                                    <div className="flex gap-4 text-xs text-slate-500">
                                        <span>Attendance: {a.attendance_register ?? a.attendance ?? '—'}</span>
                                        <span>New Believers: {a.new_believers ?? '—'}</span>
                                        <span>Visitors: {a.visitors ?? '—'}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
