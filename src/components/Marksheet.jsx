import React, { useEffect, useId, useState } from 'react';

export function BadgeLogo() {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const badgeTextArcId = `badgeTextArc-${uid}`;
  const ribbonTextArcId = `ribbonTextArc-${uid}`;
  const innerWhiteClipId = `innerWhiteClip-${uid}`;

  return (
    <svg viewBox="0 0 240 230" className="w-full h-full drop-shadow-sm">
      <defs>
        <path id={badgeTextArcId} d="M 38,144 A 86,86 0 1,1 202,144" />
        <path id={ribbonTextArcId} d="M 45,192 Q 120,165 195,192" />
        <clipPath id={innerWhiteClipId}>
          <circle cx="120" cy="112" r="62" />
        </clipPath>
      </defs>

      <path d="M 28,158 L 2,175 L 8,224 L 46,200 Z" fill="#46221f" />
      <path d="M 212,158 L 238,175 L 232,224 L 194,200 Z" fill="#46221f" />
      <circle cx="120" cy="112" r="106" fill="#181415" />
      <circle cx="120" cy="112" r="101" fill="#1d186d" />
      <circle cx="120" cy="112" r="73" fill="#00923f" />
      <circle cx="120" cy="112" r="62" fill="#ffffff" />

      <text fill="#ffffff" fontFamily="Georgia, 'Times New Roman', serif" fontSize="15.5" fontWeight="900" letterSpacing="0.6">
        <textPath href={`#${badgeTextArcId}`} startOffset="50%" textAnchor="middle">
          ★ KALACHAND ACADEMY ★ KARCHADANGA ★ DOHIL ★
        </textPath>
      </text>

      <g clipPath={`url(#${innerWhiteClipId})`}>
        <ellipse cx="120" cy="158" rx="48" ry="8" fill="#e2e8f0" />

        <ellipse cx="86" cy="147" rx="19" ry="8" fill="#1e3a5f" />
        <ellipse cx="110" cy="147" rx="17" ry="8" fill="#234876" />
        <ellipse cx="90" cy="152" rx="7" ry="4" fill="#f59e0b" />
        <path d="M 73,138 C 72,115 85,107 98,107 C 111,107 121,115 122,138 Z" fill="#1d6fa5" />
        <path d="M 90,108 Q 98,115 106,108" fill="none" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" />
        <circle cx="79" cy="95" r="5" fill="#f4b393" />
        <circle cx="99" cy="92" r="20" fill="#fbd0b7" />
        <ellipse cx="89" cy="99" rx="3.5" ry="2" fill="#f87171" opacity="0.45" />
        <ellipse cx="110" cy="99" rx="3.5" ry="2" fill="#f87171" opacity="0.45" />
        <ellipse cx="92" cy="93" rx="4.2" ry="5" fill="#ffffff" />
        <circle cx="93" cy="93" r="3.2" fill="#1f2937" />
        <circle cx="92" cy="91.5" r="1.2" fill="#ffffff" />
        <ellipse cx="107" cy="93" rx="4.2" ry="5" fill="#ffffff" />
        <circle cx="106" cy="93" r="3.2" fill="#1f2937" />
        <circle cx="105" cy="91.5" r="1.2" fill="#ffffff" />
        <path d="M 87,86 Q 92,83 96,86" fill="none" stroke="#1f2937" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M 103,86 Q 107,83 112,86" fill="none" stroke="#1f2937" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M 96,102 Q 100,105 104,102" fill="none" stroke="#9a3412" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M 77,92 C 74,74 88,63 102,65 C 115,64 124,74 120,89 C 116,82 112,85 108,82 C 103,86 97,81 92,85 C 86,81 82,86 77,92 Z" fill="#1e242b" />
        <path d="M 84,72 Q 98,67 112,74" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round" />

        <path d="M 148,74 C 165,68 174,88 168,108 C 173,118 169,132 162,138 C 156,125 157,105 148,74 Z" fill="#b45309" />
        <path d="M 148,78 C 160,76 165,95 161,118" fill="none" stroke="#f59e0b" strokeWidth="2" opacity="0.6" />
        <path d="M 124,148 C 125,118 134,110 144,110 C 156,110 164,122 167,152 Z" fill="#f59e0b" />
        <path d="M 128,148 Q 145,136 164,148" fill="none" stroke="#d97706" strokeWidth="2" />
        <circle cx="158" cy="99" r="4.5" fill="#f4b393" />
        <circle cx="141" cy="96" r="18.5" fill="#fbd0b7" />
        <ellipse cx="131" cy="103" rx="3.5" ry="2" fill="#f87171" opacity="0.45" />
        <ellipse cx="149" cy="103" rx="3.5" ry="2" fill="#f87171" opacity="0.45" />
        <ellipse cx="133" cy="97" rx="4" ry="4.8" fill="#ffffff" />
        <circle cx="134" cy="97" r="3" fill="#1f2937" />
        <circle cx="133" cy="95.5" r="1.1" fill="#ffffff" />
        <ellipse cx="147" cy="97" rx="4" ry="4.8" fill="#ffffff" />
        <circle cx="146" cy="97" r="3" fill="#1f2937" />
        <circle cx="145" cy="95.5" r="1.1" fill="#ffffff" />
        <path d="M 137,105 Q 140,108 143,105 Z" fill="#be123c" />
        <path d="M 122,95 C 121,78 135,70 149,73 C 159,75 163,85 159,96 C 155,87 148,83 141,88 C 134,82 127,87 122,95 Z" fill="#451a03" />
        <path d="M 128,79 Q 141,74 153,82" fill="none" stroke="#92400e" strokeWidth="2" strokeLinecap="round" />

        <path d="M 92,118 L 120,127 L 148,118 L 146,136 L 120,144 L 94,136 Z" fill="#fef3c7" stroke="#d97706" strokeWidth="1" />
        <path d="M 90,121 L 120,130 L 150,121 L 147,140 L 120,148 L 93,140 Z" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
        <line x1="120" y1="127" x2="120" y2="148" stroke="#78350f" strokeWidth="2.5" />
        <circle cx="91" cy="131" r="4.5" fill="#fbd0b7" />
        <circle cx="149" cy="131" r="4.5" fill="#fbd0b7" />
      </g>

      <path d="M 35,174 Q 120,132 205,174 L 191,210 Q 120,172 49,210 Z" fill="#46221f" stroke="#ffffff" strokeWidth="2.5" />
      <text fill="#ffffff" fontFamily="'Inter', Arial, sans-serif" fontSize="22" fontWeight="800" letterSpacing="1.2">
        <textPath href={`#${ribbonTextArcId}`} startOffset="50%" textAnchor="middle">
          CHILD IS GOD
        </textPath>
      </text>
    </svg>
  );
}

