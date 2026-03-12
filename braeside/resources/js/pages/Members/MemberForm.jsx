import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import api from '../../lib/api';

export default function MemberForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = !!id;
    const [serverError, setServerError] = useState('');
    const [conflict, setConflict] = useState(null); // F1.3 AC-4 optimistic lock

    const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm();

    // Load existing member for edit
    const { data: memberData } = useQuery({
        queryKey: ['member', id],
        queryFn: () => api.get(`/members/${id}`).then(r => r.data),
        enabled: isEdit,
    });

    useEffect(() => {
        if (memberData?.member) {
            const m = memberData.member;
            Object.keys(m).forEach(key => {
                if (key === 'dob' && m[key]) setValue(key, m[key].split('T')[0]);
                else if (key === 'join_date' && m[key]) setValue(key, m[key].split('T')[0]);
                else setValue(key, m[key]);
            });
        }
    }, [memberData, setValue]);

    // Lookups
    const { data: titles } = useQuery({ queryKey: ['lookups', 'titles'], queryFn: () => api.get('/lookups/titles').then(r => r.data.data) });
    const { data: types } = useQuery({ queryKey: ['lookups', 'membership-types'], queryFn: () => api.get('/lookups/membership-types').then(r => r.data.data) });
    const { data: nationalities } = useQuery({ queryKey: ['lookups', 'nationalities'], queryFn: () => api.get('/lookups/nationalities').then(r => r.data.data) });
    const { data: languages } = useQuery({ queryKey: ['lookups', 'languages'], queryFn: () => api.get('/lookups/languages').then(r => r.data.data) });
    const { data: churchTitles } = useQuery({ queryKey: ['lookups', 'church-titles'], queryFn: () => api.get('/lookups/church-titles').then(r => r.data.data) });

    // Cascading geo
    const { data: countries } = useQuery({ queryKey: ['lookups', 'countries'], queryFn: () => api.get('/lookups/countries').then(r => r.data.data) });
    const countryId = watch('country_id');
    const provinceId = watch('province_id');
    const districtId = watch('district_id');
    const regionId = watch('region_id');

    const { data: provinces } = useQuery({ queryKey: ['lookups', 'provinces', countryId], queryFn: () => api.get('/lookups/provinces', { params: { country_id: countryId } }).then(r => r.data.data), enabled: !!countryId });
    const { data: districts } = useQuery({ queryKey: ['lookups', 'districts', provinceId], queryFn: () => api.get('/lookups/districts', { params: { province_id: provinceId } }).then(r => r.data.data), enabled: !!provinceId });
    const { data: regions } = useQuery({ queryKey: ['lookups', 'regions', districtId], queryFn: () => api.get('/lookups/regions', { params: { district_id: districtId } }).then(r => r.data.data), enabled: !!districtId });
    const { data: assemblies } = useQuery({ queryKey: ['lookups', 'assemblies', regionId], queryFn: () => api.get('/lookups/assemblies', { params: { region_id: regionId } }).then(r => r.data.data), enabled: !!regionId });

    const mutation = useMutation({
        mutationFn: (data) => {
            if (isEdit) {
                const headers = {};
                if (memberData?.member?.updated_at) {
                    headers['If-Unmodified-Since'] = memberData.member.updated_at;
                }
                return api.put(`/members/${id}`, data, { headers });
            }
            return api.post('/members', data);
        },
        onSuccess: (res) => {
            const memberId = res.data?.member?.member_id || id;
            navigate(`/members/${memberId}`);
        },
        onError: (err) => {
            if (err.response?.status === 409) {
                setConflict(err.response?.data?.message || 'This record was modified by another user.');
            } else {
                setServerError(err.response?.data?.message || 'An error occurred');
            }
        },
    });

    const onSubmit = (data) => {
        setServerError('');
        setConflict(null);
        Object.keys(data).forEach(k => { if (data[k] === '') data[k] = null; });
        mutation.mutate(data);
    };

    const forceSubmit = (data) => {
        setConflict(null);
        // Send without If-Unmodified-Since to bypass optimistic lock
        const submitData = {};
        Object.keys(data || {}).forEach(k => { submitData[k] = data[k] === '' ? null : data[k]; });
        (isEdit ? api.put(`/members/${id}`, submitData) : api.post('/members', submitData))
            .then(res => { navigate(`/members/${res.data?.member?.member_id || id}`); })
            .catch(err => { setServerError(err.response?.data?.message || 'Error'); });
    };

    const inputCls = "w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500";
    const labelCls = "block text-sm font-medium text-slate-700 mb-1";

    return (
        <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-6">{isEdit ? 'Edit Member' : 'Add Member'}</h1>

            {serverError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{serverError}</div>
            )}

            {/* F1.3 AC-4 — Conflict warning */}
            {conflict && (
                <div className="mb-4 p-4 bg-amber-50 border border-amber-300 rounded-lg">
                    <p className="text-sm font-semibold text-amber-800">⚠️ Edit Conflict Detected</p>
                    <p className="text-sm text-amber-700 mt-1">{conflict}</p>
                    <div className="flex gap-2 mt-3">
                        <button type="button" onClick={() => window.location.reload()}
                            className="px-3 py-1.5 text-xs bg-white border border-amber-300 text-amber-700 rounded-lg hover:bg-amber-50">Reload Latest</button>
                        <button type="button" onClick={() => handleSubmit(forceSubmit)()}
                            className="px-3 py-1.5 text-xs bg-amber-600 text-white rounded-lg hover:bg-amber-700">Force Save</button>
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Title */}
                    <div>
                        <label className={labelCls}>Title</label>
                        <select {...register('title_id')} className={inputCls}>
                            <option value="">Select...</option>
                            {titles?.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                    </div>
                    {/* Name */}
                    <div>
                        <label className={labelCls}>First Name *</label>
                        <input {...register('name', { required: 'Required' })} className={inputCls} />
                        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
                    </div>
                    {/* Surname */}
                    <div>
                        <label className={labelCls}>Surname *</label>
                        <input {...register('surname', { required: 'Required' })} className={inputCls} />
                        {errors.surname && <p className="text-xs text-red-500 mt-1">{errors.surname.message}</p>}
                    </div>
                    {/* Gender */}
                    <div>
                        <label className={labelCls}>Gender *</label>
                        <select {...register('gender', { required: 'Required' })} className={inputCls}>
                            <option value="">Select...</option>
                            <option value="M">Male</option>
                            <option value="F">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    {/* DOB */}
                    <div>
                        <label className={labelCls}>Date of Birth *</label>
                        <input type="date" {...register('dob', { required: 'Required' })} className={inputCls} />
                        {errors.dob && <p className="text-xs text-red-500 mt-1">{errors.dob.message}</p>}
                    </div>
                    {/* Email */}
                    <div>
                        <label className={labelCls}>Email</label>
                        <input type="email" {...register('email')} className={inputCls} />
                    </div>
                    {/* Cell */}
                    <div>
                        <label className={labelCls}>Cell Phone</label>
                        <input {...register('cell')} placeholder="+27..." className={inputCls} />
                    </div>
                    {/* Telephone */}
                    <div>
                        <label className={labelCls}>Telephone</label>
                        <input {...register('telephone')} className={inputCls} />
                    </div>
                    {/* Address */}
                    <div className="md:col-span-2">
                        <label className={labelCls}>Address</label>
                        <textarea {...register('address')} rows={2} className={inputCls} />
                    </div>
                    {/* Membership Type */}
                    <div>
                        <label className={labelCls}>Membership Type *</label>
                        <select {...register('membership_type', { required: 'Required' })} className={inputCls}>
                            <option value="">Select...</option>
                            {types?.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                        </select>
                    </div>
                    {/* Church Title */}
                    <div>
                        <label className={labelCls}>Church Title</label>
                        <select {...register('church_title')} className={inputCls}>
                            <option value="">Select...</option>
                            {churchTitles?.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                        </select>
                    </div>
                    {/* Marital Status */}
                    <div>
                        <label className={labelCls}>Marital Status</label>
                        <select {...register('marital')} className={inputCls}>
                            <option value="">Select...</option>
                            <option value="Single">Single</option>
                            <option value="Married">Married</option>
                            <option value="Divorced">Divorced</option>
                            <option value="Widowed">Widowed</option>
                        </select>
                    </div>
                    {/* Nationality */}
                    <div>
                        <label className={labelCls}>Nationality</label>
                        <select {...register('nationality')} className={inputCls}>
                            <option value="">Select...</option>
                            {nationalities?.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                        </select>
                    </div>
                    {/* Language */}
                    <div>
                        <label className={labelCls}>Native Language</label>
                        <select {...register('native_language')} className={inputCls}>
                            <option value="">Select...</option>
                            {languages?.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                        </select>
                    </div>
                    {/* Join Date */}
                    <div>
                        <label className={labelCls}>Join Date</label>
                        <input type="date" {...register('join_date')} className={inputCls} />
                    </div>
                </div>

                {/* Geographic Hierarchy */}
                <h3 className="text-sm font-semibold text-slate-700 mt-6 mb-3 uppercase tracking-wider">Assembly Assignment</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div>
                        <label className={labelCls}>Country</label>
                        <select {...register('country_id')} className={inputCls}
                            onChange={(e) => { setValue('country_id', e.target.value); setValue('province_id', ''); setValue('district_id', ''); setValue('region_id', ''); setValue('assembly_id', ''); }}>
                            <option value="">Select...</option>
                            {countries?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className={labelCls}>Province</label>
                        <select {...register('province_id')} className={inputCls}
                            onChange={(e) => { setValue('province_id', e.target.value); setValue('district_id', ''); setValue('region_id', ''); setValue('assembly_id', ''); }}>
                            <option value="">Select...</option>
                            {provinces?.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className={labelCls}>District</label>
                        <select {...register('district_id')} className={inputCls}
                            onChange={(e) => { setValue('district_id', e.target.value); setValue('region_id', ''); setValue('assembly_id', ''); }}>
                            <option value="">Select...</option>
                            {districts?.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className={labelCls}>Region</label>
                        <select {...register('region_id')} className={inputCls}
                            onChange={(e) => { setValue('region_id', e.target.value); setValue('assembly_id', ''); }}>
                            <option value="">Select...</option>
                            {regions?.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className={labelCls}>Assembly *</label>
                        <select {...register('assembly_id', { required: 'Required' })} className={inputCls}>
                            <option value="">Select...</option>
                            {assemblies?.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                        </select>
                        {errors.assembly_id && <p className="text-xs text-red-500 mt-1">{errors.assembly_id.message}</p>}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 mt-6 pt-4 border-t border-slate-200">
                    <button type="button" onClick={() => navigate(-1)}
                        className="px-6 py-2.5 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors">
                        Cancel
                    </button>
                    <button type="submit" disabled={mutation.isPending}
                        className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors disabled:opacity-50">
                        {mutation.isPending ? 'Saving...' : (isEdit ? 'Update Member' : 'Create Member')}
                    </button>
                </div>
            </form>
        </div>
    );
}
