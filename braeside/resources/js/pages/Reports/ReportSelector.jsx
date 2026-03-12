import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';

export default function ReportSelector() {
    const [reportType, setReportType] = useState('members');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [exporting, setExporting] = useState(false);

    const { data, isLoading, refetch, isFetched } = useQuery({
        queryKey: ['report', reportType, from, to],
        queryFn: () => api.get(`/reports/${reportType}`, { params: { from, to } }).then(r => r.data),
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
                params: { from, to, format },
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

    const inputCls = "px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500";

    return (
        <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-6">Reports</h1>
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-6">
                <div className="flex flex-wrap gap-3 items-end">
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
            </div>

            {isFetched && data && (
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
                    <div className="overflow-auto">
                        <pre className="text-xs text-slate-600 bg-slate-50 rounded-lg p-4 whitespace-pre-wrap">
                            {JSON.stringify(data.data?.data?.slice(0, 20) || data.data, null, 2)}
                        </pre>
                    </div>
                </div>
            )}
        </div>
    );
}
