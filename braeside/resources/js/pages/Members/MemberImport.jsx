import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';

export default function MemberImport() {
    const navigate = useNavigate();
    const [file, setFile] = useState(null);
    const [result, setResult] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');

    const handleUpload = async () => {
        if (!file) { setError('Please select a file'); return; }
        setError('');
        setUploading(true);

        try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await api.post('/members/import', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setResult(res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Error uploading file');
        } finally {
            setUploading(false);
        }
    };

    const inputCls = "w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500";

    return (
        <div className="max-w-lg mx-auto">
            <h1 className="text-2xl font-bold text-slate-900 mb-6">Import Members</h1>

            {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm" role="alert">{error}</div>}

            {result ? (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
                    <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 mb-2">Import Submitted</h2>
                    <p className="text-slate-500 text-sm mb-4">{result.message}</p>
                    <div className="flex gap-3">
                        <button onClick={() => { setFile(null); setResult(null); }}
                            className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors">Upload Another</button>
                        <button onClick={() => navigate('/members')}
                            className="flex-1 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors">View Members</button>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Upload CSV or Excel File *</label>
                        <input type="file" accept=".csv,.xlsx,.xls" onChange={e => setFile(e.target.files[0])} className={inputCls} />
                        <p className="text-xs text-slate-400 mt-1">Max 5MB. Accepted: .csv, .xlsx, .xls</p>
                    </div>

                    <div className="bg-slate-50 rounded-lg p-4">
                        <p className="text-sm font-medium text-slate-700 mb-2">Required Columns</p>
                        <div className="grid grid-cols-2 gap-1 text-xs text-slate-500">
                            <span>• name</span>
                            <span>• surname</span>
                            <span>• email</span>
                            <span>• cell</span>
                            <span>• dob</span>
                            <span>• gender</span>
                            <span>• membership_type</span>
                            <span>• assembly_id</span>
                        </div>
                    </div>

                    <button onClick={handleUpload} disabled={uploading || !file}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-all disabled:opacity-50">
                        {uploading ? 'Uploading...' : 'Upload & Import'}
                    </button>
                </div>
            )}
        </div>
    );
}