export function KALogo() {
  return (
    <svg viewBox="10 20 240 200" className="w-full h-full drop-shadow-sm">
      <path d="M 42,175 A 94,94 0 1,1 218,175" fill="none" stroke="#0b131a" strokeWidth="12" strokeLinecap="round" />
      <g fill="#0b131a">
        <polygon points="88,97 60,92 85,105" />
        <polygon points="93,88 68,72 88,95" />
        <polygon points="101,81 82,55 96,87" />
        <polygon points="111,76 99,43 105,80" />
        <polygon points="121,74 117,38 115,76" />
        <polygon points="131,75 135,38 125,75" />
        <polygon points="141,78 153,44 135,76" />
        <polygon points="151,83 170,56 145,80" />
        <polygon points="159,90 185,73 154,86" />
        <polygon points="165,98 193,93 161,93" />
      </g>

      <path d="M 94,132 Q 76,120 75,103" fill="none" stroke="#f3bfa7" strokeWidth="9" strokeLinecap="round" />
      <circle cx="75" cy="101" r="5.5" fill="#f3bfa7" />
      <path d="M 88,125 L 106,125 L 106,158 L 95,158 L 95,137 L 86,137 Z" fill="#bae6fd" />
      <ellipse cx="109" cy="109" rx="17" ry="15" fill="#f3bfa7" />
      <path d="M 93,103 C 91,92 108,88 120,90 C 123,89 125,86 125,86 C 126,94 122,101 112,101 L 94,101 Z" fill="#090d11" />
      <ellipse cx="92" cy="108" rx="3.5" ry="6" fill="#090d11" />

      <path d="M 166,132 Q 184,120 185,103" fill="none" stroke="#f3bfa7" strokeWidth="9" strokeLinecap="round" />
      <circle cx="185" cy="101" r="5.5" fill="#f3bfa7" />
      <path d="M 172,125 L 154,125 L 154,158 L 165,158 L 165,137 L 174,137 Z" fill="#38bdf8" />
      <ellipse cx="151" cy="109" rx="17" ry="15" fill="#f3bfa7" />
      <path d="M 137,99 C 145,90 165,92 169,107 C 170,112 168,116 165,116 C 164,106 154,97 137,99 Z" fill="#090d11" />
      <ellipse cx="175" cy="96" rx="5" ry="3.5" fill="#090d11" />

      <polygon points="101,118 130,132 130,178 101,169" fill="#f59e0b" stroke="#1e293b" strokeWidth="1.5" />
      <polygon points="130,132 159,118 159,169 130,178" fill="#16f529" stroke="#1e293b" strokeWidth="1.5" />
      <line x1="130" y1="131" x2="130" y2="178" stroke="#090d11" strokeWidth="2.5" />
      <text x="115" y="162" fontFamily="'Inter', sans-serif" fontSize="34" fontWeight="900" fill="#090d11" textAnchor="middle">K</text>
      <text x="145" y="163" fontFamily="'Inter', sans-serif" fontSize="34" fontWeight="900" fill="#090d11" textAnchor="middle">A</text>

      <path d="M 22,191 C 75,162 115,176 142,180 C 175,184 205,182 228,173 C 205,190 175,193 136,186 C 95,178 58,174 22,191 Z" fill="#0b131a" />
      <text x="130" y="213" fontFamily="'Monoton', 'Courier New', monospace" fontSize="16" fontWeight="400" fill="#111827" textAnchor="middle" letterSpacing="0.5">
        KALACHAND ACADEMY
      </text>
    </svg>
  );
}

