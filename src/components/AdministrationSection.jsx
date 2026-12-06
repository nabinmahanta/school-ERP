import React, { useState } from 'react';
import {
  ShieldCheck,
  Building2,
  Upload,
  X,
  ImagePlus,
  Save,
  Clock,
  CheckCircle2,
  Award,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Sparkles
} from 'lucide-react';
import { KALogo } from './Marksheet.jsx';

export default function AdministrationSection({
  schoolProfile,
  setSchoolProfile,
  handleBrandingUpload,
  showToast
}) {
  const [formData, setFormData] = useState({
    school_name: schoolProfile.school_name || 'Karchadanga Kalachand Academy',
    affiliation_no: schoolProfile.affiliation_no || '1730492',
    dise_no: schoolProfile.dise_no || '19061515304',
    estd_year: '2017',
    address: schoolProfile.address || 'Karchadanga, Dohil, Gazole, Malda, 732138',
    phone: schoolProfile.phone || '+91 94340 12345',
    email: schoolProfile.email || 'info@kalachandacademy.edu.in',
    principal_name: schoolProfile.principal_name || 'Dr. S. V. Nair',
    controller_name: schoolProfile.controller_name || 'R. K. Sharma',
    session: '2026-27',
    morning_shift: '07:30 AM - 11:30 AM',
    day_shift: '10:45 AM - 04:30 PM',
    period_duration: '40 mins'
  });

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setSchoolProfile((prev) => ({
      ...prev,
      school_name: formData.school_name,
      affiliation_no: formData.affiliation_no,
      dise_no: formData.dise_no,
      address: formData.address,
      phone: formData.phone,
      email: formData.email,
      principal_name: formData.principal_name,
      controller_name: formData.controller_name
    }));
    showToast('School Administration & Institutional Details updated successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 text-white shadow-xl border border-slate-800">
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-indigo-600/30 border border-indigo-400/30 flex items-center justify-center text-indigo-400 shrink-0 shadow-inner">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] sm:text-xs font-black uppercase tracking-wider mb-1 border border-indigo-500/30">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Administrative Command Center
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase">
                School Administration &amp; Branding
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 font-medium mt-0.5">
                Manage institutional identities, official seals, digital signatures, and governance credentials.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start md:self-auto text-xs">
            <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> System Online
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-slate-300 font-bold">
              ESTD: 2017
            </span>
          </div>
        </div>
      </div>

      {/* 1. School Branding Section (Moved from Dashboard) */}
      <div className="glass-panel p-6 sm:p-7 space-y-5 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
          <div>
            <h3 className="font-extrabold text-white text-base flex items-center gap-2">
              <Award className="w-5 h-5 text-cyan-400" /> Official School Branding &amp; Seals
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Upload the official school logo, round seal, principal signature, and controller signature.
              These assets automatically reflect on Marksheets, Admit Cards, ID Cards, and Birthday Cards.
            </p>
          </div>
          <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 shrink-0 self-start sm:self-auto">
            Authorized Admin Only
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            {
              field: 'logo_url',
              title: 'Official School Logo',
              action: 'Logo',
              hint: 'PNG / JPG / WebP • Appears in ID cards, marksheets & cards',
              preview: 'logo'
            },
            {
              field: 'seal_url',
              title: 'Round School Seal',
              action: 'School Seal',
              hint: 'Round stamp image printed over signatures',
              preview: 'seal'
            },
            {
              field: 'principal_signature_url',
              title: 'Principal Signature',
              action: 'Principal Signature',
              hint: 'Transparent PNG recommended • Printed on marksheets & ID cards',
              preview: 'signature'
            },
            {
              field: 'controller_signature_url',
              title: 'Controller Signature',
              action: 'Controller Signature',
              hint: 'Digitally printed above Controller of Examinations',
              preview: 'signature'
            }
          ].map(({ field, title, action, hint, preview }) => (
            <div
              key={field}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-slate-700">
                  {title}
                </span>
                {schoolProfile[field] && (
                  <button
                    type="button"
                    onClick={() => setSchoolProfile((prev) => ({ ...prev, [field]: null }))}
                    className="text-[11px] font-bold text-rose-600 hover:underline flex items-center gap-1 shrink-0"
                  >
                    <X className="w-3.5 h-3.5" /> Remove
                  </button>
                )}
              </div>

              <div className="h-28 rounded-xl border-2 border-dashed border-slate-300 bg-white flex items-center justify-center overflow-hidden shadow-inner p-2">
                {schoolProfile[field] ? (
                  <img
                    src={schoolProfile[field]}
                    alt={title}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : preview === 'logo' ? (
                  <div className="w-16 h-16 opacity-75">
                    <KALogo />
                  </div>
                ) : (
                  <div className="text-center text-slate-400">
                    <ImagePlus className="w-6 h-6 mx-auto mb-1 text-slate-300" />
                    <span className="text-[10px] font-bold">No {preview} uploaded</span>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="w-full px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow transition text-center">
                  <Upload className="w-3.5 h-3.5 shrink-0" />
                  {schoolProfile[field] ? `Replace ${action}` : `Upload ${action}`}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleBrandingUpload(e, field)}
                  />
                </label>
                <p className="text-[10px] text-slate-400 text-center leading-tight">{hint}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Institutional Information & Governance Profile */}
      <div className="glass-panel p-6 sm:p-7 space-y-5 text-white">
        <div className="border-b border-white/10 pb-3">
          <h3 className="font-extrabold text-white text-base flex items-center gap-2">
            <Building2 className="w-5 h-5 text-cyan-400" /> Institutional Profile &amp; Government Codes
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure school identity details, DISE code, CBSE/WB affiliation, and administrative contact channels.
          </p>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Institution Full Name *</label>
              <input
                type="text"
                required
                value={formData.school_name}
                onChange={(e) => handleInputChange('school_name', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Government DISE Code *</label>
              <input
                type="text"
                required
                value={formData.dise_no}
                onChange={(e) => handleInputChange('dise_no', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold text-indigo-700 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Board Affiliation No</label>
              <input
                type="text"
                value={formData.affiliation_no}
                onChange={(e) => handleInputChange('affiliation_no', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Established Year (ESTD)</label>
              <input
                type="text"
                value={formData.estd_year}
                onChange={(e) => handleInputChange('estd_year', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-800"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Official Contact Phone</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-800"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Administrative Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Head of Institution / Principal Name</label>
              <input
                type="text"
                value={formData.principal_name}
                onChange={(e) => handleInputChange('principal_name', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Controller of Examinations</label>
              <input
                type="text"
                value={formData.controller_name}
                onChange={(e) => handleInputChange('controller_name', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Current Academic Session</label>
              <input
                type="text"
                value={formData.session}
                onChange={(e) => handleInputChange('session', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-800"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="font-bold text-slate-700 block mb-1">Official Postal Address</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-md transition flex items-center gap-2"
            >
              <Save className="w-4 h-4" /> Save Administration Details
            </button>
          </div>
        </form>
      </div>

      {/* 3. Shifts & Daily Operational Schedules */}
      <div className="glass-panel p-6 sm:p-7 space-y-4 text-white">
        <div className="border-b border-white/10 pb-3 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-white text-base flex items-center gap-2">
              <Clock className="w-5 h-5 text-cyan-400" /> Daily Shifts &amp; Bell Schedule
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Standard operating hours for faculty attendance and student gate passes.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
              Morning Shift
            </span>
            <div className="text-base font-black text-white">{formData.morning_shift}</div>
            <p className="text-[11px] text-slate-400">Primary Section (Nursery to Class 4)</p>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
              Day Shift
            </span>
            <div className="text-base font-black text-white">{formData.day_shift}</div>
            <p className="text-[11px] text-slate-400">Secondary &amp; Higher Secondary (Class 5 to 12)</p>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
              Period Duration
            </span>
            <div className="text-base font-black text-cyan-300">{formData.period_duration}</div>
            <p className="text-[11px] text-slate-400">8 Regular Periods + 30 Mins Recess</p>
          </div>
        </div>
      </div>
    </div>
  );
}
