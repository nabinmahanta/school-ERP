import React from 'react';
import { Cake, Sparkles, Phone, User, Calendar, Award, Heart, Gift } from 'lucide-react';
import { KALogo } from './Marksheet.jsx';
import { getCloudinaryPhotoUrl } from '../lib/cloudinaryStorage.js';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function formatBirthdayDate(dobStr) {
  if (!dobStr) return { dayMonth: '—', fullDate: '—', age: null, monthNum: null };
  try {
    const parts = dobStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const monthIdx = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const currentYear = new Date().getFullYear();
      const age = currentYear - year;
      const daySuffix = (d) => {
        if (d >= 11 && d <= 13) return 'th';
        switch (d % 10) {
          case 1: return 'st';
          case 2: return 'nd';
          case 3: return 'rd';
          default: return 'th';
        }
      };
      return {
        dayMonth: `${day}${daySuffix(day)} ${MONTH_NAMES[monthIdx]}`,
        fullDate: `${day} ${MONTH_NAMES[monthIdx]}, ${year}`,
        age,
        monthNum: parts[1]
      };
    }
  } catch {
    // fallback
  }
  return { dayMonth: dobStr, fullDate: dobStr, age: null, monthNum: null };
}

export default function BirthdayCard({ person, schoolProfile, type = 'student' }) {
  const isTeacher = type === 'teacher' || !!person.designation;
  const initial = (person.full_name || '?').charAt(0);
  const birthInfo = formatBirthdayDate(person.dob);
  const guardian = person.guardian_name || person.father_name || person.mother_name || '—';
  const phone = person.mobile_no || person.phone || '—';

  return (
    <div className="birthday-card-sheet print:break-inside-avoid print:page-break-inside-avoid">
      <div className="birthday-card-printable relative w-full max-w-[640px] bg-gradient-to-b from-amber-50/80 via-white to-orange-50/70 border-2 sm:border-3 border-amber-300 print:border-4 print:border-amber-400 rounded-3xl p-8 sm:p-10 print:p-12 shadow-xl overflow-hidden flex flex-col justify-between text-slate-800 transition hover:shadow-2xl">
        
        {/* Decorative Blurred Glow Orbs */}
        <div className="absolute -top-12 -right-12 w-36 h-36 bg-gradient-to-br from-amber-300/30 to-pink-400/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -top-12 -left-12 w-36 h-36 bg-gradient-to-br from-indigo-300/30 to-cyan-400/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-44 h-44 bg-gradient-to-br from-rose-300/20 to-amber-300/20 rounded-full blur-2xl pointer-events-none" />

        {/* Card Header: School Logo & Identity */}
        <div className="relative z-10 flex items-center justify-between pb-5 border-b-2 border-amber-200/90 gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 sm:w-14 sm:h-14 print:w-16 print:h-16 rounded-2xl bg-white p-1.5 border border-amber-300 shadow-sm flex items-center justify-center shrink-0">
              {schoolProfile.logo_url ? (
                <img src={schoolProfile.logo_url} alt="School Logo" className="w-full h-full object-contain" />
              ) : (
                <KALogo />
              )}
            </div>
            <div>
              <div className="text-sm sm:text-base print:text-xl font-black uppercase text-slate-950 tracking-tight leading-tight">
                {schoolProfile.school_name}
              </div>
              <div className="text-[10px] sm:text-xs text-slate-600 font-semibold mt-0.5">
                {schoolProfile.address}
              </div>
              <div className="text-[9px] sm:text-[10px] font-bold tracking-wider text-amber-800 uppercase mt-0.5">
                DISE: {schoolProfile.dise_no} • Estd: 2017
              </div>
            </div>
          </div>
          <span className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-600 text-white text-[10px] sm:text-xs font-black uppercase tracking-wider shadow">
            <Cake className="w-3.5 h-3.5" /> Birthday Card
          </span>
        </div>

        {/* Happy Birthday Banner Typography */}
        <div className="relative z-10 text-center my-5 sm:my-7 print:my-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[10px] sm:text-xs font-black tracking-widest uppercase shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            Official Birthday Honors & Greetings
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <h2 className="text-3xl sm:text-4xl print:text-5xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-rose-600 via-amber-600 to-indigo-700 mt-2 uppercase font-serif drop-shadow-sm">
            Happy Birthday!
          </h2>
          <p className="text-xs sm:text-sm print:text-base font-medium text-slate-600 italic mt-1">
            May your special day be filled with happiness, good health, and memorable moments!
          </p>
        </div>

        {/* Main Body: Photo & Essential Profile Details */}
        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-7 bg-white/95 border-2 border-amber-200/90 rounded-3xl p-6 sm:p-8 print:p-9 shadow-inner">
          
          {/* Photo Container */}
          <div className="relative shrink-0">
            <div className="w-24 h-24 sm:w-32 sm:h-32 print:w-36 print:h-36 rounded-3xl p-1.5 bg-gradient-to-tr from-amber-400 via-rose-400 to-indigo-500 shadow-md flex items-center justify-center overflow-hidden">
              {person.photo ? (
                <img
                  src={getCloudinaryPhotoUrl(person.photo, { width: 400, height: 400 })}
                  alt={person.full_name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-2xl"
                />
              ) : (
                <div className="w-full h-full bg-slate-100 rounded-2xl flex items-center justify-center text-4xl font-black text-slate-400">
                  {initial}
                </div>
              )}
            </div>
            <div className="absolute -bottom-2 -right-1 bg-rose-500 text-white p-1.5 rounded-full shadow border-2 border-white">
              <Heart className="w-4 h-4 fill-current" />
            </div>
          </div>

          {/* Person Details Details */}
          <div className="flex-1 min-w-0 text-center sm:text-left space-y-2 w-full">
            <div>
              <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-700">
                {isTeacher ? 'Honorable Faculty Member' : 'Student Name'}
              </div>
              <h3 className="text-lg sm:text-2xl print:text-3xl font-black text-slate-950 leading-snug">
                {person.full_name}
              </h3>
            </div>

            {/* Class / Designation Badge */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5">
              {isTeacher ? (
                <>
                  <span className="px-3 py-1 rounded-xl bg-indigo-100 text-indigo-950 text-xs sm:text-sm font-black border border-indigo-200">
                    {person.designation || 'Teacher'}
                  </span>
                  {person.subject && (
                    <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold">
                      Department: {person.subject}
                    </span>
                  )}
                </>
              ) : (
                <>
                  <span className="px-3.5 py-1 rounded-xl bg-indigo-600 text-white text-xs sm:text-sm font-black uppercase tracking-wide shadow-sm">
                    {person.class_id}
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold">
                    Section &apos;{person.section}&apos; • Roll No: {person.roll_no}
                  </span>
                </>
              )}
            </div>

            {/* Information: Guardian, Mobile, Date of Birth */}
            <div className="flex flex-col gap-2 pt-2 text-xs sm:text-sm">
              <div className="flex items-center gap-2 text-slate-700 flex-wrap">
                <div className="flex items-center gap-1.5 shrink-0">
                  <User className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="font-semibold text-slate-500">{isTeacher ? 'Guardian / Spouse:' : 'Guardian:'}</span>
                </div>
                <span className="font-bold text-slate-900 break-words">{guardian}</span>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                <div className="flex items-center gap-1.5 text-slate-700 shrink-0">
                  <Phone className="w-4 h-4 text-teal-600 shrink-0" />
                  <span className="font-semibold text-slate-500">Mobile:</span>
                  <span className="font-mono font-bold text-slate-950 whitespace-nowrap">
                    {phone.startsWith('+') ? phone : `+91 ${phone}`}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-slate-700 shrink-0">
                  <Calendar className="w-4 h-4 text-rose-500 shrink-0" />
                  <span className="font-semibold text-slate-500">Date of Birth:</span>
                  <span className="font-bold text-slate-950 whitespace-nowrap">{birthInfo.fullDate}</span>
                </div>
              </div>

              <div className="pt-0.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-[10px] sm:text-xs font-black uppercase whitespace-nowrap shadow-xs">
                  🎂 Birthday: {birthInfo.dayMonth}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Inspiring Birthday Message Quote */}
        <div className="relative z-10 bg-amber-100/70 border border-amber-300 rounded-2xl p-5 sm:p-6 my-5 sm:my-6 print:my-7 text-center">
          <p className="text-xs sm:text-sm print:text-base font-semibold text-amber-950 leading-relaxed italic">
            &ldquo;May your special day bring you abundant happiness, great wisdom, sound health, and triumphant success in all your goals. Keep shining and inspiring everyone around you!&rdquo;
          </p>
          <div className="mt-2 text-[10px] sm:text-xs font-bold text-amber-800 uppercase tracking-widest flex items-center justify-center gap-1.5">
            <Gift className="w-3.5 h-3.5" /> Best Wishes from Karchadanga Kalachand Academy
          </div>
        </div>

        {/* Card Footer: Academic Year, Seal & Principal Signature */}
        <div className="relative z-10 pt-4 border-t-2 border-amber-200/90 flex items-center justify-between text-xs sm:text-sm">
          <div className="text-left">
            <div className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider">Academic Session</div>
            <div className="text-xs sm:text-sm font-black text-slate-900">2027-28</div>
          </div>

          <div className="text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] sm:text-xs font-extrabold">
              <Award className="w-4 h-4 text-amber-600" /> Official Greeting
            </div>
          </div>

          <div className="text-right min-w-[130px] flex flex-col items-end">
            <div className="h-14 sm:h-16 print:h-20 flex items-end justify-end mb-1">
              {schoolProfile.principal_signature_url ? (
                <img
                  src={schoolProfile.principal_signature_url}
                  alt="Principal Signature"
                  className="max-h-14 sm:max-h-16 print:max-h-20 max-w-[65mm] object-contain ml-auto"
                />
              ) : (
                <div className="text-base sm:text-lg font-serif font-bold italic text-slate-900 leading-tight">
                  {schoolProfile.principal_name}
                </div>
              )}
            </div>
            <div className="text-[10px] sm:text-xs font-bold text-slate-600 uppercase tracking-wide border-t-2 border-slate-400 w-full text-right pt-1">
              Principal Signature
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
