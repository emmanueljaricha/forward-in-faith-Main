import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';

const STEPS = ['Upload', 'Map Columns', 'Validate', 'Import'];

export default function MemberImport() {
    const navigate = useNavigate();
    const [step, setStep] = useState(0);
    const [file, setFile] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Step 1 → 2 data
    const [preview, setPreview] = useState(null);
    const [mapping, setMapping] = useState({});

    // Step 2 → 3 data
    const [validation, setValidation] = useState(null);

    // Step 3 → 4 data
    const [result, setResult] = useState(null);

    // Step 1: Upload file
    const handleUpload = async () => {
        if (!file) { setError('Please select a file'); return; }
        setError(''); setLoading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await api.post('/members/import/preview', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setPreview(res.data);
            setMapping(res.data.auto_mapping || {});
            setStep(1);
        } catch (err) {
            setError(err.response?.data?.message || 'Upload failed');
        } finally { setLoading(false); }
    };

    // Step 2: Validate with mapping
    const handleValidate = async () => {
        setError(''); setLoading(true);
        try {
            const res = await api.post('/members/import/validate', {
                file_path: preview.file_path,
                mapping,
            });
            setValidation(res.data);
            setStep(2);
        } catch (err) {
            setError(err.response?.data?.message || 'Validation failed');
        } finally { setLoading(false); }
    };

    // Step 3: Commit import
    const handleImport = async () => {
        setError(''); setLoading(true);
        try {
            const res = await api.post('/members/import', {
                file_path: preview.file_path,
                mapping,
            });
            setResult(res.data);
            setStep(3);
        } catch (err) {
            setError(err.response?.data?.message || 'Import failed');
        } finally { setLoading(false); }
    };

    const inputCls = "w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500";

    return (
        <div className="max-w-3xl mx-auto">
            <h1 className="text-2xl font-bold text-slate-900 mb-6">Import Members</h1>

            {/* Step indicator */}
            <div className="flex items-center mb-8 bg-white rounded-xl border border-slate-200 shadow-sm p-4">
                {STEPS.map((s, i) => (
                    <div key={i} className="flex items-center flex-1">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors
                            ${i < step ? 'bg-green-500 text-white' : i === step ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                            {i < step ? '✓' : i + 1}
                        </div>
                        <span className={`ml-2 text-xs font-medium ${i <= step ? 'text-slate-700' : 'text-slate-400'}`}>{s}</span>
                        {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-3 ${i < step ? 'bg-green-400' : 'bg-slate-200'}`} />}
                    </div>
                ))}
            </div>

            {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>}

            {/* Step 0: Upload */}
            {step === 0 && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Upload CSV or Excel File *</label>
                        <input type="file" accept=".csv,.xlsx,.xls" onChange={e => setFile(e.target.files[0])} className={inputCls} />
                        <p className="text-xs text-slate-400 mt-1">Max 5MB, max 1000 rows. Accepted: .csv, .xlsx, .xls</p>
                    </div>

                    <div className="bg-slate-50 rounded-lg p-4">
                        <p className="text-sm font-medium text-slate-700 mb-2">Tips</p>
                        <ul className="text-xs text-slate-500 space-y-1">
                            <li>• Column headers are auto-detected from the first row</li>
                            <li>• You can remap columns in the next step if headers don't match</li>
                            <li>• Required: <strong>name, surname, email OR cell</strong></li>
                        </ul>
                    </div>

                    <button onClick={handleUpload} disabled={loading || !file}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-all disabled:opacity-50">
                        {loading ? 'Uploading...' : 'Upload & Preview'}
                    </button>
                </div>
            )}

            {/* Step 1: Column Mapping */}
            {step === 1 && preview && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-slate-800">Map Columns</h2>
                        <span className="text-xs text-slate-400">{preview.total_rows} rows detected</span>
                    </div>

                    <p className="text-sm text-slate-500">Match your spreadsheet columns to member fields. Leave blank to skip a column.</p>

                    <div className="space-y-2">
                        {preview.detected_columns.map(col => (
                            <div key={col} className="flex items-center gap-3">
                                <span className="w-40 text-sm text-slate-700 font-medium truncate" title={col}>{col}</span>
                                <span className="text-slate-400">→</span>
                                <select
                                    value={mapping[col] || ''}
                                    onChange={e => setMapping(prev => ({ ...prev, [col]: e.target.value }))}
                                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20">
                                    <option value="">— Skip —</option>
                                    {preview.member_fields.map(f => (
                                        <option key={f} value={f}>{f}</option>
                                    ))}
                                </select>
                            </div>
                        ))}
                    </div>

                    {/* Data preview table */}
                    <div>
                        <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2">Preview (first 5 rows)</h3>
                        <div className="overflow-x-auto rounded-lg border border-slate-200">
                            <table className="w-full text-xs">
                                <thead className="bg-slate-50">
                                    <tr>
                                        {preview.detected_columns.map(h => (
                                            <th key={h} className="px-2 py-1.5 text-left text-slate-500 font-medium">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {preview.preview_rows.map((row, i) => (
                                        <tr key={i} className="border-t border-slate-100">
                                            {preview.detected_columns.map(h => (
                                                <td key={h} className="px-2 py-1.5 text-slate-600 whitespace-nowrap">{row[h] || '—'}</td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button onClick={() => setStep(0)} className="flex-1 py-2.5 border border-slate-300 text-slate-700 rounded-lg text-sm hover:bg-slate-50">← Back</button>
                        <button onClick={handleValidate} disabled={loading || !Object.values(mapping).some(v => v)}
                            className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                            {loading ? 'Validating...' : 'Validate →'}
                        </button>
                    </div>
                </div>
            )}

            {/* Step 2: Validation Preview */}
            {step === 2 && validation && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-5">
                    <h2 className="text-lg font-semibold text-slate-800">Validation Results</h2>

                    {/* Summary cards */}
                    <div className="grid grid-cols-3 gap-4">
                        <div className="bg-slate-50 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-slate-900">{validation.total}</p>
                            <p className="text-xs text-slate-500 mt-1">Total Rows</p>
                        </div>
                        <div className="bg-green-50 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-green-600">{validation.valid_count}</p>
                            <p className="text-xs text-green-600 mt-1">✓ Valid</p>
                        </div>
                        <div className="bg-red-50 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-red-600">{validation.invalid_count}</p>
                            <p className="text-xs text-red-600 mt-1">✗ Errors</p>
                        </div>
                    </div>

                    {/* Valid rows preview */}
                    {validation.valid_count > 0 && (
                        <div>
                            <h3 className="text-xs font-semibold text-green-600 uppercase mb-2">Valid Rows (preview)</h3>
                            <div className="overflow-x-auto rounded-lg border border-green-200">
                                <table className="w-full text-xs">
                                    <thead className="bg-green-50"><tr>
                                        <th className="px-2 py-1.5 text-left">#</th>
                                        {Object.keys(validation.valid_rows[0]?.data || {}).map(k => (
                                            <th key={k} className="px-2 py-1.5 text-left text-slate-600">{k}</th>
                                        ))}
                                    </tr></thead>
                                    <tbody>
                                        {validation.valid_rows.slice(0, 5).map((r, i) => (
                                            <tr key={i} className="border-t border-green-100">
                                                <td className="px-2 py-1.5 text-green-600 font-medium">{r.row}</td>
                                                {Object.values(r.data).map((v, j) => (
                                                    <td key={j} className="px-2 py-1.5 text-slate-600">{String(v).substring(0, 25)}</td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Invalid rows */}
                    {validation.invalid_count > 0 && (
                        <div>
                            <h3 className="text-xs font-semibold text-red-600 uppercase mb-2">Error Rows</h3>
                            <div className="space-y-2 max-h-48 overflow-y-auto">
                                {validation.invalid_rows.map((r, i) => (
                                    <div key={i} className="bg-red-50 rounded-lg px-3 py-2 text-xs">
                                        <span className="font-medium text-red-700">Row {r.row}:</span>
                                        <span className="text-red-600 ml-2">{r.errors.join('; ')}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex gap-3">
                        <button onClick={() => setStep(1)} className="flex-1 py-2.5 border border-slate-300 text-slate-700 rounded-lg text-sm hover:bg-slate-50">← Fix Mapping</button>
                        <button onClick={handleImport} disabled={loading || validation.valid_count === 0}
                            className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
                            {loading ? 'Importing...' : `Import ${validation.valid_count} Members →`}
                        </button>
                    </div>
                </div>
            )}

            {/* Step 3: Result */}
            {step === 3 && result && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 mb-2">Import Complete</h2>
                    <p className="text-slate-500 text-sm mb-6">{result.message}</p>

                    <div className="grid grid-cols-2 gap-4 mb-6 max-w-xs mx-auto">
                        <div className="bg-green-50 rounded-lg p-3">
                            <p className="text-2xl font-bold text-green-600">{result.imported}</p>
                            <p className="text-xs text-green-600">Imported</p>
                        </div>
                        <div className="bg-red-50 rounded-lg p-3">
                            <p className="text-2xl font-bold text-red-600">{result.error_count}</p>
                            <p className="text-xs text-red-600">Errors</p>
                        </div>
                    </div>

                    {result.errors?.length > 0 && (
                        <div className="mb-6 text-left max-h-40 overflow-y-auto">
                            <h3 className="text-xs font-semibold text-red-500 uppercase mb-2">Error Details</h3>
                            {result.errors.map((e, i) => (
                                <div key={i} className="text-xs text-red-600 py-1">Row {e.row}: {e.errors.join('; ')}</div>
                            ))}
                        </div>
                    )}

                    {result.errors?.length > 0 && (
                        <button onClick={() => {
                            const csv = 'Row,Errors\n' + result.errors.map(e => `${e.row},"${e.errors.join('; ')}"`).join('\n');
                            const blob = new Blob([csv], { type: 'text/csv' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url; a.download = 'import_errors.csv'; a.click();
                            URL.revokeObjectURL(url);
                        }} className="mb-4 px-4 py-2 border border-red-300 text-red-600 text-xs font-medium rounded-lg hover:bg-red-50 transition-colors">
                            📥 Download Error Report (CSV)
                        </button>
                    )}

                    <div className="flex gap-3">
                        <button onClick={() => { setStep(0); setFile(null); setPreview(null); setValidation(null); setResult(null); }}
                            className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg">Import Another</button>
                        <button onClick={() => navigate('/members')}
                            className="flex-1 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">View Members</button>
                    </div>
                </div>
            )}
        </div>
    );
}
