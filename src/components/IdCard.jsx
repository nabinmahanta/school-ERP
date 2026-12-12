import React from 'react';
import BarcodeGraphic from './BarcodeGraphic.jsx';
import { KALogo } from './Marksheet.jsx';
import { getCloudinaryPhotoUrl } from '../lib/cloudinaryStorage.js';

const SESSION = '2027-28';

const DESIGNS = {
  professional: {
    label: 'Professional',
    headerBg: 'linear-gradient(135deg, #0b2545 0%, #13315c 55%, #1b4a7a 100%)',
    headerSolid: '#0b2545',
    headerText: '#ffffff',
    headerMuted: 'rgba(255,255,255,0.76)',
    accent: '#c9a24d',
    accentText: '#0b2545',
    cardBg: '#ffffff',
    bodyBg: '#ffffff',
    text: '#0b2545',
    muted: 'rgba(11,37,69,0.48)',
    border: '#dbe4ef',
    footerBg: '#0b2545',
    footerText: '#ffffff',
    panelBg: '#eef4fb',
    photoBorder: '#c9a24d',
    logoBorder: 'rgba(255,255,255,0.35)',
  },
  classic: {
    label: 'Classic B&W',
    headerBg: '#000000',
    headerSolid: '#000000',
    headerText: '#ffffff',
    headerMuted: 'rgba(255,255,255,0.68)',
    accent: '#000000',
    accentText: '#ffffff',
    cardBg: '#ffffff',
    bodyBg: '#ffffff',
    text: '#000000',
    muted: 'rgba(0,0,0,0.45)',
    border: '#000000',
    footerBg: '#ffffff',
    footerText: '#000000',
    panelBg: '#f1f5f9',
    photoBorder: '#000000',
    logoBorder: 'rgba(0,0,0,0.12)',
  },
  modern: {
    label: 'Modern Indigo',
    headerBg: 'linear-gradient(120deg, #1e1b4b 0%, #4338ca 55%, #6366f1 100%)',
    headerSolid: '#1e1b4b',
    headerText: '#ffffff',
    headerMuted: 'rgba(255,255,255,0.72)',
    accent: '#6366f1',
    accentText: '#ffffff',
    cardBg: '#ffffff',
    bodyBg: '#ffffff',
    text: '#0f172a',
    muted: 'rgba(15,23,42,0.48)',
    border: '#c7d2fe',
    footerBg: '#eef2ff',
    footerText: '#1e1b4b',
    panelBg: '#eef2ff',
    photoBorder: '#6366f1',
    logoBorder: 'rgba(99,102,241,0.25)',
  },
  elegant: {
    label: 'Elegant Navy & Gold',
    headerBg: '#0b1f3a',
    headerSolid: '#0b1f3a',
    headerText: '#ffffff',
    headerMuted: 'rgba(255,255,255,0.7)',
    accent: '#c8a24a',
    accentText: '#0b1f3a',
    cardBg: '#fffdf7',
    bodyBg: '#fffdf7',
    text: '#0b1f3a',
    muted: 'rgba(11,31,58,0.5)',
    border: '#e6d8b5',
    footerBg: '#0b1f3a',
    footerText: '#ffffff',
    panelBg: '#f6efdf',
    photoBorder: '#c8a24a',
    logoBorder: 'rgba(200,162,74,0.5)',
  },
  minimal: {
    label: 'Minimal Light',
    headerBg: '#ffffff',
    headerSolid: '#ffffff',
    headerText: '#0f172a',
    headerMuted: 'rgba(15,23,42,0.55)',
    accent: '#0f172a',
    accentText: '#ffffff',
    cardBg: '#ffffff',
    bodyBg: '#ffffff',
    text: '#0f172a',
    muted: 'rgba(15,23,42,0.45)',
    border: '#e2e8f0',
    footerBg: '#f8fafc',
    footerText: '#0f172a',
    panelBg: '#f1f5f9',
    photoBorder: '#94a3b8',
    logoBorder: 'rgba(148,163,184,0.6)',
  },
};

function Field({ label, value, theme, mono = false }) {
  return (
    <div
      className="min-w-0 rounded-[0.8mm] px-[1.3mm] py-[0.8mm] overflow-hidden"
      style={{ backgroundColor: theme.panelBg }}
    >
      <div
        className="text-[5px] font-bold uppercase tracking-[0.1em] leading-none whitespace-nowrap truncate"
        style={{ color: theme.muted }}
      >
        {label}
      </div>
      <div
        className={`text-[7.8px] font-bold leading-tight mt-[0.4mm] whitespace-nowrap truncate ${mono ? 'font-mono' : ''}`}
        style={{ color: theme.text }}
      >
        {value || '-'}
      </div>
    </div>
  );
}

