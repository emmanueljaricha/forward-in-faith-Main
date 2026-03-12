import React, { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';

/* ─── Reusable Multi-select dropdown ─── */
function MultiSelect({ label, options, selected, onChange, placeholder = 'All' }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    useEffect(() => {
        const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', close);
        return () => document.removeEventListener('mousedown', close);
    }, []);

    const toggle = (val) => {
        const next = selected.includes(val) ? selected.filter(v => v !== val) : [...selected, val];
        onChange(next);
    };

    return (
        <div ref={ref} className="relative">
            <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>
            <button type="button" onClick={() => setOpen(!open)}
                className="w-full min-w-[130px] px-3 py-2.5 border border-slate-300 rounded-lg text-sm text-left bg-white hover:border-slate-400 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 flex justify-between items-center">
                <span className="truncate text-slate-700">
                    {selected.length === 0 ? placeholder : selected.length === 1 ? selected[0] : `${selected.length} selected`}
                </span>
                <svg className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            {open && (
                <div className="absolute z-30 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-52 overflow-auto">
                    {selected.length > 0 && (
                        <button onClick={() => onChange([])} className="w-full px-3 py-1.5 text-xs text-indigo-600 hover:bg-indigo-50 text-left border-b border-slate-100">
                            ✕ Clear all
                        </button>
                    )}
                    {options.map(opt => (
                        <label key={opt} className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 cursor-pointer text-sm">
                            <input type="checkbox" checked={selected.includes(opt)} onChange={() => toggle(opt)}
                                className="w-3.5 h-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                            <span className="text-slate-700">{opt}</span>
                        </label>
                    ))}
                    {options.length === 0 && <p className="px-3 py-2 text-xs text-slate-400">No options</p>}
                </div>
            )}
        </div>
    );
}

export default function ReportSelector() {
    const [reportType, setReportType] = useState('members');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [exporting, setExporting] = useState(false);

    // Multi-select filter state
    const [membershipTypes, setMembershipTypes] = useState([]);
    const [statuses, setStatuses] = useState([]);
    const [genders, setGenders] = useState([]);
    const [churchTitles, setChurchTitles] = useState([]);
    const [assemblies, setAssemblies] = useState([]);

    // Load lookup data
    const { data: lookupTypes } = useQuery({
        queryKey: ['lookups', 'membership-types'],
        queryFn: () => api.get('/lookups/membership-types').then(r => r.data.data || []),
        staleTime: Infinity,
    });
    const { data: lookupTitles } = useQuery({
        queryKey: ['lookups', 'church-titles'],
        queryFn: () => api.get('/lookups/church-titles').then(r => r.data.data || []),
        staleTime: Infinity,
    });
    const { data: lookupAssemblies } = useQuery({
        queryKey: ['lookups', 'assemblies'],
        queryFn: () => api.get('/lookups/assemblies').then(r => r.data.data || []),
        staleTime: Infinity,
    });

    // Build filter params
    const buildParams = (extra = {}) => {
        const params = { from, to, ...extra };
        if (membershipTypes.length) params.membership_type = membershipTypes.join(',');
        if (statuses.length) params.status_level = statuses.join(',');
        if (genders.length) params.gender = genders.join(',');
        if (churchTitles.length) params.church_title = churchTitles.join(',');
        if (assemblies.length) params.assembly_id = assemblies.join(',');
        return params;
    };

    const filterKey = [membershipTypes, statuses, genders, churchTitles, assemblies].map(a => a.join(',')).join('|');

    const { data, isLoading, refetch, isFetched } = useQuery({
        queryKey: ['report', reportType, from, to, filterKey],
        queryFn: () => api.get(`/reports/${reportType}`, { params: buildParams() }).then(r => r.data),
        enabled: false,
    });

    const reports = [
        { key: 'members', label: 'Members' }, { key: 'tithes', label: 'Tithes' },
        { key: 'offerings', label: 'Offerings' }, { key: 'cell-groups', label: 'Cell Groups' },
        { key: 'sunday-services', label: 'Sunday Services' },
    ];

    const handleExport = async (format) => {
        if (!from || !to) return;
        setExporting(true);
        try {
            const response = await api.get(`/reports/${reportType}`, {
                params: buildParams({ format }),
                responseType: 'blob',
            });
            const url = URL.createObjectURL(response.data);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${reportType}_report.${format}`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Export failed:', err);
        } finally {
            setExporting(false);
        }
    };

    const typeOptions = (lookupTypes || []).map(t => t.member_status || t.name || t);
    const titleOptions = (lookupTitles || []).map(t => t.title_name || t.name || t);
    const assemblyOptions = (lookupAssemblies || []).map(a => a.assembly_name || a.name || a);
    const statusOptions = ['Active', 'Inactive', 'Suspended'];
    const genderOptions = ['M', 'F', 'Other'];

    const inputCls = "px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500";

    return (
        <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-6">Reports</h1>

            {/* Controls */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-6">
                <div className="flex flex-wrap gap-3 items-end mb-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Report Type</label>
                        <select value={reportType} onChange={(e) => setReportType(e.target.value)} className={inputCls}>
                            {reports.map(r => <option key={r.key} value={r.key}>{r.label}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">From</label>
                        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputCls} />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">To</label>
                        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} />
                    </div>
                    <button onClick={() => refetch()} disabled={!from || !to || isLoading}
                        className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg disabled:opacity-50">
                        {isLoading ? 'Loading...' : 'Generate'}
                    </button>
                    <button onClick={() => handleExport('xlsx')} disabled={!from || !to || exporting}
                        className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors">
                        {exporting ? '...' : '📊 Excel'}
                    </button>
                    <button onClick={() => handleExport('pdf')} disabled={!from || !to || exporting}
                        className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors">
                        {exporting ? '...' : '📄 PDF'}
                    </button>
                    <button onClick={() => window.print()} disabled={!isFetched}
                        className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors">
                        🖨️ Print
                    </button>
                </div>

                {/* Multi-select filters (shown per report type) */}
                {(reportType === 'members' || reportType === 'tithes' || reportType === 'cell-groups') && (
                    <div className="flex flex-wrap gap-3 items-end pt-3 border-t border-slate-100">
                        {(reportType === 'members') && (
                            <>
                                <MultiSelect label="Membership Type" options={typeOptions} selected={membershipTypes} onChange={setMembershipTypes} />
                                <MultiSelect label="Status" options={statusOptions} selected={statuses} onChange={setStatuses} />
                                <MultiSelect label="Gender" options={genderOptions} selected={genders} onChange={setGenders} />
                                <MultiSelect label="Church Title" options={titleOptions} selected={churchTitles} onChange={setChurchTitles} />
                            </>
                        )}
                        {(reportType === 'tithes') && (
                            <MultiSelect label="Assembly" options={assemblyOptions} selected={assemblies} onChange={setAssemblies} />
                        )}
                        {(reportType === 'cell-groups') && (
                            <MultiSelect label="Assembly" options={assemblyOptions} selected={assemblies} onChange={setAssemblies} />
                        )}
                        {(reportType === 'members' || reportType === 'tithes') && (
                            <MultiSelect label="Assembly" options={assemblyOptions} selected={assemblies} onChange={setAssemblies} />
                        )}
                    </div>
                )}
            </div>

            {/* Results */}
            {isFetched && data && (() => {
                const rows = data.data?.data || data.data || [];
                const hasAmounts = reportType !== 'members' && rows.length > 0;
                const maxAmount = hasAmounts ? Math.max(...rows.map(r => Number(r.amount || r.total || r.attendance || 0))) : 1;

                return (
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                        {data.summary && (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                {Object.entries(data.summary).filter(([k, v]) => typeof v !== 'object').map(([k, v]) => (
                                    <div key={k} className="bg-slate-50 rounded-lg p-3">
                                        <p className="text-xs text-slate-500 uppercase">{k.replace(/_/g, ' ')}</p>
                                        <p className="text-lg font-bold text-slate-900">{typeof v === 'number' ? v.toLocaleString() : v}</p>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Per-Report-Type Charts — F6.1 AC-4 */}
                        {reportType === 'members' && rows.length > 0 && (() => {
                            // Pie chart: breakdown by membership_type
                            const typeCounts = {};
                            rows.forEach(r => { const t = r.membership_type || 'Unknown'; typeCounts[t] = (typeCounts[t] || 0) + 1; });
                            const total = rows.length;
                            const pieColors = ['#6366f1', '#a855f7', '#f59e0b', '#10b981', '#ef4444', '#3b82f6', '#ec4899'];
                            const typeEntries = Object.entries(typeCounts).sort((a, b) => b[1] - a[1]);
                            // Gender bar chart
                            const genderCounts = {};
                            rows.forEach(r => { const g = r.gender || '?'; genderCounts[g] = (genderCounts[g] || 0) + 1; });
                            const maxGender = Math.max(...Object.values(genderCounts), 1);
                            const genderColors = { M: '#6366f1', F: '#ec4899', Other: '#f59e0b' };

                            return (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                    {/* Pie chart */}
                                    <div className="bg-slate-50 rounded-xl p-4">
                                        <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">By Membership Type</h4>
                                        <div className="flex items-center gap-4">
                                            <svg viewBox="0 0 100 100" className="w-24 h-24 -rotate-90">
                                                {(() => {
                                                    let offset = 0;
                                                    return typeEntries.map(([type, count], i) => {
                                                        const pct = (count / total) * 100;
                                                        const circ = Math.PI * 2 * 40;
                                                        const dash = (pct / 100) * circ;
                                                        const el = <circle key={type} cx="50" cy="50" r="40" fill="none" stroke={pieColors[i % pieColors.length]}
                                                            strokeWidth="20" strokeDasharray={`${dash} ${circ - dash}`} strokeDashoffset={-offset * circ / 100} />;
                                                        offset += pct;
                                                        return el;
                                                    });
                                                })()}
                                            </svg>
                                            <div className="space-y-1">
                                                {typeEntries.map(([type, count], i) => (
                                                    <div key={type} className="flex items-center gap-2 text-xs">
                                                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: pieColors[i % pieColors.length] }} />
                                                        <span className="text-slate-600">{type} ({count})</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    {/* Horizontal bars by gender */}
                                    <div className="bg-slate-50 rounded-xl p-4">
                                        <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">By Gender</h4>
                                        <div className="space-y-2">
                                            {Object.entries(genderCounts).map(([g, count]) => (
                                                <div key={g} className="flex items-center gap-2">
                                                    <span className="text-xs text-slate-500 w-12">{g === 'M' ? 'Male' : g === 'F' ? 'Female' : g}</span>
                                                    <div className="flex-1 h-5 bg-slate-200 rounded-full overflow-hidden">
                                                        <div className="h-full rounded-full transition-all" style={{
                                                            width: `${(count / maxGender) * 100}%`,
                                                            backgroundColor: genderColors[g] || '#94a3b8',
                                                        }} />
                                                    </div>
                                                    <span className="text-xs font-medium text-slate-700 w-8 text-right">{count}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Financial & attendance trend bars */}
                        {(reportType === 'tithes' || reportType === 'offerings' || reportType === 'sunday-services') && rows.length > 1 && (() => {
                            const valKey = reportType === 'offerings' ? 'amount_received' : reportType === 'sunday-services' ? 'attendance' : 'amount';
                            const label = reportType === 'sunday-services' ? 'Attendance Trend' : `${reportType === 'tithes' ? 'Tithe' : 'Offering'} Trend`;
                            const color = reportType === 'tithes' ? 'bg-purple-500' : reportType === 'offerings' ? 'bg-amber-500' : 'bg-blue-500';
                            const max = Math.max(...rows.map(r => Number(r[valKey] || r.amount || r.total || 0)), 1);
                            return (
                                <div className="mb-6 bg-slate-50 rounded-xl p-4">
                                    <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">{label}</h4>
                                    <div className="flex items-end gap-1 h-28">
                                        {rows.slice(0, 30).map((r, i) => {
                                            const val = Number(r[valKey] || r.amount || r.total || 0);
                                            return (
                                                <div key={i} className="flex-1 flex flex-col items-center group" title={val.toLocaleString()}>
                                                    <div className={`w-full ${color}/80 rounded-t hover:opacity-100 opacity-70 transition-all`}
                                                        style={{ height: `${Math.max((val / max) * 100, 4)}%` }} />
                                                    <span className="text-[8px] text-slate-400 mt-1 truncate w-full text-center">
                                                        {(r.date_paid || r.date || r.month || '').toString().slice(5)}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Cell group horizontal bars */}
                        {reportType === 'cell-groups' && rows.length > 0 && (() => {
                            const max = Math.max(...rows.map(r => Number(r.total_attendance || r.meeting_count || 0)), 1);
                            return (
                                <div className="mb-6 bg-slate-50 rounded-xl p-4">
                                    <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">Groups by Attendance</h4>
                                    <div className="space-y-2 max-h-48 overflow-y-auto">
                                        {rows.slice(0, 15).map((r, i) => (
                                            <div key={i} className="flex items-center gap-2">
                                                <span className="text-xs text-slate-600 w-28 truncate">{r.group_name || r.name || `Group ${i + 1}`}</span>
                                                <div className="flex-1 h-4 bg-slate-200 rounded-full overflow-hidden">
                                                    <div className="h-full bg-green-500/80 rounded-full transition-all" style={{
                                                        width: `${Math.max((Number(r.total_attendance || r.meeting_count || 0) / max) * 100, 4)}%`,
                                                    }} />
                                                </div>
                                                <span className="text-xs font-medium text-slate-700 w-8 text-right">{r.total_attendance || r.meeting_count || 0}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Data table */}
                        {Array.isArray(rows) && rows.length > 0 && (
                            <div className="overflow-auto rounded-lg border border-slate-200">
                                <table className="w-full text-sm">
                                    <thead className="bg-slate-50 border-b border-slate-200">
                                        <tr>
                                            {Object.keys(rows[0]).filter(k => !k.endsWith('_id') && k !== 'id').slice(0, 8).map(k => (
                                                <th key={k} className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase whitespace-nowrap">
                                                    {k.replace(/_/g, ' ')}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {rows.slice(0, 50).map((row, i) => (
                                            <tr key={i} className="hover:bg-slate-50">
                                                {Object.entries(row).filter(([k]) => !k.endsWith('_id') && k !== 'id').slice(0, 8).map(([k, v], j) => (
                                                    <td key={j} className="px-3 py-2 text-slate-700 whitespace-nowrap">
                                                        {typeof v === 'number' ? v.toLocaleString() : String(v ?? '—').substring(0, 40)}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {rows.length > 50 && (
                                    <div className="px-4 py-2 bg-slate-50 text-xs text-slate-500 text-center">
                                        Showing first 50 of {rows.length} rows. Export for full data.
                                    </div>
                                )}
                            </div>
                        )}
                        {(!Array.isArray(rows) || rows.length === 0) && (
                            <p className="text-center text-slate-400 py-8">No data found for the selected filters</p>
                        )}
                    </div>
                );
            })()}
        </div>
    );
}
