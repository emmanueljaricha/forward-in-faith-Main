import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';

export default function CellGroupList() {
    const { data, isLoading } = useQuery({
        queryKey: ['cell-groups'],
        queryFn: () => api.get('/cell-groups').then(r => r.data.data),
    });

    if (isLoading) return <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" /></div>;

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Cell Groups</h1>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(data || []).map(g => (
                    <div key={g.group_id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                        <h3 className="font-semibold text-slate-900 mb-1">{g.group_name}</h3>
                        <div className="flex items-center gap-3 text-sm text-slate-500">
                            <span>👥 {g.member_count} members</span>
                        </div>
                    </div>
                ))}
                {(!data || data.length === 0) && <p className="text-slate-400 col-span-full text-center py-8">No cell groups found</p>}
            </div>
        </div>
    );
}