export default function IdCard({ student, schoolProfile, design = 'professional', type = 'student' }) {
  const isTeacher = type === 'teacher' || !!student.designation;
  const theme = DESIGNS[design] || DESIGNS.professional;
  const fullName = student.full_name || '';
  const initial = fullName.charAt(0) || '?';
  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase();

  // Dynamic font size based on name length to ensure longer names never cut off
  const nameLen = fullName.length;
  const nameFontSize =
    nameLen > 24
      ? 'text-[8px]'
      : nameLen > 18
      ? 'text-[9px]'
      : nameLen > 13
      ? 'text-[10px]'
      : 'text-[11.5px]';

  return (
    <div className="id-card-sheet">
      <div
        className="id-card relative w-[57.98mm] h-[89.6mm] overflow-hidden flex flex-col"
        style={{
          backgroundColor: theme.cardBg,
          color: theme.text,
          WebkitPrintColorAdjust: 'exact',
          printColorAdjust: 'exact'
        }}
      >
        <header
          className="relative shrink-0 overflow-hidden"
          style={{
            backgroundColor: theme.headerSolid || theme.footerBg || '#0b2545',
            backgroundImage: theme.headerBg,
            color: theme.headerText,
            WebkitPrintColorAdjust: 'exact',
            printColorAdjust: 'exact'
          }}
        >
          <div
            style={{
              position: 'absolute',
              right: '-7mm',
              top: '-9mm',
              width: '22mm',
              height: '22mm',
              borderRadius: '9999px',
              backgroundColor: 'rgba(255,255,255,0.07)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: '3mm',
              bottom: '-8mm',
              width: '15mm',
              height: '15mm',
              borderRadius: '9999px',
              backgroundColor: 'rgba(255,255,255,0.06)',
            }}
          />

          <div className="relative px-[5mm] pt-[5mm] pb-[2.2mm] flex items-center gap-[1.5mm]">
            <div
              className="w-[10mm] h-[10mm] rounded-[1.3mm] p-[0.8mm] flex items-center justify-center overflow-hidden shrink-0"
              style={{ backgroundColor: '#ffffff', border: `0.3mm solid ${theme.logoBorder}` }}
            >
              {schoolProfile.logo_url ? (
                <img src={schoolProfile.logo_url} alt="School Logo" className="w-full h-full object-contain" />
              ) : (
                <KALogo />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-black uppercase leading-[1.05] tracking-tighter">
                {schoolProfile.school_name}
              </div>
              <div className="text-[6.5px] font-semibold leading-tight mt-[0.7mm]" style={{ color: theme.headerMuted }}>
                {schoolProfile.address}
              </div>
              <div className="text-[6px] font-bold tracking-[0.06em] uppercase mt-[0.9mm]" style={{ color: theme.headerMuted }}>
                DISE: {schoolProfile.dise_no} • ESTD: 2017
              </div>
            </div>
          </div>
        </header>

        <div
          className="h-[1.2mm] shrink-0"
          style={{
            background: theme.accent,
            backgroundColor: theme.accent,
            WebkitPrintColorAdjust: 'exact',
            printColorAdjust: 'exact'
          }}
        />

        <div
          className="relative flex-1 min-h-0 px-[5mm] pt-[1.5mm] pb-[1.5mm] flex flex-col overflow-hidden"
          style={{ backgroundColor: theme.bodyBg }}
        >
          <div
            className="absolute select-none font-black pointer-events-none"
            style={{
              right: '-2mm',
              bottom: '1mm',
              fontSize: '26mm',
              lineHeight: 1,
              color: theme.text,
              opacity: 0.04,
            }}
          >
            {initials}
          </div>

          <div className="relative flex gap-[2.4mm]">
            <div
              className="w-[15.5mm] h-[18mm] rounded-[1.2mm] overflow-hidden shrink-0 flex items-center justify-center"
              style={{ backgroundColor: theme.panelBg, border: `0.5mm solid ${theme.photoBorder}` }}
            >
              {student.photo ? (
                <img
                  src={getCloudinaryPhotoUrl(student.photo, { width: 310, height: 360 })}
                  alt={fullName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl font-black select-none" style={{ color: theme.muted }}>
                  {initial}
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1 flex flex-col justify-center">
              <div className="text-[5px] font-bold uppercase tracking-[0.18em]" style={{ color: theme.muted }}>
                {isTeacher ? 'Faculty / Teacher' : 'Student Name'}
              </div>
              <div
                className={`${nameFontSize} font-black uppercase mt-[0.3mm] tracking-tight leading-[1.08]`}
                style={{
                  color: theme.text,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  wordBreak: 'break-word',
                  maxHeight: '6.8mm',
                }}
                title={fullName}
              >
                {fullName}
              </div>

              <div className="mt-[1mm] flex items-center gap-[0.8mm] flex-wrap">
                <span
                  className="px-[1.2mm] py-[0.4mm] rounded-[0.6mm] text-[5.8px] font-black uppercase tracking-wide truncate max-w-[26mm]"
                  style={{ backgroundColor: theme.accent, color: theme.accentText }}
                >
                  {isTeacher ? (student.designation || 'Teacher') : student.class_id}
                </span>
                <span className="text-[7px] font-bold truncate">
                  {isTeacher ? (student.subject ? `Dept: ${student.subject}` : 'Academic') : `Sec ${student.section}`}
                </span>
              </div>

              {isTeacher ? (
                <div className="mt-[1.2mm] flex items-center gap-[1mm] whitespace-nowrap">
                  <span className="text-[5.5px] font-bold uppercase tracking-wider" style={{ color: theme.muted }}>
                    Blood Group:
                  </span>
                  <span className="text-[8.5px] font-black text-rose-600">{student.blood_group || '—'}</span>
                </div>
              ) : (
                <div className="mt-[1.2mm] flex items-center gap-[1mm] whitespace-nowrap">
                  <span className="text-[5px] font-bold uppercase tracking-wider" style={{ color: theme.muted }}>
                    Roll
                  </span>
                  <span className="text-[8.5px] font-black">{student.roll_no}</span>
                  <span className="mx-[0.5mm] w-px h-[2.6mm]" style={{ backgroundColor: theme.border }} />
                  <span className="text-[5px] font-bold uppercase tracking-wider" style={{ color: theme.muted }}>
                    Blood
                  </span>
                  <span className="text-[8.5px] font-black">{student.blood_group || '—'}</span>
                </div>
              )}
            </div>
          </div>

          <div className="relative mt-[2mm] grid grid-cols-2 gap-[1.2mm]">
            <Field
              label={isTeacher ? 'Employee ID' : 'Registration No'}
              value={isTeacher ? (student.employee_id || student.id) : student.registration_id}
              theme={theme}
              mono={true}
            />
            <Field label="Date of Birth" value={student.dob} theme={theme} />
            <Field
              label={isTeacher ? 'Guardian / Father' : "Father's Name"}
              value={student.guardian_name || student.father_name}
              theme={theme}
            />
            <Field
              label={isTeacher ? 'Phone Number' : 'Student Phone'}
              value={student.phone || student.phone_no || student.mobile_no || student.contact || '-'}
              theme={theme}
            />
          </div>

          <div className="relative mt-[2mm] min-w-0 flex-1">
            <div className="text-[5px] font-bold uppercase tracking-[0.12em]" style={{ color: theme.muted }}>
              Residential Address
            </div>
            <div
              className="text-[7.5px] font-bold leading-[1.25] mt-[0.4mm]"
              style={{
                color: theme.text,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {student.address}
            </div>
          </div>
        </div>

        <div
          className="h-[0.8mm] shrink-0"
          style={{
            background: theme.accent,
            backgroundColor: theme.accent,
            WebkitPrintColorAdjust: 'exact',
            printColorAdjust: 'exact'
          }}
        />

        <footer
          className="relative shrink-0"
          style={{
            backgroundColor: theme.footerBg,
            color: theme.footerText,
            WebkitPrintColorAdjust: 'exact',
            printColorAdjust: 'exact'
          }}
        >
          <div className="px-[5mm] pt-[2mm] pb-[5mm] flex items-center justify-between gap-[1.5mm]">
            <div className="shrink-0">
              <div className="text-[5px] font-bold uppercase tracking-wider opacity-70">Session</div>
              <div className="text-[8.5px] font-black leading-tight">{SESSION}</div>
            </div>

            <div className="shrink-0 bg-white rounded-[0.8mm] px-[0.8mm] py-[0.4mm]">
              <BarcodeGraphic value={isTeacher ? (student.employee_id || student.id || '') : (student.registration_id || '')} />
            </div>

            <div className="text-center shrink-0">
              {schoolProfile.principal_signature_url ? (
                <img
                  src={schoolProfile.principal_signature_url}
                  alt="Principal Signature"
                  className="h-[6mm] mx-auto object-contain"
                />
              ) : (
                <div className="text-[6.5px] italic font-bold leading-none">{schoolProfile.principal_name}</div>
              )}
              <div
                className="border-t mt-[0.6mm] pt-[0.6mm] text-[4.5px] font-bold uppercase tracking-wide"
                style={{ borderColor: theme.footerText }}
              >
                Principal
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
