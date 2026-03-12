import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';

export default function MemberProfile() {
    const { id } = useParams();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [activeTab, setActiveTab] = useState('details');
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [consentMsg, setConsentMsg] = useState('');
    const [showEraseStep, setShowEraseStep] = useState(0);
    const [erasePassword, setErasePassword] = useState('');
    const [eraseError, setEraseError] = useState('');

    const { data, isLoading } = useQuery({
        queryKey: ['member', id],
        queryFn: () => api.get(`/members/${id}`).then(r => r.data),
    });

    const { data: consentsData } = useQuery({
        queryKey: ['consents', id],
        queryFn: () => api.get(`/members/${id}/consents`).then(r => r.data).catch(() => ({ data: [] })),
        enabled: activeTab === 'popia',
    });

    const deleteMutation = useMutation({
        mutationFn: () => api.delete(`/members/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['members'] });
            // Brief success indication before redirect
            alert('Member deactivated successfully');
            navigate('/members');
        },
    });

    const consentMutation = useMutation({
        mutationFn: (type) => api.post(`/members/${id}/consents`, { type }),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['consents', id] }); setConsentMsg('Consent recorded'); },
    });

    const revokeConsentMutation = useMutation({
        mutationFn: (type) => api.delete(`/members/${id}/consents/${type}`),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['consents', id] }); setConsentMsg('Consent revoked'); },
    });

    const exportMutation = useMutation({
        mutationFn: () => api.get(`/members/${id}/data-export`, { responseType: 'blob' }),
        onSuccess: (res) => {
            const blob = new Blob([res.data], { type: 'application/zip' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url; a.download = `dsar_${id}_${new Date().toISOString().split('T')[0]}.zip`; a.click();
            URL.revokeObjectURL(url);
        },
    });

    const eraseMutation = useMutation({
        mutationFn: () => api.delete(`/members/${id}/right-to-erasure`, { data: { admin_password: erasePassword } }),
        onSuccess: () => {
            setShowEraseStep(0);
            queryClient.invalidateQueries({ queryKey: ['members'] });
            navigate('/members');
        },
        onError: (err) => {
            setEraseError(err.response?.data?.message || 'Erasure failed');
        },
    });

    if (isLoading) return <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;
    if (!data) return <div className="text-center py-12 text-slate-500">Member not found</div>;

    const member = data.member;
    const tithes = data.recent_tithes || [];
    const pledges = data.open_pledges || [];
    const summary = data.financial_summary || {};
    const cellGroup = data.cell_group || null;
    const activityLog = data.activity_log || [];
    const consents = consentsData?.data || [];

    const tabs = [
        { key: 'details', label: 'Personal' },
        { key: 'tithes', label: `Financial (${tithes.length})` },
        { key: 'pledges', label: `Pledges (${pledges.length})` },
        { key: 'cellgroup', label: 'Cell Group' },
        { key: 'activity', label: 'Activity Log' },
        { key: 'popia', label: 'POPIA Consent' },
    ];

    const consentTypes = ['sms', 'email', 'data_processing', 'marketing'];

    const Field = ({ label, value }) => (
        <div className="py-2">
            <dt className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</dt>
            <dd className="mt-0.5 text-sm text-slate-900">{value || '—'}</dd>
        </div>
    );

    return (
        <div>
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        {member.title?.title_name && `${member.title.title_name} `}{member.name} {member.surname}
                    </h1>
                    <div className="flex gap-2 mt-2">
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">{member.membership_type}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${member.status_level === 'Active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>{member.status_level}</span>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => exportMutation.mutate()} disabled={exportMutation.isPending}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                        title="DSAR Export (POPIA)">
                        {exportMutation.isPending ? '...' : '📥 Export Data'}
                    </button>
                    <button onClick={() => navigate(`/members/${id}/edit`)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">Edit</button>
                    <button onClick={() => setShowDeleteModal(true)}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors">Deactivate Member</button>
                    <button onClick={() => window.print()}
                        className="px-4 py-2 border border-slate-300 text-slate-600 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors">🖨️ Print</button>
                </div>
            </div>

            {/* Financial KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                {[
                    { label: 'Total Tithes', value: `ZAR ${Number(summary.total_tithes || 0).toLocaleString()}` },
                    { label: 'Total Pledged', value: `ZAR ${Number(summary.total_pledged || 0).toLocaleString()}` },
                    { label: 'Pledge Paid', value: `ZAR ${Number(summary.total_pledge_paid || 0).toLocaleString()}` },
                    { label: 'Pledge Balance', value: `ZAR ${Number(summary.pledge_balance || 0).toLocaleString()}` },
                ].map(k => (
                    <div key={k.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                        <p className="text-xs font-medium text-slate-500 mb-1">{k.label}</p>
                        <p className="text-lg font-bold text-slate-900">{k.value}</p>
                    </div>
                ))}
            </div>

            {/* Tabs */}
            <div className="border-b border-slate-200 mb-4">
                <nav className="flex gap-4">
                    {tabs.map(t => (
                        <button key={t.key} onClick={() => setActiveTab(t.key)}
                            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === t.key ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                            {t.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Details Tab */}
            {activeTab === 'details' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8">
                        <Field label="Email" value={member.email} />
                        <Field label="Cell" value={member.cell} />
                        <Field label="Telephone" value={member.telephone} />
                        <Field label="Gender" value={member.gender === 'M' ? 'Male' : member.gender === 'F' ? 'Female' : member.gender} />
                        <Field label="Date of Birth" value={member.dob?.split('T')[0]} />
                        <Field label="Marital Status" value={member.marital} />
                        <Field label="Church Title" value={member.church_title} />
                        <Field label="Nationality" value={member.nationality} />
                        <Field label="Language" value={member.native_language} />
                        <Field label="Department" value={member.department} />
                        <Field label="Assembly" value={member.assembly_relation?.assembly_name || member.assembly} />
                        <Field label="Join Date" value={member.join_date?.split('T')[0]} />
                        <Field label="Address" value={member.address} />
                    </div>
                </div>
            )}

            {/* Tithes Tab */}
            {activeTab === 'tithes' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Amount</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Receipt</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Payment</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {tithes.map((t, i) => (
                                <tr key={i} className="hover:bg-slate-50">
                                    <td className="px-4 py-3">{t.date_paid}</td>
                                    <td className="px-4 py-3 font-medium">ZAR {Number(t.amount).toLocaleString()}</td>
                                    <td className="px-4 py-3 text-slate-500">{t.receipt}</td>
                                    <td className="px-4 py-3 text-slate-500">{t.payment_mode}</td>
                                </tr>
                            ))}
                            {tithes.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-400">No tithes recorded</td></tr>}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Pledges Tab */}
            {activeTab === 'pledges' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Towards</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Pledged</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Balance</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Due Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {pledges.map((p, i) => (
                                <tr key={i} className="hover:bg-slate-50">
                                    <td className="px-4 py-3">{p.date}</td>
                                    <td className="px-4 py-3">{p.pledge_towards}</td>
                                    <td className="px-4 py-3 font-medium">ZAR {Number(p.amount_pledged).toLocaleString()}</td>
                                    <td className="px-4 py-3 text-amber-600 font-medium">ZAR {Number(p.balance_due).toLocaleString()}</td>
                                    <td className="px-4 py-3 text-slate-500">{p.date_to_honour_pledge}</td>
                                </tr>
                            ))}
                            {pledges.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">No open pledges</td></tr>}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Cell Group Tab (F1.5 AC-4) */}
            {activeTab === 'cellgroup' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <h3 className="text-sm font-semibold text-slate-700 mb-4">Cell Group Assignment</h3>
                    {cellGroup ? (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
                                <Field label="Group Name" value={cellGroup.group_name} />
                                <Field label="Leader" value={`${cellGroup.leader_name || ''} ${cellGroup.leader_surname || ''}`} />
                                <Field label="Area" value={cellGroup.cell_group_area} />
                                <Field label="Assigned Since" value={cellGroup.assigned_at?.split('T')[0]} />
                            </div>
                            <button onClick={() => navigate(`/cell-groups/${cellGroup.group_id}`)}
                                className="mt-3 px-4 py-2 text-sm font-medium text-indigo-600 border border-indigo-200 rounded-lg hover:bg-indigo-50 transition-colors">
                                View Group Details →
                            </button>
                        </div>
                    ) : (
                        <p className="text-sm text-slate-400">Not assigned to any cell group</p>
                    )}
                </div>
            )}

            {/* Activity Log Tab (F1.5 AC-5) */}
            {activeTab === 'activity' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Action</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">User</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">IP</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {activityLog.map((entry, i) => (
                                <tr key={i} className="hover:bg-slate-50">
                                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{new Date(entry.created_at).toLocaleString()}</td>
                                    <td className="px-4 py-3">
                                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">{entry.action}</span>
                                    </td>
                                    <td className="px-4 py-3 text-slate-600">{entry.user_name}</td>
                                    <td className="px-4 py-3 text-slate-400 font-mono text-xs">{entry.ip_address}</td>
                                    <td className="px-4 py-3 text-xs text-slate-500 max-w-xs truncate">
                                        {entry.new_values ? JSON.stringify(JSON.parse(entry.new_values)).substring(0, 80) + '...' : '—'}
                                    </td>
                                </tr>
                            ))}
                            {activityLog.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">No activity recorded</td></tr>}
                        </tbody>
                    </table>
                </div>
            )}

            {/* POPIA Consent Tab */}
            {activeTab === 'popia' && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                    <h3 className="text-sm font-semibold text-slate-700 mb-4">Consent Management</h3>
                    {consentMsg && <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">{consentMsg}</div>}
                    <div className="space-y-3">
                        {consentTypes.map(type => {
                            const existing = consents.find(c => c.type === type && !c.revoked_at);
                            return (
                                <div key={type} className="flex items-center justify-between px-4 py-3 rounded-lg bg-slate-50">
                                    <div>
                                        <span className="text-sm font-medium text-slate-900 capitalize">{type.replace('_', ' ')}</span>
                                        {existing && <span className="ml-2 text-xs text-green-600">✓ Granted {existing.given_at ? new Date(existing.given_at).toLocaleDateString() : ''}</span>}
                                        {!existing && <span className="ml-2 text-xs text-slate-400">Not granted</span>}
                                    </div>
                                    {existing ? (
                                        <button onClick={() => { setConsentMsg(''); revokeConsentMutation.mutate(type); }}
                                            className="text-xs text-red-500 hover:text-red-700 font-medium px-3 py-1 rounded border border-red-200 hover:bg-red-50">Revoke</button>
                                    ) : (
                                        <button onClick={() => { setConsentMsg(''); consentMutation.mutate(type); }}
                                            className="text-xs text-indigo-600 hover:text-indigo-800 font-medium px-3 py-1 rounded border border-indigo-200 hover:bg-indigo-50">Grant</button>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Right to Erasure (F5.5) */}
                    <div className="mt-8 pt-6 border-t border-slate-200">
                        <h4 className="text-sm font-semibold text-red-700 mb-2">⚠️ Right to Erasure (POPIA)</h4>
                        <p className="text-xs text-slate-500 mb-3">Permanently erase all personal data. Financial amounts are anonymized but preserved for regulatory compliance.</p>
                        <button onClick={() => setShowEraseStep(1)}
                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors">
                            Erase All Data
                        </button>
                    </div>
                </div>
            )}

            {/* Deactivate Confirmation Modal (F1.4) */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
                        <h3 className="text-lg font-bold text-slate-900 mb-2">Deactivate Member</h3>
                        <p className="text-sm text-slate-500 mb-6">
                            Are you sure you want to deactivate <strong className="text-slate-700">{member.name} {member.surname}</strong>?
                            They will be hidden from active lists. This can be reversed within 90 days, after which
                            the record will be permanently deleted.
                        </p>
                        <div className="flex gap-3">
                            <button onClick={() => setShowDeleteModal(false)}
                                className="flex-1 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                            <button onClick={() => deleteMutation.mutate()} disabled={deleteMutation.isPending}
                                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg disabled:opacity-50">
                                {deleteMutation.isPending ? 'Deactivating...' : 'Deactivate'}
                            </button>
                        </div>
                        {deleteMutation.error && <p className="mt-3 text-sm text-red-600">{deleteMutation.error.response?.data?.message || 'Failed to deactivate member'}</p>}
                    </div>
                </div>
            )}

            {/* Right to Erasure Modal (F5.5 — Two-Step) */}
            {showEraseStep > 0 && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
                        {showEraseStep === 1 && (
                            <>
                                <h3 className="text-lg font-bold text-red-700 mb-3">⚠️ Permanent Data Erasure</h3>
                                <p className="text-sm text-slate-600 mb-2">
                                    This will <strong>irreversibly erase</strong> all personal data for <strong>{member.name} {member.surname}</strong>.
                                </p>
                                <ul className="text-xs text-slate-500 mb-4 space-y-1 list-disc list-inside">
                                    <li>Name, email, phone, address, DOB → set to "ERASED" or null</li>
                                    <li>Financial amounts preserved for regulatory compliance</li>
                                    <li>Cell group memberships removed</li>
                                    <li>All consents revoked</li>
                                    <li>A DSAR archive is stored before erasure</li>
                                </ul>
                                <p className="text-sm font-semibold text-red-600 mb-4">This CANNOT be undone.</p>
                                <div className="flex gap-3">
                                    <button onClick={() => setShowEraseStep(0)}
                                        className="flex-1 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                                    <button onClick={() => { setShowEraseStep(2); setEraseError(''); }}
                                        className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg">I Understand, Continue</button>
                                </div>
                            </>
                        )}
                        {showEraseStep === 2 && (
                            <>
                                <h3 className="text-lg font-bold text-red-700 mb-3">Confirm with Password</h3>
                                <p className="text-sm text-slate-600 mb-4">Enter your admin password to confirm erasure of <strong>{member.name} {member.surname}</strong>.</p>
                                <input
                                    type="password"
                                    value={erasePassword}
                                    onChange={(e) => setErasePassword(e.target.value)}
                                    placeholder="Enter your admin password"
                                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 mb-4"
                                />
                                {eraseError && <p className="text-sm text-red-600 mb-3">{eraseError}</p>}
                                <div className="flex gap-3">
                                    <button onClick={() => { setShowEraseStep(0); setErasePassword(''); setEraseError(''); }}
                                        className="flex-1 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                                    <button onClick={() => eraseMutation.mutate()} disabled={!erasePassword || eraseMutation.isPending}
                                        className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg disabled:opacity-50">
                                        {eraseMutation.isPending ? 'Erasing...' : 'Confirm Erasure'}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