const SUBJECT_DEFS = [
  { subjectId: 'sub-ben', name: 'BENGALI', height: 'h-[27px]', defaultFull: 50 },
  { subjectId: 'sub-eng', name: 'ENGLISH', height: 'h-[27px]', defaultFull: 50 },
  { subjectId: 'sub-mat', name: 'MATHEMATICS', height: 'h-[27px]', defaultFull: 50 },
  { subjectId: 'sub-evs', name: 'E.V.S', height: 'h-[27px]', defaultFull: 50 },
  { subjectId: 'sub-gk', name: 'G.K.', height: 'h-[27px]', defaultFull: 50 },
  { subjectId: 'sub-his', name: 'HISTORY', height: 'h-[26px]', defaultFull: 50 },
  { subjectId: 'sub-geo', name: 'GEOGRAPHY', height: 'h-[26px]', defaultFull: 50 },
  { subjectId: 'sub-sci', name: 'SCIENCE', height: 'h-[26px]', defaultFull: 50 },
  { subjectId: 'sub-spk', name: 'SPOKEN ENGLISH', height: 'h-[27px]', defaultFull: 25 },
  { subjectId: 'sub-rea', name: 'REASONING', height: 'h-[27px]', defaultFull: 25 },
  { subjectId: 'sub-com', name: 'COMPUTER', height: 'h-[26px]', defaultFull: 50 },
  { subjectId: 'sub-art', name: 'ART & CRAFTING', height: 'h-[27px]', defaultFull: 50 },
  {
    subjectId: 'sub-pe',
    name: (
      <>
        PHY. EDUCATION /<br />YOGA
      </>
    ),
    height: 'h-[28px]',
    subjectClassName: 'subject-cell leading-tight',
    defaultFull: 25
  },
  {
    subjectId: 'sub-we',
    name: (
      <>
        WORK EDUCATION /<br />SCIENCE PROJECT
      </>
    ),
    height: 'h-[28px]',
    subjectClassName: 'subject-cell leading-tight',
    defaultFull: 25
  },
  { subjectId: 'sub-hin', name: 'HINDI / SANSKRIT', height: 'h-[26px]', defaultFull: 50 },
  { subjectId: 'sub-hw', name: 'HANDWRITING', height: 'h-[28px]', defaultFull: 25 }
];

const EXAM_SLOT_MATCHERS = [
  /first\s*unit|1st\s*unit|unit[\s\-_]*1\b|unit[\s\-_]*i\b|1st\s*eval/i,
  /first\s*sem|1st\s*sem|sem[\s\-_]*1\b|semester[\s\-_]*1\b|half[\s\-]*yearly|mid[\s\-]*term/i,
  /2nd\s*unit|second\s*unit|final\s*unit|unit[\s\-_]*2\b|unit[\s\-_]*ii\b|3rd\s*unit|third\s*unit|2nd\s*eval/i,
  /final\s*sem|2nd\s*sem|second\s*sem|sem[\s\-_]*2\b|semester[\s\-_]*2\b|annual|final\s*exam/i
];

function findExamForSlot(exams, classId, slotIndex) {
  const matcher = EXAM_SLOT_MATCHERS[slotIndex];
  if (!matcher || !Array.isArray(exams)) return null;
  const matching = exams.filter((ex) => {
    const title = String(ex?.exam_name || '');
    const classMatches = ex?.class_id === classId || ex?.class_id === 'All Class' || !ex?.class_id;
    return classMatches && matcher.test(title);
  });
  if (!matching.length) return null;
  return matching.find((ex) => ex.class_id === classId) || matching[0];
}

