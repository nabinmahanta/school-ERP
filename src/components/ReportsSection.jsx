import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  Calendar,
  CreditCard,
  Award,
  DollarSign,
  Download,
  Printer,
  CheckCircle2,
  AlertCircle,
  Users
} from 'lucide-react';
import { formatINR } from '../utils/format.js';

function escapeCsvCell(value) {
  let str = value == null ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadCsv(filename, headers, rows) {
  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
  ].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function ReportsSection({
  students = [],
  attendanceList = [],
  feeTransactions = [],
  expenses = [],
  exams = [],
  marks = [],
  classLevels = [],
  schoolProfile = {},
  showToast
}) {
  const [reportTab, setReportTab] = useState('attendance');
  const [filterClass, setFilterClass] = useState('All');
  const [filterSection, setFilterSection] = useState('All');
  const [attendanceDate, setAttendanceDate] = useState(
    attendanceList[0]?.date || new Date().toISOString().split('T')[0]
  );
  const [feeStatusFilter, setFeeStatusFilter] = useState('All');
  const [selectedExamId, setSelectedExamId] = useState(exams[0]?.id || '');

  const filteredStudents = useMemo(
    () =>
      students.filter(
        (s) =>
          (filterClass === 'All' || s.class_id === filterClass) &&
          (filterSection === 'All' || s.section === filterSection)
      ),
    [students, filterClass, filterSection]
  );

  // Attendance Report Data
  const attendanceReportRows = useMemo(() => {
    const dayRecords = attendanceList.filter((a) => !attendanceDate || a.date === attendanceDate);
    const byStudentId = new Map(dayRecords.map((a) => [a.student_id, a]));
    return filteredStudents.map((stu) => {
      const rec = byStudentId.get(stu.id);
      return {
        id: stu.id,
        registration_id: stu.registration_id,
        roll_no: stu.roll_no,
        full_name: stu.full_name,
        class_id: stu.class_id,
        section: stu.section,
        date: rec?.date || attendanceDate || '—',
        time: rec?.time || '—',
        status: rec?.status || 'Absent',
        mode: rec?.mode || '—'
      };
    });
  }, [filteredStudents, attendanceList, attendanceDate]);

  const attendanceStats = useMemo(() => {
    const total = attendanceReportRows.length;
    const present = attendanceReportRows.filter((r) => r.status === 'Present').length;
    const late = attendanceReportRows.filter((r) => r.status === 'Late').length;
    const absent = total - present - late;
    const rate = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
    return { total, present, late, absent, rate };
  }, [attendanceReportRows]);

  // Fee Report (Class-Wise + Student-Wise)
  const paidByStudent = useMemo(() => {
    const monthOrder = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const map = new Map();
    feeTransactions.forEach((tx) => {
      const prev = map.get(tx.student_id) || { paid: 0, monthSet: new Set(), extraMonths: [], lastReceipt: '—', lastDate: '—' };
      prev.paid += Number(tx.amount_paid || 0);
      if (tx.month) {
        tx.month.split(',').forEach((part) => {
          const m = part.trim();
          if (!m) return;
          if (monthOrder.includes(m)) {
            prev.monthSet.add(m);
          } else if (!prev.extraMonths.includes(m)) {
            prev.extraMonths.push(m);
          }
        });
      }
      if (prev.lastReceipt === '—') {
        prev.lastReceipt = tx.receipt_no;
        prev.lastDate = tx.date;
      }
      map.set(tx.student_id, prev);
    });
    const result = new Map();
    map.forEach((val, stuId) => {
      const ordered = monthOrder.filter((m) => val.monthSet.has(m));
      result.set(stuId, {
        paid: val.paid,
        months: [...ordered, ...val.extraMonths],
        lastReceipt: val.lastReceipt,
        lastDate: val.lastDate
      });
    });
    return result;
  }, [feeTransactions]);

  const classWiseFeeSummary = useMemo(() => {
    const classesToShow = filterClass === 'All' ? classLevels : [filterClass];
    return classesToShow.map((cls) => {
      const clsStudents = students.filter(
        (s) => s.class_id === cls && (filterSection === 'All' || s.section === filterSection)
      );
      const collected = clsStudents.reduce((sum, s) => sum + (paidByStudent.get(s.id)?.paid || 0), 0);
      const due = clsStudents.reduce((sum, s) => sum + Number(s.balance || 0), 0);
      const totalBilled = collected + due;
      const rate = totalBilled > 0 ? Math.round((collected / totalBilled) * 100) : 100;
      return {
        class_id: cls,
        studentCount: clsStudents.length,
        collected,
        due,
        rate
      };
    });
  }, [students, classLevels, filterClass, filterSection, paidByStudent]);

  const studentFeeRows = useMemo(() => {
    return filteredStudents
      .map((stu) => {
        const info = paidByStudent.get(stu.id) || { paid: 0, months: [], lastReceipt: '—', lastDate: '—' };
        const due = Number(stu.balance || 0);
        return {
          ...stu,
          paid: info.paid,
          due,
          months: info.months.length > 0 ? info.months.join(', ') : '—',
          lastReceipt: info.lastReceipt,
          feeStatus: due > 0 ? 'Pending Dues' : 'Cleared'
        };
      })
      .filter((r) => feeStatusFilter === 'All' || r.feeStatus === feeStatusFilter);
  }, [filteredStudents, paidByStudent, feeStatusFilter]);

  const totalFeeCollected = useMemo(
    () => classWiseFeeSummary.reduce((sum, c) => sum + c.collected, 0),
    [classWiseFeeSummary]
  );
  const totalFeeDue = useMemo(
    () => classWiseFeeSummary.reduce((sum, c) => sum + c.due, 0),
    [classWiseFeeSummary]
  );

  // Exam & Marks Report
  const examReportRows = useMemo(() => {
    const examObj = exams.find((e) => e.id === selectedExamId) || exams[0];
    return filteredStudents.map((stu) => {
      const stuMarks = marks.filter((m) => m.student_id === stu.id && (!examObj || m.exam_id === examObj.id));
      const obtained = stuMarks.reduce(
        (sum, m) => sum + Number(m.theory_marks_obtained || 0) + Number(m.practical_marks_obtained || 0),
        0
      );
      const maxTotal = stuMarks.reduce((sum, m) => sum + Number(m.total_max_marks || 0), 0);
      const pct = maxTotal > 0 ? Number(((obtained / maxTotal) * 100).toFixed(1)) : 0;
      const grade =
        maxTotal === 0 ? '—' : pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B+' : pct >= 60 ? 'B' : pct >= 45 ? 'C' : pct >= 33 ? 'D' : 'F';
      return {
        ...stu,
        subjectsEntered: stuMarks.length,
        obtained,
        maxTotal,
        pct,
        grade
      };
    });
  }, [filteredStudents, marks, exams, selectedExamId]);

  // Expense & Financial Summary
  const totalRevenue = useMemo(
    () => feeTransactions.reduce((sum, t) => sum + Number(t.amount_paid || 0), 0),
    [feeTransactions]
  );
  const totalExpenses = useMemo(
    () => expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [expenses]
  );

  const handleExportCurrentReport = () => {
    const today = new Date().toISOString().split('T')[0];
    if (reportTab === 'attendance') {
      downloadCsv(
        `attendance_report_${today}.csv`,
        ['Registration ID', 'Roll No', 'Student Name', 'Class', 'Section', 'Date', 'Time', 'Status', 'Mode'],
        attendanceReportRows.map((r) => [
          r.registration_id,
          r.roll_no,
          r.full_name,
          r.class_id,
          r.section,
          r.date,
          r.time,
          r.status,
          r.mode
        ])
      );
      showToast?.(`Exported ${attendanceReportRows.length} attendance record(s).`);
    } else if (reportTab === 'fees') {
      downloadCsv(
        `fee_report_classwise_${today}.csv`,
        ['Registration ID', 'Roll No', 'Student Name', 'Class', 'Section', 'Total Paid', 'Balance Due', 'Last Receipt', 'Paid Months', 'Status'],
        studentFeeRows.map((r) => [
          r.registration_id,
          r.roll_no,
          r.full_name,
          r.class_id,
          r.section,
          r.paid,
          r.due,
          r.lastReceipt,
          r.months,
          r.feeStatus
        ])
      );
      showToast?.(`Exported ${studentFeeRows.length} fee record(s).`);
    } else if (reportTab === 'exams') {
      downloadCsv(
        `exam_marks_report_${today}.csv`,
        ['Registration ID', 'Roll No', 'Student Name', 'Class', 'Section', 'Subjects Entered', 'Obtained', 'Max Marks', 'Percentage', 'Grade'],
        examReportRows.map((r) => [
          r.registration_id,
          r.roll_no,
          r.full_name,
          r.class_id,
          r.section,
          r.subjectsEntered,
          r.obtained,
          r.maxTotal,
          `${r.pct}%`,
          r.grade
        ])
      );
      showToast?.(`Exported ${examReportRows.length} exam record(s).`);
    } else {
      downloadCsv(
        `expense_report_${today}.csv`,
        ['Date', 'Category', 'Title', 'Description', 'Amount'],
        expenses.map((e) => [e.date, e.category, e.title, e.description, e.amount])
      );
      showToast?.(`Exported ${expenses.length} expense voucher(s).`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Report Tabs & Actions */}
      <div className="no-print glass-panel p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-white">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'attendance', label: 'Attendance Report', icon: Calendar },
            { id: 'fees', label: 'Fee Report (Class-Wise)', icon: CreditCard },
            { id: 'exams', label: 'Exam & Marks Report', icon: Award },
            { id: 'expenses', label: 'Expense & Financial', icon: DollarSign }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setReportTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                reportTab === tab.id
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-md'
                  : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCurrentReport}
            className="px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-400/30 text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white text-xs font-bold flex items-center gap-1.5 shadow transition"
          >
            <Printer className="w-3.5 h-3.5" /> Print Report
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      {reportTab !== 'expenses' && (
        <div className="no-print glass-panel p-4 flex flex-wrap items-end gap-3 text-white">
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Select Class</label>
            <select
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
            >
              <option value="All">All Classes</option>
              {classLevels.map((cls) => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Select Section</label>
            <select
              value={filterSection}
              onChange={(e) => setFilterSection(e.target.value)}
              className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
            >
              <option value="All">All Sections</option>
              <option value="A">Section A</option>
              <option value="B">Section B</option>
            </select>
          </div>

          {reportTab === 'attendance' && (
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Attendance Date</label>
              <input
                type="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
              />
            </div>
          )}

          {reportTab === 'fees' && (
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Payment Status</label>
              <select
                value={feeStatusFilter}
                onChange={(e) => setFeeStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
              >
                <option value="All">All Students</option>
                <option value="Cleared">Cleared</option>
                <option value="Pending Dues">Pending Dues</option>
              </select>
            </div>
          )}

          {reportTab === 'exams' && (
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Examination</label>
              <select
                value={selectedExamId}
                onChange={(e) => setSelectedExamId(e.target.value)}
                className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
              >
                {exams.map((ex) => (
                  <option key={ex.id} value={ex.id}>{ex.exam_name}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* Printable Report Header */}
      <div className="printable-area reports-printable-area space-y-6">
        <div className="hidden print:block text-black border-b-2 border-black pb-3 mb-4">
          <h2 className="text-lg font-black uppercase">{schoolProfile.school_name || 'School ERP'}</h2>
          <p className="text-xs">
            {reportTab === 'attendance' && `Attendance Report • Date: ${attendanceDate || 'All'} • Class: ${filterClass}`}
            {reportTab === 'fees' && `Class-Wise Fee Collection Report • Class: ${filterClass}`}
            {reportTab === 'exams' && `Examination Marks Report • Class: ${filterClass}`}
            {reportTab === 'expenses' && 'Financial & Expense Summary Report'}
          </p>
        </div>

        {/* 1. ATTENDANCE REPORT */}
        {reportTab === 'attendance' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-panel p-4 text-white">
                <div className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-cyan-400" /> Total Students
                </div>
                <div className="text-2xl font-black mt-1">{attendanceStats.total}</div>
              </div>
              <div className="glass-panel p-4 text-white">
                <div className="text-[10px] uppercase font-bold text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Present / Late
                </div>
                <div className="text-2xl font-black text-emerald-400 mt-1">
                  {attendanceStats.present + attendanceStats.late}
                </div>
              </div>
              <div className="glass-panel p-4 text-white">
                <div className="text-[10px] uppercase font-bold text-rose-300 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" /> Absent
                </div>
                <div className="text-2xl font-black text-rose-400 mt-1">{attendanceStats.absent}</div>
              </div>
              <div className="glass-panel p-4 text-white">
                <div className="text-[10px] uppercase font-bold text-cyan-300 flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5" /> Attendance Rate
                </div>
                <div className="text-2xl font-black text-cyan-300 mt-1">{attendanceStats.rate}%</div>
              </div>
            </div>

            <div className="glass-panel overflow-hidden text-white">
              <div className="p-4 border-b border-white/10 font-bold text-sm flex items-center justify-between">
                <span>Student Attendance Register ({attendanceDate || 'All Dates'})</span>
                <span className="text-xs text-slate-400 font-normal">{attendanceReportRows.length} student(s)</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs min-w-[650px]">
                  <thead>
                    <tr className="bg-white/5 text-slate-400 uppercase border-b border-white/10">
                      <th className="py-3 px-4">Reg ID</th>
                      <th className="py-3 px-4">Roll No</th>
                      <th className="py-3 px-4">Student Name</th>
                      <th className="py-3 px-4">Class &amp; Sec</th>
                      <th className="py-3 px-4">Time</th>
                      <th className="py-3 px-4">Mode</th>
                      <th className="py-3 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {attendanceReportRows.map((row) => (
                      <tr key={row.id} className="hover:bg-white/5">
                        <td className="py-2.5 px-4 font-mono text-cyan-400 font-bold">{row.registration_id}</td>
                        <td className="py-2.5 px-4 font-mono text-slate-300">#{row.roll_no}</td>
                        <td className="py-2.5 px-4 font-bold text-white">{row.full_name}</td>
                        <td className="py-2.5 px-4 text-slate-300">{row.class_id} - '{row.section}'</td>
                        <td className="py-2.5 px-4 font-mono text-slate-400">{row.time}</td>
                        <td className="py-2.5 px-4 text-slate-400">{row.mode}</td>
                        <td className="py-2.5 px-4 text-right">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              row.status === 'Present'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                                : row.status === 'Late'
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                                  : 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 2. FEE REPORT (CLASS-WISE) */}
        {reportTab === 'fees' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="glass-panel p-4 text-white">
                <div className="text-[10px] uppercase font-bold text-emerald-300">Total Fee Collected</div>
                <div className="text-2xl font-black text-emerald-400 mt-1">{formatINR(totalFeeCollected)}</div>
              </div>
              <div className="glass-panel p-4 text-white">
                <div className="text-[10px] uppercase font-bold text-rose-300">Total Pending Dues</div>
                <div className="text-2xl font-black text-rose-400 mt-1">{formatINR(totalFeeDue)}</div>
              </div>
              <div className="glass-panel p-4 text-white">
                <div className="text-[10px] uppercase font-bold text-cyan-300">Overall Collection Rate</div>
                <div className="text-2xl font-black text-cyan-300 mt-1">
                  {totalFeeCollected + totalFeeDue > 0
                    ? Math.round((totalFeeCollected / (totalFeeCollected + totalFeeDue)) * 100)
                    : 100}%
                </div>
              </div>
            </div>

            <div className="glass-panel overflow-hidden text-white">
              <div className="p-4 border-b border-white/10 font-bold text-sm">Class-Wise Fee Summary</div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs min-w-[550px]">
                  <thead>
                    <tr className="bg-white/5 text-slate-400 uppercase border-b border-white/10">
                      <th className="py-3 px-4">Class</th>
                      <th className="py-3 px-4 text-center">Students</th>
                      <th className="py-3 px-4 text-right">Collected</th>
                      <th className="py-3 px-4 text-right">Pending Dues</th>
                      <th className="py-3 px-4 text-right">Collection %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {classWiseFeeSummary.map((row) => (
                      <tr key={row.class_id} className="hover:bg-white/5">
                        <td className="py-2.5 px-4 font-bold text-white">{row.class_id}</td>
                        <td className="py-2.5 px-4 text-center font-mono text-slate-300">{row.studentCount}</td>
                        <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-400">{formatINR(row.collected)}</td>
                        <td className="py-2.5 px-4 text-right font-mono font-bold text-rose-400">{formatINR(row.due)}</td>
                        <td className="py-2.5 px-4 text-right font-mono font-bold text-cyan-300">{row.rate}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {!(filterClass === 'All' && feeStatusFilter === 'All') && (
            <div className="glass-panel overflow-hidden text-white">
              <div className="p-4 border-b border-white/10 font-bold text-sm flex items-center justify-between">
                <span>Student-Wise Fee Ledger</span>
                <span className="text-xs text-slate-400 font-normal">{studentFeeRows.length} student(s)</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs min-w-[750px]">
                  <thead>
                    <tr className="bg-white/5 text-slate-400 uppercase border-b border-white/10">
                      <th className="py-3 px-4">Reg ID</th>
                      <th className="py-3 px-4">Roll No</th>
                      <th className="py-3 px-4">Student Name</th>
                      <th className="py-3 px-4">Class &amp; Sec</th>
                      <th className="py-3 px-4">Paid Months</th>
                      <th className="py-3 px-4 text-right">Paid</th>
                      <th className="py-3 px-4 text-right">Due</th>
                      <th className="py-3 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {studentFeeRows.map((stu) => (
                      <tr key={stu.id} className="hover:bg-white/5">
                        <td className="py-2.5 px-4 font-mono text-cyan-400 font-bold">{stu.registration_id}</td>
                        <td className="py-2.5 px-4 font-mono text-slate-300">#{stu.roll_no}</td>
                        <td className="py-2.5 px-4 font-bold text-white">{stu.full_name}</td>
                        <td className="py-2.5 px-4 text-slate-300">{stu.class_id} - '{stu.section}'</td>
                        <td className="py-2.5 px-4 text-slate-300 whitespace-normal break-words min-w-[160px] leading-relaxed">{stu.months}</td>
                        <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-400">{formatINR(stu.paid)}</td>
                        <td className="py-2.5 px-4 text-right font-mono font-bold text-rose-400">{formatINR(stu.due)}</td>
                        <td className="py-2.5 px-4 text-right">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              stu.due > 0
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                            }`}
                          >
                            {stu.feeStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            )}
          </div>
        )}

        {/* 3. EXAM & MARKS REPORT */}
        {reportTab === 'exams' && (
          <div className="glass-panel overflow-hidden text-white">
            <div className="p-4 border-b border-white/10 font-bold text-sm flex items-center justify-between">
              <span>Student Exam Result Summary</span>
              <span className="text-xs text-slate-400 font-normal">{examReportRows.length} student(s)</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs min-w-[650px]">
                <thead>
                  <tr className="bg-white/5 text-slate-400 uppercase border-b border-white/10">
                    <th className="py-3 px-4">Reg ID</th>
                    <th className="py-3 px-4">Roll No</th>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Class &amp; Sec</th>
                    <th className="py-3 px-4 text-center">Subjects</th>
                    <th className="py-3 px-4 text-right">Marks</th>
                    <th className="py-3 px-4 text-right">%</th>
                    <th className="py-3 px-4 text-right">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {examReportRows.map((row) => (
                    <tr key={row.id} className="hover:bg-white/5">
                      <td className="py-2.5 px-4 font-mono text-cyan-400 font-bold">{row.registration_id}</td>
                      <td className="py-2.5 px-4 font-mono text-slate-300">#{row.roll_no}</td>
                      <td className="py-2.5 px-4 font-bold text-white">{row.full_name}</td>
                      <td className="py-2.5 px-4 text-slate-300">{row.class_id} - '{row.section}'</td>
                      <td className="py-2.5 px-4 text-center font-mono text-slate-300">{row.subjectsEntered}</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-white">
                        {row.obtained} / {row.maxTotal}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-cyan-300">{row.pct}%</td>
                      <td className="py-2.5 px-4 text-right font-black text-emerald-300">{row.grade}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. EXPENSE & FINANCIAL SUMMARY */}
        {reportTab === 'expenses' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="glass-panel p-4 text-white">
                <div className="text-[10px] uppercase font-bold text-emerald-300">Total Fee Revenue</div>
                <div className="text-2xl font-black text-emerald-400 mt-1">{formatINR(totalRevenue)}</div>
              </div>
              <div className="glass-panel p-4 text-white">
                <div className="text-[10px] uppercase font-bold text-rose-300">Total School Expenses</div>
                <div className="text-2xl font-black text-rose-400 mt-1">{formatINR(totalExpenses)}</div>
              </div>
              <div className="glass-panel p-4 text-white">
                <div className="text-[10px] uppercase font-bold text-cyan-300">Net Cash Balance</div>
                <div className="text-2xl font-black text-cyan-300 mt-1">{formatINR(totalRevenue - totalExpenses)}</div>
              </div>
            </div>

            <div className="glass-panel overflow-hidden text-white">
              <div className="p-4 border-b border-white/10 font-bold text-sm">Expense Vouchers Ledger</div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs min-w-[600px]">
                  <thead>
                    <tr className="bg-white/5 text-slate-400 uppercase border-b border-white/10">
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Title</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {expenses.map((exp) => (
                      <tr key={exp.id} className="hover:bg-white/5">
                        <td className="py-2.5 px-4 font-mono text-slate-300">{exp.date}</td>
                        <td className="py-2.5 px-4">
                          <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-400/30 text-[10px] font-bold">
                            {exp.category}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-bold text-white">{exp.title}</td>
                        <td className="py-2.5 px-4 text-slate-400">{exp.description}</td>
                        <td className="py-2.5 px-4 text-right font-mono font-bold text-rose-400">{formatINR(exp.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