function formatOrdinal(num) {
  if (!num || num < 1) return '';
  const mod100 = num % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${num}th`;
  switch (num % 10) {
    case 1: return `${num}st`;
    case 2: return `${num}nd`;
    case 3: return `${num}rd`;
    default: return `${num}th`;
  }
}

function getGradeInfo(pct) {
  if (pct === null || pct === undefined || Number.isNaN(pct)) return { grade: '', remark: '' };
  if (pct >= 90) return { grade: 'AA', remark: 'Outstanding' };
  if (pct >= 80) return { grade: 'A+', remark: 'Excellent' };
  if (pct >= 60) return { grade: 'A', remark: 'Very Good' };
  if (pct >= 45) return { grade: 'B+', remark: 'Good' };
  if (pct >= 35) return { grade: 'B', remark: 'Satisfactory' };
  if (pct >= 25) return { grade: 'C', remark: 'Marginal' };
  return { grade: 'D', remark: 'Disqualified' };
}

function getCellClassName(row, groupIndex, cellIndex) {
  if (row.name === 'TOTAL') {
    return groupIndex < 3 && (cellIndex === 0 || cellIndex === 3 || cellIndex === 4)
      ? 'handwritten text-[16px]'
      : '';
  }

  if (row.name === 'PERCENTAGE') {
    if (cellIndex === 0) return 'handwritten text-[13.5px]';
    if (cellIndex === 3 || cellIndex === 4) return 'handwritten text-[12px] tracking-tighter';
    return '';
  }

  if (
    (row.name === 'E.V.S' && groupIndex === 1 && cellIndex === 4) ||
    (row.name === 'SPOKEN ENGLISH' && groupIndex === 1 && cellIndex === 4) ||
    (row.name === 'HANDWRITING' && groupIndex === 0 && cellIndex === 4)
  ) {
    return 'handwritten text-[15px]';
  }

  return 'handwritten';
}

function MarksheetPaper({
  student,
  students = [],
  exams = [],
  marks = [],
  attendanceList = [],
  logoPreset,
  leftLogo,
  rightLogo,
  schoolLogo,
  signature,
  isEditable
}) {
  const classLabel = String(student?.class_id || '').replace(/^Class\s+/i, '');
  const section = student?.section || '';
  const rollNo = student?.roll_no || '';
  const studentName = student?.full_name || '';

  const classStudents = students.filter((s) => s.class_id === student?.class_id);
  const classStudentIds = new Set(classStudents.map((s) => s.id));
  const slotExams = [0, 1, 2, 3].map((slotIndex) => findExamForSlot(exams, student?.class_id, slotIndex));

  const subjectRowsWithData = SUBJECT_DEFS.map((sub) => {
    const groups = slotExams.map((exam) => {
      if (!exam) return ['', '', '', '', ''];
      const examSub = (exam.subjects || []).find((s) => s.id === sub.subjectId);
      if (examSub && examSub.enabled === false) return ['', '', '', '', ''];

      const fullMarks = Number(examSub?.fullMarks ?? sub.defaultFull ?? 0);
      const studentMark = marks.find(
        (m) => m.student_id === student?.id && m.exam_id === exam.id && m.subject_id === sub.subjectId
      );

      const classMarksForSub = marks.filter(
        (m) => classStudentIds.has(m.student_id) && m.exam_id === exam.id && m.subject_id === sub.subjectId
      );
      const highestScore = classMarksForSub.length
        ? Math.max(
            ...classMarksForSub.map(
              (m) => (Number(m.theory_marks_obtained) || 0) + (Number(m.practical_marks_obtained) || 0)
            )
          )
        : null;

      if (!studentMark) {
        return [fullMarks ? String(fullMarks) : '', '', '', '', highestScore !== null ? String(highestScore) : ''];
      }

      const written = Number(studentMark.theory_marks_obtained) || 0;
      const oral = Number(studentMark.practical_marks_obtained) || 0;
      const total = written + oral;

      return [
        fullMarks ? String(fullMarks) : '',
        String(written),
        String(oral),
        String(total),
        highestScore !== null ? String(highestScore) : ''
      ];
    });
    return { ...sub, groups };
  });

  const slotTotals = [0, 1, 2, 3].map((slotIdx) => {
    let fullSum = 0;
    let obtainedSum = 0;
    let highestSum = 0;
    let hasObtained = false;
    let hasHighest = false;

    subjectRowsWithData.forEach((row) => {
      const g = row.groups[slotIdx];
      const f = Number(g[0]);
      if (g[0] !== '' && !Number.isNaN(f)) fullSum += f;
      if (g[3] !== '') {
        const o = Number(g[3]);
        if (!Number.isNaN(o)) {
          obtainedSum += o;
          hasObtained = true;
        }
      }
      if (g[4] !== '') {
        const h = Number(g[4]);
        if (!Number.isNaN(h)) {
          highestSum += h;
          hasHighest = true;
        }
      }
    });

    const pct = fullSum > 0 && hasObtained ? (obtainedSum / fullSum) * 100 : null;
    const highestPct = fullSum > 0 && hasHighest ? (highestSum / fullSum) * 100 : null;
    return {
      fullSum,
      obtainedSum,
      highestSum,
      hasObtained,
      hasHighest,
      pct,
      highestPct
    };
  });

  const slotPositions = slotExams.map((exam) => {
    if (!exam) return '';
    const totalsByStudent = classStudents
      .map((s) => {
        const stuMarks = marks.filter((m) => m.student_id === s.id && m.exam_id === exam.id);
        if (!stuMarks.length) return null;
        const total = stuMarks.reduce(
          (acc, m) => acc + (Number(m.theory_marks_obtained) || 0) + (Number(m.practical_marks_obtained) || 0),
          0
        );
        return { id: s.id, total };
      })
      .filter(Boolean)
      .sort((a, b) => b.total - a.total);
    const idx = totalsByStudent.findIndex((entry) => entry.id === student?.id);
    return idx >= 0 ? formatOrdinal(idx + 1) : '';
  });

  const grandFull = slotTotals.reduce((acc, s) => acc + (s.hasObtained ? s.fullSum : 0), 0);
  const grandObtained = slotTotals.reduce((acc, s) => acc + (s.hasObtained ? s.obtainedSum : 0), 0);
  const grandPct = grandFull > 0 ? (grandObtained / grandFull) * 100 : null;
  const grandGradeInfo = getGradeInfo(grandPct);

  const studentAttendance = attendanceList.filter((a) => a.student_id === student?.id);
  const totalWorkingDays = studentAttendance.length ? String(studentAttendance.length) : '';
  const totalPresentDays = studentAttendance.length
    ? String(studentAttendance.filter((a) => a.status === 'Present').length)
    : '';

  const computedRows = [
    ...subjectRowsWithData,
    {
      name: 'TOTAL',
      height: 'h-[28px]',
      groups: slotTotals.map((s) => [
        s.fullSum ? String(s.fullSum) : '',
        '',
        '',
        s.hasObtained ? String(s.obtainedSum) : '',
        s.hasHighest ? String(s.highestSum) : ''
      ])
    },
    {
      name: 'PERCENTAGE',
      height: 'h-[28px]',
      groups: slotTotals.map((s) => [
        s.fullSum ? '100%' : '',
        '',
        '',
        s.pct !== null ? `${s.pct.toFixed(2)}%` : '',
        s.highestPct !== null ? `${s.highestPct.toFixed(2)}%` : ''
      ])
    }
  ];

  const cell = (value, className = 'handwritten', extraProps = {}) => (
    <td
      className={className}
      contentEditable={isEditable}
      suppressContentEditableWarning
      {...extraProps}
    >
      {value}
    </td>
  );

  const renderLogo = (side) => {
    const customLogo = side === 'left' ? leftLogo : rightLogo;
    if (customLogo) {
      return <img src={customLogo} alt={`${side} School Logo`} className="w-full h-full object-contain drop-shadow-sm" />;
    }
    if (side === 'left' && schoolLogo) {
      return <img src={schoolLogo} alt="School Logo" className="w-full h-full object-contain drop-shadow-sm" />;
    }
    if (logoPreset === 'badge') return <BadgeLogo />;
    if (logoPreset === 'ka') return <KALogo />;
    return side === 'left' ? <BadgeLogo /> : <KALogo />;
  };

  return (
    <div className="marksheet-sheet bg-[#fcfbf9] w-[1150px] min-w-[1150px] shadow-2xl border border-gray-300 p-8 pb-10 text-gray-900 relative select-text">
      <div className="relative flex items-start justify-between mb-3 px-6">
        <div className="w-24 h-24 flex-shrink-0 -mt-1 flex items-center justify-center">
          {renderLogo('left')}
        </div>

        <div className="flex-1 flex flex-col items-center text-center px-4">
          <div className="header-banner w-full max-w-[710px] py-1.5 px-6 shadow-sm border border-[#2c3859] mb-1.5">
            <h1 className="text-[22px] font-extrabold tracking-wider uppercase leading-tight">
              KARCHADANGA KALACHAND ACADEMY
            </h1>
          </div>

          <p className="text-[13.5px] font-bold tracking-wide text-gray-900 leading-snug">
            KARCHADANGA, DOHIL, GAZOLE, MALDA, 732138
          </p>
          <p className="text-[13px] font-bold text-gray-900 leading-snug">
            ESTD – 2017
          </p>
          <p className="text-[14px] font-extrabold tracking-wide text-gray-900 mt-0.5 mb-2">
            PROGRESS REPORT FOR THE SESSION – 2026
          </p>

          <div className="w-full max-w-[760px] flex items-baseline justify-between text-[13.5px] font-bold text-gray-900 mt-1">
            <div className="flex items-baseline">
              <span>NAME OF THE STUDENT</span>
              <span
                className="inline-block border-b border-gray-800 w-[215px] text-left pl-3 handwritten text-[21px]"
                contentEditable={isEditable}
                suppressContentEditableWarning
              >
                {studentName}
              </span>
            </div>
            <div className="flex items-baseline">
              <span>CLASS</span>
              <span
                className="inline-block border-b border-gray-800 w-[55px] text-center handwritten text-[21px]"
                contentEditable={isEditable}
                suppressContentEditableWarning
              >
                {classLabel}
              </span>
            </div>
            <div className="flex items-baseline">
              <span>SEC</span>
              <span
                className="inline-block border-b border-gray-800 w-[50px] text-center handwritten text-[21px]"
                contentEditable={isEditable}
                suppressContentEditableWarning
              >
                {section}
              </span>
            </div>
            <div className="flex items-baseline">
              <span>ROLL NO</span>
              <span
                className="inline-block border-b border-gray-800 w-[55px] text-center handwritten text-[21px]"
                contentEditable={isEditable}
                suppressContentEditableWarning
              >
                {rollNo}
              </span>
            </div>
          </div>
        </div>

        <div className="w-24 h-24 flex-shrink-0 -mt-1 flex items-center justify-center">
          {renderLogo('right')}
        </div>
      </div>

      <div className="flex items-start gap-2.5">
        <div className="flex-1">
          <table className="report-table">
            <colgroup>
              <col className="w-[116px]" />
              <col className="w-[38px]" /><col className="w-[38px]" /><col className="w-[34px]" /><col className="w-[38px]" /><col className="w-[40px]" />
              <col className="w-[38px]" /><col className="w-[38px]" /><col className="w-[34px]" /><col className="w-[38px]" /><col className="w-[40px]" />
              <col className="w-[38px]" /><col className="w-[38px]" /><col className="w-[34px]" /><col className="w-[38px]" /><col className="w-[40px]" />
              <col className="w-[38px]" /><col className="w-[38px]" /><col className="w-[34px]" /><col className="w-[38px]" /><col className="w-[40px]" />
            </colgroup>
            <thead>
              <tr className="table-main-header text-[9.5px] font-bold tracking-wider uppercase h-[26px]">
                <th rowSpan="2" className="text-[9.5px]">SUBJECT</th>
                <th colSpan="5">FIRST UNIT</th>
                <th colSpan="5">FIRST SEMESTER</th>
                <th colSpan="5">FINAL UNIT</th>
                <th colSpan="5">FINAL SEMESTER</th>
              </tr>
              <tr className="table-sub-header text-[6.5px] font-bold leading-tight uppercase h-[26px]">
                <th>FULL<br />MARKS</th>
                <th>WRITTEN</th>
                <th>ORAL</th>
                <th>TOTAL</th>
                <th>HIGHES<br />T MARKS</th>
                <th>FULL<br />MARKS</th>
                <th>WRITTEN</th>
                <th>ORAL</th>
                <th>TOTAL</th>
                <th>HIGHEST<br />MARKS</th>
                <th>FULL<br />MARKS</th>
                <th>WRITTEN</th>
                <th>ORAL</th>
                <th>TOTAL</th>
                <th>HIGHEST<br />MARKS</th>
                <th>FULL<br />MARKS</th>
                <th>WRITTEN</th>
                <th>ORAL</th>
                <th>TOTAL</th>
                <th>HIGHEST<br />MARKS</th>
              </tr>
            </thead>
            <tbody className="bg-white/90">
              {computedRows.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  className={`${row.height} ${row.name === 'TOTAL' || row.name === 'PERCENTAGE' ? 'print-fixed-row' : ''}`}
                >
                  <td className={row.subjectClassName || 'subject-cell'}>{row.name}</td>
                  {row.groups.flatMap((group, groupIndex) =>
                    group.map((value, cellIndex) =>
                      cell(value, getCellClassName(row, groupIndex, cellIndex), {
                        key: `${row.height}-${groupIndex}-${cellIndex}`
                      })
                    )
                  )}
                </tr>
              ))}

              <tr className="h-[34px] print-fixed-row">
                <td className="subject-cell leading-tight text-[8px]">SING. &amp; REMARKS OF<br />CLASS TEACHER</td>
                {[0, 1, 2, 3].map((slotIdx) => {
                  const info = getGradeInfo(slotTotals[slotIdx]?.pct);
                  return (
                    <td key={slotIdx} colSpan="5" className="px-2 relative" contentEditable={isEditable} suppressContentEditableWarning>
                      {info.grade ? (
                        <div className="flex items-center justify-end pr-2 handwritten">
                          <span className="text-[16px]">{info.grade} &nbsp;{info.remark}</span>
                        </div>
                      ) : null}
                    </td>
                  );
                })}
              </tr>

              <tr className="h-[32px] print-fixed-row">
                <td className="subject-cell leading-tight text-[8px]">SIGN OF THE<br />GUARDIAN</td>
                <td colSpan="5" contentEditable={isEditable} suppressContentEditableWarning></td>
                <td colSpan="5" contentEditable={isEditable} suppressContentEditableWarning></td>
                <td colSpan="5" contentEditable={isEditable} suppressContentEditableWarning></td>
                <td colSpan="5" contentEditable={isEditable} suppressContentEditableWarning></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="w-[155px] flex-shrink-0 flex flex-col gap-3">
          <table className="side-table text-[9.5px] bg-white/90">
            <thead>
              <tr className="bg-gray-100 font-bold text-gray-900">
                <th className="text-left">Scale</th>
                <th className="text-center">G</th>
                <th className="text-center">Remarks</th>
              </tr>
            </thead>
            <tbody className="font-medium text-gray-900">
              <tr>
                {cell(<>90-<br />100</>, 'text-center leading-tight')}
                {cell('AA', 'text-center font-semibold')}
                {cell('Outstanding', 'text-center')}
              </tr>
              <tr>
                {cell('80-89', 'text-center')}
                {cell('A+', 'text-center font-semibold')}
                {cell('Excellent', 'text-center')}
              </tr>
              <tr>
                {cell('60-79', 'text-center')}
                {cell('A', 'text-center font-semibold')}
                {cell('Very Good', 'text-center')}
              </tr>
              <tr>
                {cell('45-59', 'text-center')}
                {cell('B+', 'text-center font-semibold')}
                {cell('Good', 'text-center')}
              </tr>
              <tr>
                {cell('55-44', 'text-center')}
                {cell('B', 'text-center font-semibold')}
                {cell('Satisfactory', 'text-center')}
              </tr>
              <tr>
                {cell('25-34', 'text-center')}
                {cell('C', 'text-center font-semibold')}
                {cell('Marginal', 'text-center')}
              </tr>
              <tr>
                {cell('0-24', 'text-center')}
                {cell('D', 'text-center font-semibold')}
                {cell('Disqualified', 'text-center')}
              </tr>
            </tbody>
          </table>

          <table className="side-table grand-table bg-white/90">
            <thead>
              <tr>
                <th colSpan="3" className="text-[8.5px] font-bold text-center py-1 leading-tight">
                  GRAND PERCENTAGE,<br />GRADE &amp; POSITION
                </th>
              </tr>
              <tr className="bg-gray-100 text-gray-900">
                <th className="text-[6.5px] font-bold py-0.5">PERCENTAGE</th>
                <th className="text-[6.5px] font-bold py-0.5">GRADE</th>
                <th className="text-[6.5px] font-bold py-0.5">POSITION</th>
              </tr>
            </thead>
            <tbody>
              <tr className="h-[30px]">
                {cell(grandPct !== null ? `${grandPct.toFixed(1)}%` : '', 'w-1/3 handwritten text-center text-[13px]')}
                {cell(grandGradeInfo.grade, 'w-1/3 handwritten text-center text-[13px]')}
                {cell(slotPositions.find(Boolean) || '', 'w-1/3 handwritten text-center text-[13px]')}
              </tr>
            </tbody>
          </table>

          <table className="side-table bg-white/90 mt-1">
            <thead>
              <tr>
                <th colSpan="2" className="text-[9px] font-bold text-center py-1">ATTENDANCE</th>
              </tr>
            </thead>
            <tbody className="text-[7.5px] font-bold">
              <tr className="h-[26px]">
                <td className="text-left uppercase leading-tight w-[65%]">WORKING DAYS</td>
                {cell(totalWorkingDays, 'handwritten text-center text-[15px] w-[35%]')}
              </tr>
              <tr className="h-[26px]">
                <td className="text-left uppercase leading-tight w-[65%]">DAYS PRESENT</td>
                {cell(totalPresentDays, 'handwritten text-center text-[15px] w-[35%]')}
              </tr>
            </tbody>
          </table>

          <table className="side-table bg-white/90 mt-3">
            <thead>
              <tr>
                <th colSpan="2" className="text-[10.5px] font-bold text-center py-1.5">
                  POSITION IN CLASS
                </th>
              </tr>
            </thead>
            <tbody className="text-[9px] font-semibold">
              <tr className="h-[25px]">
                {cell('FIRST UNIT', 'text-left w-[58%]')}
                {cell(slotPositions[0], 'handwritten text-center text-[15px]')}
              </tr>
              <tr className="h-[28px]">
                {cell(<>FIRST<br />SEMESTER</>, 'text-left leading-tight')}
                {cell(slotPositions[1], 'handwritten text-center text-[15px]')}
              </tr>
              <tr className="h-[25px]">
                {cell('FINAL UNIT', 'text-left')}
                {cell(slotPositions[2], 'handwritten text-center text-[15px]')}
              </tr>
              <tr className="h-[28px]">
                {cell(<>FINAL<br />SEMESTER</>, 'text-left leading-tight')}
                {cell(slotPositions[3], 'handwritten text-center text-[15px]')}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8 pr-6 flex justify-end">
        <div className="text-center relative">
          {signature ? (
            <img
              src={signature}
              alt="Head Teacher Signature"
              className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 h-7 max-w-[160px] object-contain"
            />
          ) : null}
          <p className="text-[13px] font-extrabold tracking-wide text-gray-900 uppercase">
            SIGN OF HEAD TEACHER
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Marksheet({
  students = [],
  exams = [],
  marks = [],
  attendanceList = [],
  printMode = 'single',
  onPrintModeChange = () => {},
  selectedStudentId,
  onSelectStudent = () => {},
  selectedClass,
  onSelectClass = () => {},
  classLevels = [],
  schoolLogo = null,
  signature = null,
  onPrint = () => window.print()
}) {
  const [logoPreset, setLogoPreset] = useState('ka');
  const [leftLogo, setLeftLogo] = useState(null);
  const [rightLogo, setRightLogo] = useState(null);
  const [isHandwritten, setIsHandwritten] = useState(true);
  const [isEditable, setIsEditable] = useState(true);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Progress Report - Karchadanga Kalachand Academy';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const handleLogoUpload = (side, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (side === 'left') setLeftLogo(event.target.result);
      if (side === 'right') setRightLogo(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handlePresetChange = (preset) => {
    setLogoPreset(preset);
    setLeftLogo(null);
    setRightLogo(null);
  };

  const papers = printMode === 'single'
    ? students.filter((student) => student.id === selectedStudentId)
    : students.filter((student) => student.class_id === selectedClass);

  const presetButtonClass = (active) =>
    `px-2.5 py-1 text-xs font-semibold rounded-md transition ${
      active ? 'bg-[#3b4970] text-white' : 'text-gray-700 hover:bg-gray-200'
    }`;

  return (
    <div className={`marksheet-root ${isHandwritten ? '' : 'digital-mode'}`}>
      <div className="no-print w-full max-w-[1160px] mx-auto mb-4 glass-panel px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-white">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 text-white font-bold text-sm shadow-sm">KK</span>
          <div>
            <h2 className="text-sm font-bold text-white">Digital Progress Report Replica</h2>
            <p className="text-xs text-slate-400">Exact layout &amp; data matched with uploaded image</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={printMode}
            onChange={(event) => onPrintModeChange(event.target.value)}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-white/20 bg-[rgba(0,240,255,0.3)] text-white"
          >
            <option value="single">Single Student Report Card</option>
            <option value="class">Bulk Class-Wise Report Cards</option>
          </select>

          {printMode === 'single' ? (
            <select
              value={selectedStudentId || ''}
              onChange={(event) => onSelectStudent(event.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-white/20 bg-[rgba(0,240,255,0.3)] text-white max-w-[210px]"
            >
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.full_name} ({student.registration_id})
                </option>
              ))}
            </select>
          ) : (
            <select
              value={selectedClass || ''}
              onChange={(event) => onSelectClass(event.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-300 bg-white text-gray-700"
            >
              {classLevels.map((level) => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          )}

          <div className="flex items-center bg-gray-100 rounded-lg p-0.5 border border-gray-300">
            <button
              type="button"
              onClick={() => handlePresetChange('badge')}
              className={presetButtonClass(logoPreset === 'badge')}
              title="Circular Badge Logo"
            >
              🛡️ Badge Logo
            </button>
            <button
              type="button"
              onClick={() => handlePresetChange('ka')}
              className={presetButtonClass(logoPreset === 'ka')}
              title="KA Book Arch Logo"
            >
              📖 KA Logo
            </button>
            <button
              type="button"
              onClick={() => handlePresetChange('both')}
              className={presetButtonClass(logoPreset === 'both')}
              title="Show Badge on Left & KA Logo on Right"
            >
              ⚖️ Both
            </button>
          </div>

          <label className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition cursor-pointer flex items-center gap-1.5" title="Upload custom image for the Left Logo">
            <span>⬅️🖼️ Upload Left Logo</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                handleLogoUpload('left', event.target.files && event.target.files[0]);
                event.target.value = '';
              }}
            />
          </label>

          <label className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition cursor-pointer flex items-center gap-1.5" title="Upload custom image for the Right Logo">
            <span>🖼️➡️ Upload Right Logo</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                handleLogoUpload('right', event.target.files && event.target.files[0]);
                event.target.value = '';
              }}
            />
          </label>

          <button
            type="button"
            onClick={() => setIsHandwritten((value) => !value)}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100 transition flex items-center gap-1.5"
          >
            <span>{isHandwritten ? '✍️ Style: Handwritten' : '🔤 Style: Clean Digital'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsEditable((value) => !value)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 ${
              isEditable
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100'
            }`}
          >
            <span>{isEditable ? '✅ Lock Changes' : '✏️ Enable Editing'}</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-[#3b4970] text-white hover:bg-[#2d3859] transition shadow-sm flex items-center gap-1.5"
          >
            <span>🖨️ Print / Save PDF</span>
          </button>
        </div>
      </div>

      <div className="w-full overflow-x-auto pb-8">
        <div className="marksheet-papers">
          {papers.map((student) => (
            <MarksheetPaper
              key={student.id}
              student={student}
              students={students}
              exams={exams}
              marks={marks}
              attendanceList={attendanceList}
              logoPreset={logoPreset}
              leftLogo={leftLogo}
              rightLogo={rightLogo}
              schoolLogo={schoolLogo}
              signature={signature}
              isEditable={isEditable}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
