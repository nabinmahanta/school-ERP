import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import {
  GraduationCap,
  Users,
  CreditCard,
  QrCode,
  FileText,
  IdCard as IdCardIcon,
  Award,
  DollarSign,
  Bell,
  Database,
  Search,
  Plus,
  Printer,
  Send,
  CheckCircle2,
  AlertCircle,
  Clock,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  BookOpen,
  Calendar,
  X,
  Copy,
  Receipt,
  Menu,
  ImagePlus,
  Upload,
  User,
  Phone,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Cake,
  Gift,
  Sparkles,
  PartyPopper,
  Smartphone,
  Maximize2,
  Trash2,
  RotateCcw,
  Download,
  BarChart3
} from 'lucide-react';
import { SUPABASE_SQL_SCHEMA } from './data/schema.js';
import {
  INITIAL_STUDENTS,
  INITIAL_TEACHERS,
  INITIAL_FEE_TRANSACTIONS,
  INITIAL_EXPENSES,
  INITIAL_NOTICES,
  SUBJECTS_LIST,
  CLASS_LEVELS
} from './data/mockData.js';
import { formatINR } from './utils/format.js';
import {
  isSupabaseConfigured,
  getSupabaseSession,
  supabaseSignIn,
  supabaseSignOut,
  supabaseSelect,
  supabaseInsert,
  supabaseUpsert,
  supabaseUpdate,
  supabaseDelete,
  fetchMyAssignedClasses
} from './lib/supabase.js';
import {
  isCloudStorageConfigured,
  uploadStudentPhoto,
  uploadSchoolBranding,
  uploadQueuedPhotoDataUrl,
  getStudentPhotoUrl,
  applyOffWhiteBackgroundAndUpload
} from './utils/storageService.js';
import {
  saveOfflineCache,
  loadOfflineCache,
  getSyncQueue,
  enqueueSyncTask,
  flushSyncQueue
} from './lib/offlineSync.js';
import Marksheet, { KALogo } from './components/Marksheet.jsx';
const StudentIdCard = lazy(() => import('./components/IdCard.jsx'));
const BirthdayCard = lazy(() => import('./components/BirthdayCard.jsx'));
const TeachersStaffSection = lazy(() => import('./components/TeachersStaffSection.jsx'));
const AdministrationSection = lazy(() => import('./components/AdministrationSection.jsx'));
const ReportsSection = lazy(() => import('./components/ReportsSection.jsx'));
import {
  ModernStatCard,
  ModernAnalyticsCharts,
  ModernQuickActions,
  NineWeeksWaveChart,
  RadialAttendanceClock,
  ModernOperationalCards
} from './components/ModernDashboardUI.jsx';

const TEACHER_VIEWS = ['dashboard', 'students', 'attendance', 'marks-entry', 'id-cards', 'birthday-card', 'reports'];

const SCHOOL_PROFILE = {
  school_name: 'Karchadanga Kalachand Academy',
  affiliation_no: '1730492',
  dise_no: '19061515304',
  address: 'Karchadanga, Dohil, Gazole, Malda, 732138',
  phone: '+91 94340 12345',
  controller_name: 'R. K. Sharma',
  principal_name: 'Dr. S. V. Nair',
  logo_url: null,
  seal_url: null,
  principal_signature_url: null,
  controller_signature_url: null,
};

const ID_CARD_DESIGNS = [
  { id: 'professional', label: 'Professional (Recommended)' },
  { id: 'classic', label: 'Classic B&W' },
  { id: 'modern', label: 'Modern Indigo' },
  { id: 'elegant', label: 'Elegant Navy & Gold' },
  { id: 'minimal', label: 'Minimal Light' },
];

const ADMIT_INSTRUCTIONS = [
  'পরীক্ষার্থীকে উপযুক্ত জিনিসপত্র - Admit Card, পেনসিল, রাবার (নার্সারী থেকে প্রথম শ্রেণি), পেন (দ্বিতীয় শ্রেণি থেকে দশম শ্রেণি), পেনসিলবক্স, বোর্ড ও জলের বোতল নিয়ে পরীক্ষা শুরুর ১০ মিনিট আগে পরীক্ষাকেন্দ্রে উপস্থিত হতে হবে।',
  'মোবাইল ফোন, স্মার্টওয়াচ, ক্যালকুলেটর এবং যেকোনো ধরনের ডিজিটাল ডিভাইস পরীক্ষা কেন্দ্রে সম্পূর্ণ নিষিদ্ধ।',
  'অঙ্কন পরীক্ষার দিন রং সঙ্গে আনতে হবে। P.T পরীক্ষার দিন অবশ্যই P.T ড্রেস পরে আসবে।',
];

const buildExamSubjects = () =>
  SUBJECTS_LIST.map((sub) => ({
    id: sub.id,
    code: sub.code,
    name: sub.name,
    enabled: true,
    fullMarks: sub.maxTotal,
    writtenMarks: sub.maxTheory,
    oralMarks: sub.maxPractical
  }));

const buildRoutine = () =>
  SUBJECTS_LIST.map((sub) => ({
    id: sub.id,
    code: sub.code,
    name: sub.name,
    date: sub.date,
    day: sub.day,
    time: sub.time,
    maxTotal: sub.maxTotal,
    type: sub.type
  }));

function ExamSubjectsEditor({ subjects, onChange, classLabel }) {
  if (!subjects || !subjects.length) return null;

  const update = (id, patch) => {
    onChange(subjects.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const toNumber = (raw) => {
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  };

  const selectedCount = subjects.filter((item) => item.enabled).length;

  return (
    <div className="rounded-xl border border-slate-200 overflow-hidden bg-white text-slate-950">
      <div className="flex items-center justify-between gap-2 bg-slate-100 px-3 py-2 border-b border-slate-200">
        <span className="text-[10px] font-black uppercase tracking-wider text-slate-700">
          {classLabel ? `${classLabel} Subjects & Full Marks` : 'Class-wise Subjects & Full Marks'}
        </span>
        <span className="text-[10px] font-bold text-indigo-700">{selectedCount} selected</span>
      </div>
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-slate-50 border-b border-slate-200 text-[9px] font-black uppercase tracking-wider text-slate-600">
        <span className="flex-1 min-w-0">Subject</span>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="w-16 text-center">Full</span>
          <span className="w-16 text-center">Written</span>
          <span className="w-16 text-center">Oral</span>
        </div>
      </div>
      <div className="max-h-72 overflow-y-auto divide-y divide-slate-200 bg-white">
        {subjects.map((sub) => (
          <div
            key={sub.id}
            className={`px-3 py-1.5 flex items-center justify-between gap-2 ${sub.enabled ? 'bg-white' : 'bg-slate-50 opacity-65'}`}
          >
            <label className="flex items-center gap-2 text-xs font-bold text-slate-900 cursor-pointer flex-1 min-w-0">
              <input
                type="checkbox"
                checked={sub.enabled}
                onChange={(e) => update(sub.id, { enabled: e.target.checked })}
                className="accent-indigo-600 shrink-0"
              />
              <span className="truncate text-slate-900">{sub.name}</span>
              <span className="font-mono text-[10px] text-slate-500 shrink-0 hidden sm:inline">({sub.code})</span>
            </label>
            <div className="flex items-center gap-1.5 shrink-0">
              <input
                type="number"
                min="0"
                aria-label={`${sub.name} Full Marks`}
                disabled={!sub.enabled}
                value={sub.fullMarks}
                onChange={(e) => update(sub.id, { fullMarks: toNumber(e.target.value) })}
                className="w-16 px-1.5 py-1 rounded-lg border border-slate-300 text-center font-mono text-xs font-bold text-slate-950 bg-white disabled:bg-slate-100 disabled:text-slate-500"
              />
              <input
                type="number"
                min="0"
                aria-label={`${sub.name} Written Marks`}
                disabled={!sub.enabled}
                value={sub.writtenMarks}
                onChange={(e) => update(sub.id, { writtenMarks: toNumber(e.target.value) })}
                className="w-16 px-1.5 py-1 rounded-lg border border-slate-300 text-center font-mono text-xs font-bold text-slate-950 bg-white disabled:bg-slate-100 disabled:text-slate-500"
              />
              <input
                type="number"
                min="0"
                aria-label={`${sub.name} Oral Marks`}
                disabled={!sub.enabled}
                value={sub.oralMarks}
                onChange={(e) => update(sub.id, { oralMarks: toNumber(e.target.value) })}
                className="w-16 px-1.5 py-1 rounded-lg border border-slate-300 text-center font-mono text-xs font-bold text-slate-950 bg-white disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * A5 Page Ratio Responsive Wrapper
 * Fits the A5 landscape sheet (210mm x 148mm = ratio 1.4189) into mobile screens.
 * Computes fluid proportional scaling on mobile viewports so that the entire A5 card
 * fits with zero overflow, true A5 landscape ratio, and dissolves cleanly in @media print.
 */
function A5PageFitWrapper({ children, fitMode = 'fit' }) {
  const containerRef = useRef(null);
  const [scale, setScale] = useState(1);

  // Canonical A5 landscape dimensions in pixels: 794px width x 560px height (210:148 ratio)
  const A5_WIDTH = 794;
  const A5_HEIGHT = 560;

  useEffect(() => {
    function computeScale() {
      if (!containerRef.current) return;
      const clientWidth = containerRef.current.clientWidth;
      if (fitMode === 'fit' && clientWidth < A5_WIDTH) {
        setScale(Math.max(0.28, clientWidth / A5_WIDTH));
      } else {
        setScale(1);
      }
    }

    computeScale();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(computeScale) : null;
    if (ro && containerRef.current) {
      ro.observe(containerRef.current);
    }
    window.addEventListener('resize', computeScale);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', computeScale);
    };
  }, [fitMode]);

  return (
    <div
      ref={containerRef}
      className={`admit-a5-scale-wrapper w-full flex justify-center ${
        fitMode === 'scroll' ? 'overflow-x-auto pb-4' : 'overflow-hidden'
      }`}
    >
      <div
        className="admit-a5-outer-box"
        style={{
          width: fitMode === 'fit' ? `${A5_WIDTH * scale}px` : `${A5_WIDTH}px`,
          height: fitMode === 'fit' ? `${A5_HEIGHT * scale}px` : 'auto',
          position: 'relative',
          maxWidth: '100%'
        }}
      >
        <div
          className="admit-a5-inner-canvas"
          style={{
            width: `${A5_WIDTH}px`,
            minHeight: `${A5_HEIGHT}px`,
            transform: fitMode === 'fit' && scale < 1 ? `scale(${scale})` : 'none',
            transformOrigin: 'top left',
            position: fitMode === 'fit' && scale < 1 ? 'absolute' : 'relative',
            top: 0,
            left: 0
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function LegalPolicyModal({ mode, onClose, schoolProfile }) {
  if (!mode) return null;
  const schoolName = schoolProfile?.school_name || 'Karchadanga Kalachand Academy';
  const contactEmail = schoolProfile?.email || 'administration@kkacademy.pages.dev';
  const contactPhone = schoolProfile?.phone || 'Contact School Office';

  return (
    <div className="no-print fixed inset-0 z-[80] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="glass-panel-elevated max-w-2xl w-full p-6 sm:p-7 space-y-4 max-h-[85vh] overflow-y-auto text-slate-200 border border-white/20">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h3 className="text-base font-bold text-white">
              {mode === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
            </h3>
            <p className="text-xs text-slate-400">{schoolName} • EduSphere ERP</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {mode === 'privacy' ? (
          <div className="space-y-3 text-xs leading-relaxed text-slate-300">
            <p>
              <strong className="text-white">1. Data We Collect:</strong> Student and faculty records required for school administration, including names, class and roll details, guardian contact numbers, dates of birth, attendance logs, examination marks, fee receipts, and passport photographs.
            </p>
            <p>
              <strong className="text-white">2. Purpose of Collection:</strong> Information is used strictly for academic record keeping, barcode attendance, fee collection receipts, admit cards, identity cards, and official progress reports.
            </p>
            <p>
              <strong className="text-white">3. Retention &amp; Deletion:</strong> Records are retained during active enrollment and statutory school archival periods. Authorized school administrators can update or delete student, staff, and transaction records from the portal at any time.
            </p>
            <p>
              <strong className="text-white">4. Contact:</strong> For privacy or data correction requests, contact {schoolName} ({contactEmail} • {contactPhone}).
            </p>
          </div>
        ) : (
          <div className="space-y-3 text-xs leading-relaxed text-slate-300">
            <p>
              <strong className="text-white">1. Authorized Use:</strong> Access to this portal is restricted to authorized administrators and faculty members of {schoolName}. Users must keep their login credentials confidential.
            </p>
            <p>
              <strong className="text-white">2. Role-Based Responsibilities:</strong> Administrators manage admissions, fees, exams, and staff class assignments. Faculty members may record attendance and enter marks only for authorized classes.
            </p>
            <p>
              <strong className="text-white">3. Data Accuracy:</strong> Users are responsible for verifying fee amounts, student details, and examination marks before printing official receipts, admit cards, or marksheets.
            </p>
          </div>
        )}

        <div className="pt-3 border-t border-white/10 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [currentView, setCurrentView] = useState(() => {
    try {
      const existingSession = isSupabaseConfigured() ? getSupabaseSession() : null;
      if (existingSession?.access_token) return 'dashboard';
      if (!isSupabaseConfigured() && sessionStorage.getItem('edusphere_demo_logged_in') === '1') {
        return 'dashboard';
      }
    } catch {
      // Ignore storage errors
    }
    return 'landing';
  });
  const [activeView, setActiveView] = useState(() => {
    try {
      return sessionStorage.getItem('edusphere_active_view') || 'dashboard';
    } catch {
      return 'dashboard';
    }
  });
  const [dashboardTheme, setDashboardTheme] = useState('v7-dark'); // 'v7-dark' | 'lullo-light'
  const [dashboardTab, setDashboardTab] = useState('overview'); // 'overview' | 'financials' | 'attendance'
  const [admitMobileFitMode, setAdmitMobileFitMode] = useState('fit'); // 'fit' | 'scroll'
  const [userRole, setUserRole] = useState(() => {
    try {
      const existingSession = isSupabaseConfigured() ? getSupabaseSession() : null;
      if (existingSession?.role) return existingSession.role;
      return sessionStorage.getItem('edusphere_user_role') || 'super_admin';
    } catch {
      return 'super_admin';
    }
  });
  const [loginRole, setLoginRole] = useState('admin');
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loggedInTeacher, setLoggedInTeacher] = useState(INITIAL_TEACHERS[0]);
  const [teacherAssignedClasses, setTeacherAssignedClasses] = useState([]);
  const [legalModal, setLegalModal] = useState(null); // null | 'privacy' | 'terms'

  const normalizeTeacherAssignments = (list) => {
    if (!Array.isArray(list)) return [];
    return list
      .map((item) => {
        if (typeof item === 'string') {
          const cls = item.trim();
          return cls ? { class_id: cls, section: 'All' } : null;
        }
        if (item && typeof item === 'object' && item.class_id) {
          return { class_id: String(item.class_id).trim(), section: String(item.section || 'All').trim() || 'All' };
        }
        return null;
      })
      .filter(Boolean);
  };

  const canTeacherAccessClassSection = (classId, section) => {
    const list = normalizeTeacherAssignments(teacherAssignedClasses);
    if (list.length === 0) return false;
    return list.some(
      (a) =>
        (a.class_id === 'All Class' || a.class_id === classId) &&
        (a.section === 'All' || !section || a.section === section)
    );
  };

  useEffect(() => {
    if (userRole === 'teacher' && !TEACHER_VIEWS.includes(activeView)) {
      setActiveView('dashboard');
    }
    try {
      sessionStorage.setItem('edusphere_active_view', activeView);
      sessionStorage.setItem('edusphere_user_role', userRole);
    } catch {
      // Ignore storage errors
    }
  }, [userRole, activeView]);
  const [toastMessage, setToastMessage] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const offlineReadyRef = useRef(false);

  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [schoolProfile, setSchoolProfile] = useState(SCHOOL_PROFILE);
  const [feeTransactions, setFeeTransactions] = useState(INITIAL_FEE_TRANSACTIONS);
  const [attendanceList, setAttendanceList] = useState([
    { id: 'att-1', student_id: 'stu-101', date: '2026-10-06', time: '08:12 AM', status: 'Present', mode: 'Barcode' },
    { id: 'att-2', student_id: 'stu-102', date: '2026-10-06', time: '08:18 AM', status: 'Present', mode: 'Barcode' },
    { id: 'att-3', student_id: 'stu-103', date: '2026-10-06', time: '08:24 AM', status: 'Present', mode: 'Barcode' }
  ]);
  const [exams, setExams] = useState([
    { id: 'ex-1', exam_name: 'Half Yearly Examination 2026', class_id: 'Class 10', session: '2026-27', start_date: '2026-11-10', end_date: '2026-11-21', center_name: 'Main Academic Block - Hall A', subjects: buildExamSubjects(), routine: buildRoutine() }
  ]);
  const [marks, setMarks] = useState([
    { id: 'm-1', student_id: 'stu-101', exam_id: 'ex-1', subject_id: 'sub-eng', theory_marks_obtained: 22, practical_marks_obtained: 2, total_max_marks: 50 },
    { id: 'm-2', student_id: 'stu-101', exam_id: 'ex-1', subject_id: 'sub-mat', theory_marks_obtained: 28, practical_marks_obtained: 3, total_max_marks: 50 }
  ]);
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [notices, setNotices] = useState(INITIAL_NOTICES);

  const [editingStudent, setEditingStudent] = useState(null);
  const [profileStudent, setProfileStudent] = useState(null);
  const [admissionPhoto, setAdmissionPhoto] = useState(null);
  const [editPhoto, setEditPhoto] = useState(null);
  const [isRemovingStudentBg, setIsRemovingStudentBg] = useState(false);
  const [isNewAdmissionModalOpen, setIsNewAdmissionModalOpen] = useState(false);
  const [isAddExpenseModalOpen, setIsAddExpenseModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [whatsAppModalStudent, setWhatsAppModalStudent] = useState(null);
  const [barcodeInput, setBarcodeInput] = useState('');
  const barcodeInputRef = useRef(null);
  const mainScrollRef = useRef(null);

  useEffect(() => {
    const resetScroll = () => {
      if (typeof document !== 'undefined' && document.activeElement && document.activeElement.tagName === 'INPUT') {
        document.activeElement.blur();
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      }
      if (mainScrollRef.current) {
        mainScrollRef.current.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      }
    };
    resetScroll();
    const t = setTimeout(resetScroll, 120);
    return () => clearTimeout(t);
  }, [currentView, activeView]);

  const [studentSearchQuery, setStudentSearchQuery] = useState('');
  const [studentClassFilter, setStudentClassFilter] = useState('All');

  const [selectedExamId, setSelectedExamId] = useState('ex-1');
  const [editingExamId, setEditingExamId] = useState(null);
  const [createExamClass, setCreateExamClass] = useState('All Class');
  const [editingExamSubjects, setEditingExamSubjects] = useState(null);
  const [marksEntryClass, setMarksEntryClass] = useState('Class 10');
  const [marksEntrySection, setMarksEntrySection] = useState('All');
  const [marksEntryStudentId, setMarksEntryStudentId] = useState('stu-101');
  const [marksEntryMode, setMarksEntryMode] = useState('student');
  const [marksEntrySubjectId, setMarksEntrySubjectId] = useState('sub-ben');
  const [printMode, setPrintMode] = useState('single');
  const [selectedSingleStudentId, setSelectedSingleStudentId] = useState('stu-101');
  const [selectedAcademicClass, setSelectedAcademicClass] = useState('Class 10');
  const [admitClass, setAdmitClass] = useState('Class 10');
  const [admitSection, setAdmitSection] = useState('All');
  const [idCardClass, setIdCardClass] = useState('Class 10');
  const [idCardSection, setIdCardSection] = useState('All');
  const [admitCardPage, setAdmitCardPage] = useState('both');
  const [isRoutineEditable, setIsRoutineEditable] = useState(false);
  const [idCardDesign, setIdCardDesign] = useState('professional');
  const [teachers, setTeachers] = useState(INITIAL_TEACHERS);
  const [idCardTargetType, setIdCardTargetType] = useState('student');
  const [selectedSingleTeacherId, setSelectedSingleTeacherId] = useState('tch-101');

  const [birthdayTargetType, setBirthdayTargetType] = useState('student');
  const [birthdayMonth, setBirthdayMonth] = useState('all');
  const [birthdaySearchQuery, setBirthdaySearchQuery] = useState('');
  const [birthdayPrintMode, setBirthdayPrintMode] = useState('all');
  const [selectedBirthdayPersonId, setSelectedBirthdayPersonId] = useState('all');

  const [feeFilterClass, setFeeFilterClass] = useState('All');
  const [feeStructure, setFeeStructure] = useState(() => ({
    tuitionByClass: Object.fromEntries(CLASS_LEVELS.map((cls) => [cls, 500])),
    transportByPlace: [
      { place: 'Karchadanga', amount: 300 },
      { place: 'Dohil', amount: 400 },
      { place: 'Gazole', amount: 600 }
    ]
  }));
  const [feeForm, setFeeForm] = useState({
    student_id: 'stu-101',
    selectedFeeHeads: ['Tuition'],
    selectedMonths: [],
    amounts: { Tuition: 500, Admission: 5000, Computer: 1500, Transport: 0 },
    payment_mode: 'UPI'
  });
  const [pendingFeeTx, setPendingFeeTx] = useState(null);

  const applyStudentFeeAutoFill = (studentId, overrideStructure = feeStructure) => {
    const stu = students.find((s) => s.id === studentId);
    if (!stu) {
      setFeeForm((prev) => ({ ...prev, student_id: studentId }));
      return;
    }
    const tuitionAmt = Number(overrideStructure?.tuitionByClass?.[stu.class_id] ?? 0);
    const placeName = String(stu.transport_place || '').trim().toLowerCase();
    const matchedPlace = (overrideStructure?.transportByPlace || []).find(
      (item) => String(item.place || '').trim().toLowerCase() === placeName
    );
    const needsTransport = stu.car_needed === 'Yes' && matchedPlace;
    const transportAmt = needsTransport ? Number(matchedPlace.amount || 0) : 0;

    setFeeForm((prev) => {
      const nextHeads = ['Tuition'];
      if (needsTransport) nextHeads.push('Transport');
      return {
        ...prev,
        student_id: studentId,
        selectedFeeHeads: nextHeads,
        selectedMonths: [],
        amounts: {
          ...prev.amounts,
          Tuition: tuitionAmt,
          Transport: transportAmt
        }
      };
    });
  };

  const handleSaveFeeStructure = (nextStructure) => {
    setFeeStructure(nextStructure);
    queueOrSync({
      type: 'supabase_upsert',
      table: 'school_settings',
      onConflict: 'id',
      payload: {
        id: 'default',
        school_name: schoolProfile.school_name,
        affiliation_no: schoolProfile.affiliation_no,
        dise_no: schoolProfile.dise_no,
        address: schoolProfile.address,
        phone: schoolProfile.phone,
        controller_name: schoolProfile.controller_name,
        principal_name: schoolProfile.principal_name,
        logo_url: schoolProfile.logo_url || null,
        seal_url: schoolProfile.seal_url || null,
        principal_signature_url: schoolProfile.principal_signature_url || null,
        fee_structure: nextStructure
      }
    });
    if (feeForm.student_id) {
      applyStudentFeeAutoFill(feeForm.student_id, nextStructure);
    }
    showToast('Fee Structure saved and synced!');
  };

  const [schoolTime, setSchoolTime] = useState({
    openingTime: '08:00 AM',
    lateThreshold: '08:30 AM',
    closingTime: '02:00 PM'
  });
  const [isEditingSchoolTime, setIsEditingSchoolTime] = useState(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  const ensureSupabaseStudentUuid = async (studentIdOrObj, studentSnapshot = null) => {
    const rawId = typeof studentIdOrObj === 'object' ? studentIdOrObj?.id : studentIdOrObj;
    if (rawId && UUID_RE.test(String(rawId))) return String(rawId);

    const studentObj =
      (typeof studentIdOrObj === 'object' && studentIdOrObj) ||
      studentSnapshot ||
      students.find((s) => s.id === rawId);
    if (!studentObj) return rawId;

    const regId = String(studentObj.registration_id || studentObj.id || '').trim();
    if (regId) {
      const existing = await supabaseSelect(
        'students',
        `select=id&registration_id=eq.${encodeURIComponent(regId)}&limit=1`
      ).catch(() => null);
      if (Array.isArray(existing) && existing[0]?.id) {
        return existing[0].id;
      }
    }

    const inserted = await supabaseInsert('students', {
      full_name: studentObj.full_name || 'Student',
      registration_id: regId || `REG-${Date.now()}`,
      class_id: studentObj.class_id || 'Class 1',
      section: studentObj.section || 'A',
      roll_no: Number(studentObj.roll_no) || 1,
      gender: studentObj.gender || 'Male',
      dob: studentObj.dob || '2015-01-01',
      father_name: studentObj.father_name || 'Guardian',
      mother_name: studentObj.mother_name || 'Guardian',
      mobile_no: studentObj.mobile_no || '9999999999',
      status: studentObj.status || 'Active',
      photo_url: studentObj.photo || studentObj.photo_url || null
    });
    return inserted?.[0]?.id || rawId;
  };

  const ensureSupabaseExamUuid = async (examIdOrObj, examSnapshot = null) => {
    const rawId = typeof examIdOrObj === 'object' ? examIdOrObj?.id : examIdOrObj;
    if (rawId && UUID_RE.test(String(rawId))) return String(rawId);

    const examObj =
      (typeof examIdOrObj === 'object' && examIdOrObj) ||
      examSnapshot ||
      exams.find((ex) => ex.id === rawId);
    if (!examObj) return rawId;

    const existing = await supabaseSelect(
      'exams',
      `select=id&exam_name=eq.${encodeURIComponent(examObj.exam_name)}&class_id=eq.${encodeURIComponent(examObj.class_id || 'All Class')}&limit=1`
    ).catch(() => null);
    if (Array.isArray(existing) && existing[0]?.id) {
      return existing[0].id;
    }

    const inserted = await supabaseInsert('exams', {
      exam_name: examObj.exam_name,
      class_id: examObj.class_id || 'All Class',
      session: examObj.session || '2026-27',
      start_date: examObj.start_date || null,
      end_date: examObj.end_date || null,
      center_name: examObj.center_name || 'Main Academic Block - Hall A',
      subjects: examObj.subjects || [],
      routine: examObj.routine || []
    });
    return inserted?.[0]?.id || rawId;
  };

  const resolveTaskPayload = async (task) => {
    if (!task?.payload || typeof task.payload !== 'object') return task?.payload;
    const nextPayload = { ...task.payload };
    if (
      (task.table === 'fee_transactions' || task.table === 'marks' || task.table === 'attendance') &&
      nextPayload.student_id &&
      !UUID_RE.test(String(nextPayload.student_id))
    ) {
      nextPayload.student_id = await ensureSupabaseStudentUuid(nextPayload.student_id, task._studentSnapshot);
    }
    if (task.table === 'marks' && nextPayload.exam_id && !UUID_RE.test(String(nextPayload.exam_id))) {
      nextPayload.exam_id = await ensureSupabaseExamUuid(nextPayload.exam_id, task._examSnapshot);
    }
    return nextPayload;
  };

  const runAutoSync = async (silent = false) => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    setIsSyncing(true);
    try {
      const { syncedCount, remainingCount } = await flushSyncQueue({
        uploadDataUrlToR2: uploadQueuedPhotoDataUrl,
        resolveTaskPayload,
        onPhotoSynced: ({ localRefId, field, url }) => {
          if (localRefId === 'school_profile' && field) {
            setSchoolProfile((prev) => ({ ...prev, [field]: url }));
          } else if (localRefId) {
            setStudents((prev) => prev.map((s) => (s.id === localRefId ? { ...s, photo: url } : s)));
          }
        }
      });
      setPendingSyncCount(remainingCount);
      if (syncedCount > 0 && !silent) {
        showToast(`Back online! Synced ${syncedCount} offline change(s) to cloud.`);
      }
      if (isSupabaseConfigured() && getSupabaseSession()) {
        await hydrateFromSupabase();
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const queueOrSync = async (task) => {
    if (typeof navigator !== 'undefined' && navigator.onLine && isSupabaseConfigured()) {
      try {
        const resolvedPayload = await resolveTaskPayload(task);
        if (task.type === 'supabase_insert') {
          await supabaseInsert(task.table, resolvedPayload);
          return;
        }
        if (task.type === 'supabase_upsert') {
          await supabaseUpsert(task.table, resolvedPayload, task.onConflict);
          return;
        }
        if (task.type === 'supabase_update') {
          await supabaseUpdate(task.table, task.matchQuery, resolvedPayload);
          return;
        }
        if (task.type === 'supabase_delete') {
          await supabaseDelete(task.table, task.matchQuery);
          return;
        }
      } catch {
        // Fall through to offline queue on transient network error
      }
    }
    await enqueueSyncTask(task);
    const q = await getSyncQueue();
    setPendingSyncCount(q.length);
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      const cached = await loadOfflineCache('erp_state');
      if (mounted && cached) {
        if (Array.isArray(cached.students) && cached.students.length) setStudents(cached.students);
        if (Array.isArray(cached.teachers) && cached.teachers.length) setTeachers(cached.teachers);
        if (Array.isArray(cached.feeTransactions)) setFeeTransactions(cached.feeTransactions);
        if (Array.isArray(cached.attendanceList)) setAttendanceList(cached.attendanceList);
        if (Array.isArray(cached.exams) && cached.exams.length) setExams(cached.exams);
        if (Array.isArray(cached.marks)) setMarks(cached.marks);
        if (Array.isArray(cached.expenses)) setExpenses(cached.expenses);
        if (Array.isArray(cached.notices)) setNotices(cached.notices);
        if (cached.schoolProfile) setSchoolProfile(cached.schoolProfile);
        if (cached.feeStructure && typeof cached.feeStructure === 'object') {
          setFeeStructure((prev) => ({
            tuitionByClass: { ...prev.tuitionByClass, ...(cached.feeStructure.tuitionByClass || {}) },
            transportByPlace: Array.isArray(cached.feeStructure.transportByPlace)
              ? cached.feeStructure.transportByPlace
              : prev.transportByPlace
          }));
        }
      }
      const q = await getSyncQueue();
      if (mounted) {
        setPendingSyncCount(q.length);
        offlineReadyRef.current = true;
        if (navigator.onLine && q.length > 0) {
          await runAutoSync(true);
        } else if (navigator.onLine && isSupabaseConfigured() && getSupabaseSession()) {
          await hydrateFromSupabase();
        }
      }
    })();

    const onOnline = () => {
      setIsOnline(true);
      runAutoSync(false);
    };
    const onOffline = () => {
      setIsOnline(false);
      showToast('Offline Mode: Changes are saved locally and will auto-sync when online.');
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      mounted = false;
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    if (!offlineReadyRef.current) return;
    saveOfflineCache('erp_state', {
      students,
      teachers,
      feeTransactions,
      attendanceList,
      exams,
      marks,
      expenses,
      notices,
      schoolProfile,
      feeStructure
    });
  }, [students, teachers, feeTransactions, attendanceList, exams, marks, expenses, notices, schoolProfile, feeStructure]);

  const handleStudentPhoto = async (e, setter, studentIdRef = null) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file.');
      return;
    }

    try {
      const { url, sizeBytes, isWebP, storage, pendingUpload } = await uploadStudentPhoto(file);
      setter(url);
      if (pendingUpload) {
        await enqueueSyncTask({
          type: 'r2_upload',
          dataUrl: url,
          folder: 'edusphere/students',
          localRefId: studentIdRef || 'pending_student',
          field: 'photo'
        });
        const q = await getSyncQueue();
        setPendingSyncCount(q.length);
        showToast(`Offline: Photo saved locally (${(sizeBytes / 1024).toFixed(0)} KB). Will upload when online.`);
      } else {
        showToast(
          `Photo ${storage === 'cloudinary' ? 'uploaded to Cloudinary' : storage === 'r2' ? 'uploaded to R2' : 'optimized'}: ${(sizeBytes / 1024).toFixed(0)} KB ${isWebP ? 'WebP' : 'JPEG'}`
        );
      }
    } catch (err) {
      showToast(err?.message || 'Could not process the selected image.');
    }
  };

  const handleStudentOffWhiteBg = async (currentPhoto, setter, studentIdRef = null) => {
    if (!currentPhoto || isRemovingStudentBg) return;
    setIsRemovingStudentBg(true);
    try {
      const { url, sizeBytes, pendingUpload } = await applyOffWhiteBackgroundAndUpload(currentPhoto, 'edusphere/students');
      setter(url);
      if (pendingUpload) {
        await enqueueSyncTask({
          type: 'r2_upload',
          dataUrl: url,
          folder: 'edusphere/students',
          localRefId: studentIdRef || 'pending_student',
          field: 'photo'
        });
        const q = await getSyncQueue();
        setPendingSyncCount(q.length);
      }
      showToast(`Off-white background applied (${Math.round((sizeBytes || 0) / 1024)} KB).`);
    } catch (err) {
      showToast(err?.message || 'Could not remove background.');
    } finally {
      setIsRemovingStudentBg(false);
    }
  };

  const triggerPrint = () => {
    window.print();
  };

  const handleBrandingUpload = async (e, field) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file.');
      return;
    }

    try {
      const { url, sizeBytes, isWebP, storage, pendingUpload } = await uploadSchoolBranding(
        file,
        field === 'logo_url' ? 512 : 900
      );
      const updatedProfile = { ...schoolProfile, [field]: url };
      setSchoolProfile(updatedProfile);
      queueOrSync({
        type: 'supabase_upsert',
        table: 'school_settings',
        onConflict: 'id',
        payload: {
          id: 'default',
          school_name: updatedProfile.school_name,
          affiliation_no: updatedProfile.affiliation_no,
          dise_no: updatedProfile.dise_no,
          address: updatedProfile.address,
          phone: updatedProfile.phone,
          controller_name: updatedProfile.controller_name,
          principal_name: updatedProfile.principal_name,
          logo_url: updatedProfile.logo_url || null,
          seal_url: updatedProfile.seal_url || null,
          principal_signature_url: updatedProfile.principal_signature_url || null,
        }
      });
      if (pendingUpload) {
        await enqueueSyncTask({
          type: 'r2_upload',
          dataUrl: url,
          folder: 'edusphere/branding',
          localRefId: 'school_profile',
          field
        });
        const q = await getSyncQueue();
        setPendingSyncCount(q.length);
        showToast(`Offline: ${field === 'logo_url' ? 'School logo' : field === 'seal_url' ? 'School seal' : 'Signature'} saved locally. Will upload when online.`);
      } else {
        showToast(
          `${field === 'logo_url' ? 'School logo' : field === 'seal_url' ? 'School seal' : 'Signature'} ${storage === 'cloudinary' ? 'uploaded to Cloudinary' : storage === 'r2' ? 'uploaded to R2' : 'ready'}: ${(sizeBytes / 1024).toFixed(0)} KB ${isWebP ? 'WebP' : 'JPEG'}`
        );
      }
    } catch (err) {
      showToast(err?.message || 'Could not process the selected image.');
    }
  };

  const updateRoutineRow = (examId, rowId, patch) => {
    setExams((prev) => prev.map((exam) => {
      if (exam.id !== examId) return exam;
      const routine = exam.routine !== undefined ? exam.routine : buildRoutine();
      return {
        ...exam,
        routine: routine.map((row) => (row.id === rowId ? { ...row, ...patch } : row)),
      };
    }));
  };

  const deleteRoutineRow = (examId, rowId) => {
    setExams((prev) => prev.map((exam) => {
      if (exam.id !== examId) return exam;
      const routine = exam.routine !== undefined ? exam.routine : buildRoutine();
      return {
        ...exam,
        routine: routine.filter((row) => row.id !== rowId),
      };
    }));
    showToast('Routine date/subject removed.');
  };

  const addRoutineRow = (examId) => {
    const newId = `sub-routine-${Date.now()}`;
    const newRow = {
      id: newId,
      code: '',
      name: 'NEW SUBJECT',
      date: new Date().toISOString().split('T')[0],
      day: 'Monday',
      time: '09:30 AM - 12:30 PM',
      maxTotal: 50,
      type: 'Theory'
    };
    setExams((prev) => prev.map((exam) => {
      if (exam.id !== examId) return exam;
      const routine = exam.routine !== undefined ? exam.routine : buildRoutine();
      return {
        ...exam,
        routine: [...routine, newRow],
      };
    }));
    showToast('New date & subject added.');
  };

  const resetRoutine = (examId) => {
    if (!window.confirm('Reset this exam routine to default subjects and dates?')) return;
    setExams((prev) => prev.map((exam) => {
      if (exam.id !== examId) return exam;
      return {
        ...exam,
        routine: buildRoutine(),
      };
    }));
    showToast('Routine reset to default.');
  };

  const parseCsvLine = (line) => {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  };

  const sanitizeText = (value, maxLen = 180) =>
    String(value ?? '').replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);

  const escapeCsvCell = (value) => {
    let str = value == null ? '' : String(value);
    // Prevent CSV formula injection in Excel / Google Sheets
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`;
    }
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const handleExportStudentsCsv = () => {
    const q = studentSearchQuery.toLowerCase();
    const filtered = students.filter(stu => {
      const matchesSearch = stu.full_name.toLowerCase().includes(q) ||
        stu.registration_id.toLowerCase().includes(q) ||
        (stu.mobile_no || '').includes(studentSearchQuery) ||
        (stu.pen_number || '').toLowerCase().includes(q) ||
        (stu.apaar_id || '').toLowerCase().includes(q);
      const matchesClass = studentClassFilter === 'All' || stu.class_id === studentClassFilter;
      return matchesSearch && matchesClass;
    });

    const headers = [
      'registration_id',
      'roll_no',
      'full_name',
      'pen_number',
      'apaar_id',
      'class_id',
      'section',
      'father_name',
      'mother_name',
      'dob',
      'gender',
      'blood_group',
      'aadhar_no',
      'category',
      'religion',
      'mobile_no',
      'alternative_number',
      'address',
      'road_side_landmark',
      'distance_from_school',
      'car_needed',
      'parent_qualification',
      'admission_date',
      'status'
    ];

    const csvRows = [
      headers.join(','),
      ...filtered.map((stu) => headers.map((h) => escapeCsvCell(stu[h])).join(','))
    ];

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `students_directory_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${filtered.length} student(s) to CSV.`);
  };

  const handleImportStudentsCsv = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('CSV file is too large (max 2 MB allowed).');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = String(event.target?.result || '');
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length < 2) {
          showToast('CSV file must include a header row and at least one student row.');
          return;
        }
        const rawHeaders = parseCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/\s+/g, '_'));
        const imported = [];

        for (let i = 1; i < Math.min(lines.length, 2001); i++) {
          const cols = parseCsvLine(lines[i]);
          if (!cols.some(Boolean)) continue;
          const row = {};
          rawHeaders.forEach((h, idx) => {
            row[h] = sanitizeText(cols[idx] ?? '');
          });

          const fullName = row.full_name || row.student_name || row.name;
          if (!fullName) continue;

          const mobile = row.mobile_no || row.phone || row.phone_no || '';
          const targetClass = row.class_id || row.class || 'Class 10';
          const existingAndImportedInClass = [
            ...students.filter(s => s.class_id === targetClass),
            ...imported.filter(s => s.class_id === targetClass)
          ];
          const nextClassRoll = existingAndImportedInClass.reduce(
            (max, s) => Math.max(max, Number(s.roll_no) || 0),
            0
          ) + 1;
          const newStu = {
            id: `stu-${Date.now()}-${i}`,
            registration_id: row.registration_id || `2027${String(1001 + students.length + imported.length).padStart(4, '0')}`,
            roll_no: Number(row.roll_no) || nextClassRoll,
            full_name: fullName,
            pen_number: row.pen_number || row.pen || '',
            apaar_id: row.apaar_id || row.apaar || '',
            father_name: row.father_name || '—',
            mother_name: row.mother_name || '—',
            dob: row.dob || '2012-01-01',
            gender: row.gender || 'Male',
            blood_group: row.blood_group || 'B+',
            aadhar_no: row.aadhar_no || '',
            class_id: row.class_id || row.class || 'Class 10',
            section: row.section || 'A',
            admission_date: row.admission_date || new Date().toISOString().split('T')[0],
            category: row.category || 'General',
            religion: row.religion || 'Hindu',
            address: row.address || '',
            mobile_no: mobile,
            phone: mobile,
            alternative_number: row.alternative_number || '',
            car_needed: row.car_needed || 'No',
            distance_from_school: row.distance_from_school || '',
            road_side_landmark: row.road_side_landmark || '',
            parent_qualification: row.parent_qualification || '',
            photo: null,
            status: row.status || 'Active',
            balance: 0
          };
          imported.push(newStu);
        }

        if (imported.length === 0) {
          showToast('No valid student records found in the CSV file.');
          return;
        }

        setStudents((prev) => [...imported, ...prev]);
        showToast(`Imported ${imported.length} student(s) from CSV!`);
      } catch {
        showToast('Failed to parse CSV file. Please check the format.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const playScanAudio = (isSuccess) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (isSuccess) {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1400, ctx.currentTime);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.12);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(280, ctx.currentTime);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.25);
      }
    } catch {
      // Audio playback blocked or unsupported, ignore
    }
  };

  const handleBarcodeScan = (rawCode) => {
    const raw = String(rawCode || '').trim();
    if (!raw) {
      showToast('⚠️ Please enter or scan a student ID.');
      playScanAudio(false);
      return;
    }

    const cleanDigits = raw.replace(/\D/g, '');
    const found = students.find((s) => {
      const sReg = String(s.registration_id || '').trim().toLowerCase();
      const sId = String(s.id || '').trim().toLowerCase();
      const rawLower = raw.toLowerCase();
      if (sReg === rawLower || sId === rawLower) return true;
      if (cleanDigits && sReg.replace(/\D/g, '') === cleanDigits) return true;
      if (cleanDigits && String(s.roll_no) === cleanDigits) return true;
      if (cleanDigits && cleanDigits.length >= 3 && (sReg.endsWith(cleanDigits) || ('2027' + cleanDigits) === sReg)) return true;
      return false;
    });

    if (found) {
      const todayStr = new Date().toISOString().split('T')[0];
      const alreadyMarked = attendanceList.find(
        (a) => a.student_id === found.id && a.date === todayStr
      );

      if (!alreadyMarked) {
        const timeStr = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        const newAtt = {
          id: `att-${Date.now()}`,
          student_id: found.id,
          date: todayStr,
          time: timeStr,
          status: 'Present',
          mode: 'Barcode Scan'
        };
        setAttendanceList([newAtt, ...attendanceList]);
        queueOrSync({
          type: 'supabase_upsert',
          table: 'attendance',
          onConflict: 'student_id,date',
          payload: {
            student_id: found.id,
            date: todayStr,
            time: newAtt.time,
            status: 'Present',
            mode: 'Barcode'
          },
          _studentSnapshot: found
        });
        showToast(`✅ Attendance Marked: ${found.full_name} (${found.registration_id})`);
        playScanAudio(true);
      } else {
        showToast(`ℹ️ ${found.full_name} is already marked Present today!`);
        playScanAudio(false);
      }
      setBarcodeInput('');
    } else {
      showToast(`⚠️ Student with ID "${raw}" not found!`);
      playScanAudio(false);
      setBarcodeInput('');
    }

    setTimeout(() => {
      barcodeInputRef.current?.focus();
    }, 60);
  };

  // USB Barcode Scanner global wedge listener & auto-focus
  useEffect(() => {
    if (activeView !== 'attendance') return;

    const timer = setTimeout(() => {
      barcodeInputRef.current?.focus();
    }, 80);

    let keyBuffer = '';
    let lastKeyTime = 0;

    const handleWindowKeyDown = (e) => {
      const target = e.target;
      const isOtherInput =
        target &&
        target !== barcodeInputRef.current &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');

      if (isOtherInput) return;

      const now = Date.now();
      const interval = now - lastKeyTime;
      lastKeyTime = now;

      // Scanners typically send an 'Enter' key at the end of the barcode
      if (e.key === 'Enter') {
        const codeToProcess = barcodeInputRef.current?.value || keyBuffer;
        if (codeToProcess && codeToProcess.trim()) {
          e.preventDefault();
          handleBarcodeScan(codeToProcess);
        }
        keyBuffer = '';
        return;
      }

      // Printable character
      if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
        // If gap between keys is large, reset buffer (not part of the same scan burst)
        if (interval > 150 && target !== barcodeInputRef.current) {
          keyBuffer = '';
        }

        keyBuffer += e.key;

        if (document.activeElement !== barcodeInputRef.current && barcodeInputRef.current) {
          barcodeInputRef.current.focus();
          setBarcodeInput(keyBuffer);
        }
      }
    };

    window.addEventListener('keydown', handleWindowKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleWindowKeyDown);
    };
  }, [activeView, attendanceList, students]);

  const totalStudentsCount = students.length;
  const todayPresentCount = attendanceList.filter(a => a.date === new Date().toISOString().split('T')[0] && (a.status === 'Present' || a.status === 'Late')).length;
  const todayIso = new Date().toISOString().split('T')[0];
  const todayFeesCollected = feeTransactions
    .filter((t) => t.date === todayIso)
    .reduce((acc, t) => acc + Number(t.amount_paid || 0), 0);
  const todayExpenses = expenses
    .filter((e) => e.date === todayIso)
    .reduce((acc, e) => acc + Number(e.amount || 0), 0);

  const activeStudentsCount = students.filter(s => s.status === 'Active').length;
  const totalFeesCollected = feeTransactions.reduce((acc, t) => acc + Number(t.amount_paid), 0);
  const totalPendingFees = students.reduce((acc, s) => acc + Number(s.balance || 0), 0);
  const totalMonthlyExpenses = expenses.reduce((acc, e) => acc + Number(e.amount), 0);

  const supabaseEnabled = isSupabaseConfigured();
  const r2Enabled = isCloudStorageConfigured();

  const hydrateFromSupabase = async () => {
    if (!supabaseEnabled) return;
    try {
      const [dbStudents, dbTeachers, dbExams, dbTxs, dbMarks, dbAttendance, dbExpenses, dbNotices, dbSettings] = await Promise.all([
        supabaseSelect('students', 'select=*&order=created_at.desc').catch(() => null),
        supabaseSelect('teachers', 'select=*&order=created_at.desc').catch(() => null),
        supabaseSelect('exams', 'select=*&order=created_at.desc').catch(() => null),
        supabaseSelect('fee_transactions', 'select=*&order=created_at.desc').catch(() => null),
        supabaseSelect('marks', 'select=*&order=created_at.desc').catch(() => null),
        supabaseSelect('attendance', 'select=*&order=date.desc').catch(() => null),
        supabaseSelect('expenses', 'select=*&order=date.desc').catch(() => null),
        supabaseSelect('notices', 'select=*&order=created_at.desc').catch(() => null),
        supabaseSelect('school_settings', 'select=*&id=eq.default&limit=1').catch(() => null),
      ]);
      if (Array.isArray(dbStudents) && dbStudents.length > 0) {
        setStudents(dbStudents.map((s) => ({ ...s, photo: s.photo_url || s.photo || '' })));
      }
      let mappedTeachers = [];
      if (Array.isArray(dbTeachers) && dbTeachers.length > 0) {
        mappedTeachers = dbTeachers.map((t) => ({ ...t, photo: t.photo_url || t.photo || '' }));
        setTeachers(mappedTeachers);
      }
      if (Array.isArray(dbExams) && dbExams.length > 0) {
        setExams(dbExams);
        setSelectedExamId((prev) => (dbExams.some((ex) => ex.id === prev) ? prev : dbExams[0].id));
      }
      if (Array.isArray(dbTxs) && dbTxs.length > 0) setFeeTransactions(dbTxs);
      if (Array.isArray(dbMarks) && dbMarks.length > 0) setMarks(dbMarks);
      if (Array.isArray(dbAttendance) && dbAttendance.length > 0) setAttendanceList(dbAttendance);
      if (Array.isArray(dbExpenses) && dbExpenses.length > 0) setExpenses(dbExpenses);
      if (Array.isArray(dbNotices) && dbNotices.length > 0) setNotices(dbNotices);
      if (Array.isArray(dbSettings) && dbSettings[0]) {
        const { fee_structure, ...brandingFields } = dbSettings[0];
        setSchoolProfile((prev) => ({ ...prev, ...brandingFields }));
        if (fee_structure && typeof fee_structure === 'object' && Object.keys(fee_structure).length > 0) {
          setFeeStructure((prev) => ({
            tuitionByClass: { ...prev.tuitionByClass, ...(fee_structure.tuitionByClass || {}) },
            transportByPlace: Array.isArray(fee_structure.transportByPlace)
              ? fee_structure.transportByPlace
              : prev.transportByPlace
          }));
        }
      }
      const activeSession = getSupabaseSession();
      if (activeSession) {
        if (activeSession.user?.id) {
          const roleRows = await supabaseSelect(
            'profiles',
            `select=role&id=eq.${encodeURIComponent(activeSession.user.id)}&limit=1`
          ).catch(() => null);
          if (Array.isArray(roleRows) && roleRows[0]?.role) {
            setUserRole(roleRows[0].role === 'super_admin' ? 'super_admin' : 'teacher');
          }
        }
        const sessionEmail = String(activeSession.user?.email || '').trim().toLowerCase();
        if (sessionEmail) {
          const teacherList = mappedTeachers.length > 0 ? mappedTeachers : teachers;
          const exactTeacher = teacherList.find((t) => String(t.email || '').trim().toLowerCase() === sessionEmail);
          if (exactTeacher) {
            setLoggedInTeacher(exactTeacher);
          } else {
            const fallbackName = activeSession.user?.user_metadata?.full_name || sessionEmail.split('@')[0];
            setLoggedInTeacher({
              id: activeSession.user?.id || sessionEmail,
              full_name: fallbackName,
              email: sessionEmail,
              designation: 'Faculty Member',
              subject: ''
            });
          }
        }
        const assigned = normalizeTeacherAssignments(await fetchMyAssignedClasses());
        setTeacherAssignedClasses(assigned);
        const firstSpecific = assigned.find((a) => a.class_id !== 'All Class');
        if (firstSpecific) {
          setMarksEntryClass((prev) =>
            assigned.some((a) => a.class_id === prev || a.class_id === 'All Class') ? prev : firstSpecific.class_id
          );
          if (firstSpecific.section !== 'All') {
            setMarksEntrySection(firstSpecific.section);
          }
        }
      }
    } catch {
      // Keep local state fallback if Supabase tables are empty or unreachable
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (loginRole === 'admin') {
      const username = loginForm.username.trim();
      const password = loginForm.password;

      if (supabaseEnabled) {
        try {
          const { role } = await supabaseSignIn(username, password);
          if (role !== 'super_admin') {
            await supabaseSignOut();
            setLoginError('Access denied: Administrator privileges required.');
            return;
          }
          setLoginError('');
          setUserRole('super_admin');
          setLoginForm({ username: '', password: '' });
          setActiveView('dashboard');
          setCurrentView('dashboard');
          await hydrateFromSupabase();
          showToast('Signed in via Supabase Auth as Administrator.');
          return;
        } catch (err) {
          setLoginError(err?.message || 'Supabase authentication failed.');
          return;
        }
      }

      // Local demo mode fallback (only active when Supabase env vars are not configured)
      if (username.toLowerCase() !== 'admin' || password !== 'admin123') {
        setLoginError('Invalid administrator credentials. Please check and try again.');
        return;
      }
      setLoginError('');
      setUserRole('super_admin');
      try { sessionStorage.setItem('edusphere_demo_logged_in', '1'); } catch {}
      setLoginForm({ username: '', password: '' });
      setActiveView('dashboard');
      setCurrentView('dashboard');
      showToast('Signed in successfully (Local Demo Mode).');
    } else {
      // Teacher Login: User ID = Mobile Number, Password = Date of Birth (DOB)
      const inputUser = loginForm.username.trim();
      const inputPass = loginForm.password.trim();

      if (supabaseEnabled) {
        if (!inputUser.includes('@') || !inputPass) {
          setLoginError('Please enter your registered Teacher Email and Password.');
          return;
        }
        try {
          const { role, user } = await supabaseSignIn(inputUser, inputPass);
          if (role !== 'teacher' && role !== 'super_admin') {
            await supabaseSignOut();
            setLoginError('Access denied: Teacher or Administrator account required.');
            return;
          }
          setLoginError('');
          setUserRole(role === 'super_admin' ? 'super_admin' : 'teacher');
          const matchedByEmail = teachers.find((t) => (t.email || '').toLowerCase() === inputUser.toLowerCase());
          setLoggedInTeacher(
            matchedByEmail || {
              id: user?.id || inputUser,
              full_name: user?.user_metadata?.full_name || inputUser.split('@')[0],
              email: inputUser,
              designation: 'Faculty Member',
              subject: ''
            }
          );
          const assigned = role === 'super_admin' ? [] : normalizeTeacherAssignments(await fetchMyAssignedClasses());
          setTeacherAssignedClasses(assigned);
          const firstSpecific = assigned.find((a) => a.class_id !== 'All Class');
          if (firstSpecific) {
            setMarksEntryClass(firstSpecific.class_id);
            setMarksEntrySection(firstSpecific.section || 'All');
          }
          setLoginForm({ username: '', password: '' });
          setActiveView('dashboard');
          setCurrentView('dashboard');
          await hydrateFromSupabase();
          showToast('Signed in via Supabase Auth.');
          return;
        } catch (err) {
          setLoginError(err?.message || 'Supabase authentication failed.');
          return;
        }
      }

      // Fallback demo credentials (local mode only)
      if (!supabaseEnabled && inputUser.toLowerCase() === 'teacher' && inputPass === 'teacher123') {
        setLoginError('');
        setUserRole('teacher');
        setLoggedInTeacher(teachers[0] || INITIAL_TEACHERS[0]);
        setLoginForm({ username: '', password: '' });
        setActiveView('dashboard');
        setCurrentView('dashboard');
        showToast('Signed in as Faculty Member (Demo Mode)');
        return;
      }

      const cleanInputMobile = inputUser.replace(/[^0-9]/g, '');
      if (!cleanInputMobile) {
        setLoginError('Please enter your registered 10-digit mobile number.');
        return;
      }

      // Match teacher by registered mobile number
      const matchedTeacher = teachers.find((t) => {
        const cleanTeacherMobile = (t.mobile_no || '').replace(/[^0-9]/g, '');
        return (
          cleanTeacherMobile &&
          (cleanTeacherMobile === cleanInputMobile ||
            cleanInputMobile.endsWith(cleanTeacherMobile) ||
            cleanTeacherMobile.endsWith(cleanInputMobile))
        );
      });

      if (!matchedTeacher) {
        setLoginError('No faculty record found with this mobile number. Please check your registered number.');
        return;
      }

      // Match password against Date of Birth (DOB)
      // Formats supported: YYYY-MM-DD, DD-MM-YYYY, DD/MM/YYYY, DDMMYYYY, YYYYMMDD
      const teacherDob = matchedTeacher.dob || '';
      let isDobMatch = false;

      if (teacherDob) {
        const parts = teacherDob.split('-');
        if (parts.length === 3) {
          const [y, m, d] = parts;
          const allowedVariations = [
            teacherDob,               // 1988-01-15
            `${d}-${m}-${y}`,         // 15-01-1988
            `${d}/${m}/${y}`,         // 15/01/1988
            `${y}/${m}/${d}`,         // 1988/01/15
            `${y}${m}${d}`,           // 19880115
            `${d}${m}${y}`,           // 15011988
            `${parseInt(d, 10)}-${parseInt(m, 10)}-${y}`,
            `${parseInt(d, 10)}/${parseInt(m, 10)}/${y}`,
          ];
          const cleanPass = inputPass.replace(/[^0-9]/g, '');
          isDobMatch =
            allowedVariations.includes(inputPass) ||
            cleanPass === `${y}${m}${d}` ||
            cleanPass === `${d}${m}${y}`;
        } else {
          isDobMatch = inputPass === teacherDob;
        }
      }

      if (!isDobMatch) {
        setLoginError('Incorrect password. Please enter your Date of Birth (e.g. 15-01-1988 or 1988-01-15).');
        return;
      }

      setLoginError('');
      setUserRole('teacher');
      setLoggedInTeacher(matchedTeacher);
      setLoginForm({ username: '', password: '' });
      setActiveView('dashboard');
      setCurrentView('dashboard');
      showToast(`Welcome, ${matchedTeacher.full_name}! Signed in successfully.`);
    }
  };

  const handleLogout = () => {
    supabaseSignOut();
    try {
      sessionStorage.removeItem('edusphere_demo_logged_in');
      sessionStorage.removeItem('edusphere_active_view');
      sessionStorage.removeItem('edusphere_user_role');
    } catch {
      // Ignore storage errors
    }
    setTeacherAssignedClasses([]);
    setLoginForm({ username: '', password: '' });
    setLoginError('');
    setCurrentView('landing');
  };

  if (currentView === 'landing') {
    const account = {
      label: loginRole === 'admin' ? 'Administrator' : 'Teacher',
    };

    return (
      <div className="min-h-screen bg-[#060a13] font-sans selection:bg-indigo-500 selection:text-white relative overflow-hidden flex items-center justify-center p-4 sm:p-6 lg:p-10">
        {/* Animated Ambient Aurora Glow Orbs */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-gradient-to-br from-emerald-600/35 to-teal-600/25 blur-[120px] pointer-events-none animate-float-slow" />
        <div className="absolute top-1/4 -right-28 w-96 h-96 rounded-full bg-gradient-to-br from-cyan-400/25 to-emerald-600/20 blur-[130px] pointer-events-none animate-float-reverse" />
        <div className="absolute -bottom-32 left-1/3 w-96 h-96 rounded-full bg-gradient-to-br from-teal-500/20 to-cyan-700/20 blur-[120px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-emerald-900/15 blur-[160px] pointer-events-none" />

        <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          {/* Brand panel */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8 text-white p-4 sm:p-6">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-white p-1 flex items-center justify-center shadow-lg border border-white/20 overflow-hidden shrink-0">
                {schoolProfile.logo_url ? (
                  <img src={schoolProfile.logo_url} alt="School Logo" className="w-full h-full object-contain" />
                ) : (
                  <KALogo />
                )}
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-tight">
                  Karchadanga Kalachand Academy
                </h1>
                <p className="text-xs text-cyan-300 font-mono tracking-wide">EduSphere ERP • Session 2026-27</p>
              </div>
            </div>

            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-bold shadow-sm backdrop-blur-md">
                <ShieldCheck className="w-4 h-4 text-cyan-300" /> Secure Role-Based Access
              </span>
              <h2 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight leading-tight text-white">
                One portal for your{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-indigo-300 to-pink-400 bg-clip-text text-transparent drop-shadow-sm">
                  entire school.
                </span>
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed max-w-md">
                Sign in with your Administrator or Faculty credentials to manage admissions, digital attendance, fees, exams, and print-ready ID cards.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { icon: Users, title: 'Students & CRM', desc: 'Admissions & records', glow: 'text-cyan-300' },
                { icon: CreditCard, title: 'Fees & Receipts', desc: 'Dues & collections', glow: 'text-indigo-300' },
                { icon: QrCode, title: 'Attendance', desc: 'Barcode scan terminal', glow: 'text-emerald-300' },
                { icon: Award, title: 'Exams & Results', desc: 'Marks & admit cards', glow: 'text-pink-300' }
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-2xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 hover:border-white/20 p-3.5 backdrop-blur-xl transition duration-300 shadow-glass-sm"
                >
                  <item.icon className={`w-5 h-5 ${item.glow} mt-0.5 shrink-0`} />
                  <div>
                    <div className="text-xs font-bold text-white">{item.title}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-xs text-slate-500 font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>© 2026 Karchadanga Kalachand Academy • Estd 2017 • DISE 19061515304</span>
            </div>
          </div>

          {/* Right Login Form Card (Modern Gradient Glassmorphism) */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="w-full max-w-md glass-panel-elevated rounded-3xl p-7 sm:p-9 shadow-2xl relative border border-white/20 backdrop-blur-3xl text-white">
              <div className="mb-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-[10px] font-black uppercase tracking-wider mb-2">
                  <Sparkles className="w-3 h-3 text-cyan-300" />
                  Modern Gradient Authentication
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Welcome back</h2>
                <p className="text-xs text-slate-300 mt-1 font-medium">Sign in to continue to the school dashboard.</p>
              </div>

              {/* Role Switcher Pill */}
              <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-black/40 border border-white/10 mb-6 backdrop-blur-md">
                {[
                  { id: 'admin', label: 'Admin', icon: ShieldCheck },
                  { id: 'teacher', label: 'Teacher', icon: User }
                ].map((role) => (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => {
                      setLoginRole(role.id);
                      setLoginError('');
                      setLoginForm({ username: '', password: '' });
                    }}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-black transition-all duration-200 ${
                      loginRole === role.id
                        ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white shadow-lg shadow-emerald-500/30 font-black'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <role.icon className="w-4 h-4" /> {role.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-[11px] uppercase font-bold tracking-wider text-slate-300 mb-1.5">
                    {loginRole === 'teacher' ? (supabaseEnabled ? 'Teacher Email' : 'Mobile Number (User ID)') : supabaseEnabled ? 'Admin Email' : 'Username'}
                  </label>
                  <div className="relative">
                    {loginRole === 'teacher' && !supabaseEnabled ? (
                      <Phone className="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    ) : (
                      <User className="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    )}
                    <input
                      type={supabaseEnabled ? 'email' : 'text'}
                      autoComplete="username"
                      value={loginForm.username}
                      onChange={(e) => {
                        setLoginForm((prev) => ({ ...prev, username: e.target.value }));
                        setLoginError('');
                      }}
                      placeholder={
                        loginRole === 'teacher'
                          ? supabaseEnabled
                            ? 'Enter Supabase teacher email'
                            : 'Enter 10-digit mobile number (e.g. 9830112233)'
                          : supabaseEnabled
                            ? 'Enter Supabase admin email'
                            : 'Enter admin username'
                      }
                      className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-sm font-semibold text-white placeholder:text-slate-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase font-bold tracking-wider text-slate-300 mb-1.5">
                    {loginRole === 'teacher' && !supabaseEnabled ? 'Password (Date of Birth)' : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={loginForm.password}
                      onChange={(e) => {
                        setLoginForm((prev) => ({ ...prev, password: e.target.value }));
                        setLoginError('');
                      }}
                      placeholder={
                        loginRole === 'teacher' && !supabaseEnabled
                          ? 'Enter Date of Birth (e.g. 15-01-1988 or 1988-01-15)'
                          : 'Enter your password'
                      }
                      className="w-full pl-10 pr-11 py-3 rounded-xl glass-input text-sm font-semibold text-white placeholder:text-slate-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <div className="flex items-start gap-2 rounded-xl bg-rose-500/20 border border-rose-500/40 p-3 text-xs font-bold text-rose-300 shadow-sm backdrop-blur-md">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                    <span>{loginError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl glass-button-glow text-white text-sm font-black flex items-center justify-center gap-2 shadow-lg"
                >
                  <LogIn className="w-4 h-4" /> Sign in as {account.label}
                </button>
              </form>

              {/* Demo Credentials Box (Shown only in Local Demo Mode) */}
              {!supabaseEnabled && (
                <div className="mt-4 rounded-2xl bg-white/[0.06] border border-white/10 p-3.5 text-xs text-slate-300 backdrop-blur-md">
                  <span className="font-black uppercase tracking-wider text-[10px] text-cyan-400 block mb-1">
                    Demo {account.label} access
                  </span>
                  {loginRole === 'teacher' ? (
                    <div className="flex items-center gap-2 flex-wrap text-slate-200">
                      <span>Mobile:</span>
                      <span className="font-mono font-bold px-1.5 py-0.5 rounded bg-black/50 border border-white/15 text-cyan-300">9830112233</span>
                      <span>• DOB:</span>
                      <span className="font-mono font-bold px-1.5 py-0.5 rounded bg-black/50 border border-white/15 text-cyan-300">15-01-1988</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 flex-wrap text-slate-200">
                      <span>User:</span>
                      <span className="font-mono font-bold px-1.5 py-0.5 rounded bg-black/50 border border-white/15 text-cyan-300">admin</span>
                      <span>• Password:</span>
                      <span className="font-mono font-bold px-1.5 py-0.5 rounded bg-black/50 border border-white/15 text-cyan-300">admin123</span>
                    </div>
                  )}
                </div>
              )}

              <div className="text-center text-[11px] text-slate-400 font-medium mt-5 space-x-2">
                <span>Protected portal • Karchadanga Kalachand Academy</span>
                <span>•</span>
                <button type="button" onClick={() => setLegalModal('privacy')} className="underline hover:text-white transition">
                  Privacy Policy
                </button>
                <span>•</span>
                <button type="button" onClick={() => setLegalModal('terms')} className="underline hover:text-white transition">
                  Terms
                </button>
              </div>
            </div>
          </div>
        </div>
        <LegalPolicyModal mode={legalModal} onClose={() => setLegalModal(null)} schoolProfile={schoolProfile} />
      </div>
    );
  }

  const isTeacher = userRole === 'teacher';

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
    { id: 'students', label: 'Students & CRM', icon: Users },
    { id: 'teachers-staff', label: 'Teachers & Staff', icon: GraduationCap },
    { id: 'administration', label: 'Administration', icon: ShieldCheck },
    { id: 'fees', label: 'Fee Management', icon: CreditCard },
    { id: 'attendance', label: 'Barcode Attendance', icon: QrCode },
    { id: 'exams', label: 'Exams & Schedule', icon: Award },
    { id: 'marks-entry', label: 'Marks Entry', icon: CheckCircle2 },
    { id: 'admit-card', label: 'Admit Cards', icon: FileText },
    { id: 'id-cards', label: 'ID Cards', icon: IdCardIcon },
    { id: 'birthday-card', label: 'Birthday Cards', icon: Cake },
    { id: 'marksheet', label: 'Marksheet & Results', icon: BookOpen },
    { id: 'expenses-notices', label: 'Expenses & Notices', icon: Bell },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'schema', label: 'Supabase DB & RLS', icon: Database }
  ].filter((item) => !isTeacher || TEACHER_VIEWS.includes(item.id));

  const updateMarkScore = (sub, field, rawValue, targetStudentId = marksEntryStudentId) => {
    if (!targetStudentId || !sub) return;
    const targetStudent = students.find((s) => s.id === targetStudentId) || null;
    if (
      isTeacher &&
      (!targetStudent || !canTeacherAccessClassSection(targetStudent.class_id, targetStudent.section))
    ) {
      showToast('Access denied: You can only enter marks for your assigned class & section.');
      return;
    }
    const max = field === 'theory_marks_obtained' ? sub.maxTheory : sub.maxPractical;
    const value = Math.max(0, Math.min(Number(rawValue) || 0, max));
    const existing = marks.find(
      m => m.student_id === targetStudentId && m.exam_id === selectedExamId && m.subject_id === sub.id
    );
    const nextRecord = existing
      ? { ...existing, [field]: value }
      : {
          id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          student_id: targetStudentId,
          exam_id: selectedExamId,
          subject_id: sub.id,
          theory_marks_obtained: field === 'theory_marks_obtained' ? value : 0,
          practical_marks_obtained: field === 'practical_marks_obtained' ? value : 0,
          total_max_marks: sub.maxTotal
        };
    if (existing) {
      setMarks(marks.map(m => m.id === existing.id ? nextRecord : m));
    } else {
      setMarks([...marks, nextRecord]);
    }
    const targetExam = exams.find((ex) => ex.id === selectedExamId) || null;
    queueOrSync({
      type: 'supabase_upsert',
      table: 'marks',
      onConflict: 'student_id,exam_id,subject_id',
      payload: {
        student_id: nextRecord.student_id,
        exam_id: nextRecord.exam_id,
        subject_id: nextRecord.subject_id,
        theory_marks_obtained: nextRecord.theory_marks_obtained,
        practical_marks_obtained: nextRecord.practical_marks_obtained,
        total_max_marks: nextRecord.total_max_marks || 50
      },
      _studentSnapshot: targetStudent,
      _examSnapshot: targetExam
    });
  };

  const activeExam = exams.find((exam) => exam.id === selectedExamId);
  const marksEntrySubjects = activeExam?.subjects?.length
    ? activeExam.subjects
        .filter((sub) => sub.enabled !== false)
        .map((sub) => ({
          id: sub.id,
          code: sub.code,
          name: sub.name,
          maxTheory: Number(sub.writtenMarks) || 0,
          maxPractical: Number(sub.oralMarks) || 0,
          maxTotal: Number(sub.fullMarks) || 0
        }))
    : SUBJECTS_LIST;

  const filteredAdmitStudents = students.filter((s) => {
    const matchClass = admitClass === 'All' || s.class_id === admitClass;
    const matchSection = admitSection === 'All' || s.section === admitSection;
    return matchClass && matchSection;
  });

  const filteredIdCardStudents = students.filter((s) => {
    const matchClass = idCardClass === 'All' || s.class_id === idCardClass;
    const matchSection = idCardSection === 'All' || s.section === idCardSection;
    return matchClass && matchSection;
  });

  return (
    <div className={`min-h-screen md:h-screen md:overflow-hidden ${dashboardTheme === 'lullo-light' ? 'theme-lullo-light text-[#2b211a]' : 'theme-v7-dark text-slate-100'} flex flex-col md:flex-row font-sans selection:bg-emerald-600 selection:text-white relative overflow-x-clip transition-colors duration-500`}>
      {/* Ambient Aurora Glow Orbs for Glassmorphism Refraction */}
      <div className="no-print fixed -top-40 -left-40 w-96 h-96 rounded-full bg-emerald-500/15 blur-[120px] pointer-events-none animate-float-slow z-0" />
      <div className="no-print fixed top-1/3 -right-28 w-96 h-96 rounded-full bg-teal-500/12 blur-[130px] pointer-events-none animate-float-reverse z-0" />
      <div className="no-print fixed -bottom-40 left-1/3 w-96 h-96 rounded-full bg-emerald-500/15 blur-[120px] pointer-events-none z-0" />
      <div className="no-print fixed bottom-10 right-1/4 w-80 h-80 rounded-full bg-amber-500/10 blur-[100px] pointer-events-none z-0" />

      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 glass-dark-card text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-white/20 flex items-center gap-3 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Mobile Header Bar (Fixed at top so it never scrolls out of view) */}
      <div className="no-print md:hidden glass-header px-4 py-3 flex items-center justify-between fixed top-0 left-0 right-0 z-50">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-white p-0.5 flex items-center justify-center shadow-md border border-white/20 overflow-hidden shrink-0">
            {schoolProfile.logo_url ? (
              <img src={schoolProfile.logo_url} alt="School Logo" className="w-full h-full object-contain" />
            ) : (
              <KALogo />
            )}
          </div>
          <div className="min-w-0">
            <span className="text-base sm:text-lg font-black block tracking-tight leading-tight truncate">Karchadanga Kalachand Academy</span>
            <span className="text-[9px] text-emerald-400 font-mono font-bold">ERP 2026-27</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-xl glass-panel text-slate-200 border border-white/10 shadow-sm"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>
      <div className="no-print md:hidden h-16 shrink-0" aria-hidden="true" />

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xl flex flex-col">
          <div className="p-4 flex items-center justify-between border-b border-white/10 bg-slate-950/80">
            <span className="text-sm font-bold text-white">Menu Navigation</span>
            <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 p-4 space-y-1.5 overflow-y-auto bg-slate-950/90">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveView(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition ${
                  activeView === item.id
                    ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white shadow-lg shadow-emerald-500/30'
                    : 'text-slate-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            ))}
            <button
              onClick={handleLogout}
              className="w-full mt-4 py-3 rounded-xl bg-white/10 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 border border-white/15"
            >
              <span>← Sign Out</span>
            </button>
          </div>
        </div>
      )}

      {/* Desktop Sidebar Navigation (Frozen / Fixed) */}
      <aside
        className={`no-print hidden md:flex md:fixed md:top-0 md:left-0 md:bottom-0 md:h-screen glass-sidebar text-slate-300 flex-col shrink-0 overflow-hidden transition-[width] duration-300 ease-in-out z-30 ${
          isSidebarOpen ? 'w-64 lg:w-72' : 'w-0'
        }`}
      >
        <div
          className={`w-64 lg:w-72 h-full flex flex-col shrink-0 transition-all duration-300 ease-in-out ${
            isSidebarOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'
          }`}
        >
          <div className="p-5 border-b border-white/10 flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white p-0.5 flex items-center justify-center shadow-lg border border-white/20 overflow-hidden shrink-0">
              {schoolProfile.logo_url ? (
                <img src={schoolProfile.logo_url} alt="School Logo" className="w-full h-full object-contain" />
              ) : (
                <KALogo />
              )}
            </div>
            <div>
              <h2 className="text-base lg:text-lg font-black text-white tracking-tight leading-snug">Karchadanga Kalachand Academy</h2>
              <p className="text-[10px] text-cyan-300 font-mono tracking-wide">SESSION 2026-27 • ERP</p>
            </div>
          </div>

          <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                  activeView === item.id
                    ? 'bg-gradient-to-r from-emerald-600/40 via-teal-500/30 to-cyan-500/20 text-white border border-emerald-400/50 shadow-lg shadow-emerald-500/20 backdrop-blur-md font-black'
                    : 'text-slate-400 hover:bg-white/[0.06] hover:text-white border border-transparent'
                }`}
              >
                <item.icon className={`w-4 h-4 shrink-0 ${activeView === item.id ? 'text-cyan-300' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-white/10 space-y-2">
            <button
              onClick={handleLogout}
              className="w-full py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 font-bold text-xs flex items-center justify-center gap-2 border border-white/10 backdrop-blur-md transition shadow-sm"
            >
              <span>← Sign Out</span>
            </button>
            <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400">
              <button type="button" onClick={() => setLegalModal('privacy')} className="hover:text-white underline">
                Privacy Policy
              </button>
              <span>•</span>
              <button type="button" onClick={() => setLegalModal('terms')} className="hover:text-white underline">
                Terms
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Fixed Sidebar Layout Spacer for Desktop */}
      <div
        className={`no-print hidden md:block shrink-0 transition-[width] duration-300 ease-in-out ${
          isSidebarOpen ? 'w-64 lg:w-72' : 'w-0'
        }`}
        aria-hidden="true"
      />

      {/* Main Content Area */}
      <div ref={mainScrollRef} className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto relative z-10">
        <header className="no-print hidden md:flex h-20 glass-header px-8 items-center justify-between shrink-0 sticky top-0 z-40">
          <div className="flex items-center gap-4 min-w-0">
            <button
              onClick={() => setIsSidebarOpen((value) => !value)}
              className="p-2.5 rounded-2xl text-slate-200 hover:bg-white/10 border border-white/10 glass-panel shadow-sm transition shrink-0"
              title={isSidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
              aria-label="Toggle sidebar"
              aria-expanded={isSidebarOpen}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h2 className="text-base lg:text-lg font-black text-white uppercase tracking-tight truncate">
                {activeView === 'dashboard' && (isTeacher ? 'Faculty Academic Dashboard' : 'Executive Administration Dashboard')}
                {activeView === 'students' && 'Student Admission & CRM Directory'}
                {activeView === 'teachers-staff' && 'Teachers & Staff Directory & Faculty Management'}
                {activeView === 'administration' && 'School Administration & Institutional Governance'}
                {activeView === 'fees' && 'Fee Management & Receipt Gateway'}
                {activeView === 'attendance' && 'USB Barcode Attendance Terminal'}
                {activeView === 'exams' && 'Examination Creation & Schedule'}
                {activeView === 'marks-entry' && 'Teacher Marks Entry & Max Marks Matrix'}
                {activeView === 'admit-card' && '2-Sided Admit Card & Hall Ticket Generator'}
                {activeView === 'id-cards' && (idCardTargetType === 'teacher' ? 'Faculty & Teacher Identity Cards (CR80 Portrait)' : 'Student Photo Identity Cards (CR80 Portrait)')}
                {activeView === 'birthday-card' && 'Birthday Greeting Cards & Celebrations (A4 Printable)'}
                {activeView === 'marksheet' && 'Formal Academic Report Card & Marksheet Generator'}
                {activeView === 'expenses-notices' && 'School Expenses & Notice Board Circulars'}
                {activeView === 'reports' && 'School Reports & Analytics Center'}
                {activeView === 'schema' && 'Supabase PostgreSQL 11-Table Schema & RLS'}
              </h2>
              <p className="text-xs text-slate-400 font-medium">Karchadanga Kalachand Academy • DISE: 19061515304</p>
            </div>
          </div>

          {/* Right Header Glass Badges */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => isOnline && pendingSyncCount > 0 && runAutoSync(false)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-2xl border text-[11px] font-bold shadow-sm transition ${
                !isOnline
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                  : isSyncing
                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40'
                    : pendingSyncCount > 0
                      ? 'bg-indigo-500/20 text-indigo-200 border-indigo-400/40 hover:bg-indigo-500/30 cursor-pointer'
                      : 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
              }`}
              title={!isOnline ? 'Offline: Changes saved locally' : pendingSyncCount > 0 ? 'Click to sync pending changes now' : 'All changes saved'}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  !isOnline
                    ? 'bg-amber-400'
                    : isSyncing
                      ? 'bg-cyan-400 animate-spin'
                      : pendingSyncCount > 0
                        ? 'bg-indigo-400 animate-pulse'
                        : 'bg-emerald-400'
                }`}
              />
              <span>
                {!isOnline
                  ? `Offline • Saved (${pendingSyncCount})`
                  : isSyncing
                    ? 'Syncing...'
                    : pendingSyncCount > 0
                      ? `Sync ${pendingSyncCount} Pending`
                      : supabaseEnabled
                        ? 'Online • Synced'
                        : 'Local Saved'}
              </span>
            </button>
            <div className="hidden xl:flex items-center gap-2 px-3.5 py-1.5 rounded-2xl glass-panel-subtle border border-white/10 text-xs font-bold shadow-sm">
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              <span>{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
            </div>
            <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl glass-panel border border-white/10 shadow-sm">
              <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                {isTeacher && loggedInTeacher ? loggedInTeacher.full_name.charAt(0) : 'A'}
              </div>
              <div className="text-left">
                <span className="text-xs font-bold block leading-tight">
                  {isTeacher && loggedInTeacher ? loggedInTeacher.full_name : 'Administrator'}
                </span>
                <span className="text-[10px] text-emerald-400 font-bold block uppercase tracking-wider">
                  {isTeacher ? 'Faculty' : 'Super Admin'}
                </span>
              </div>
            </div>
          </div>
        </header>

        {}
        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-8">
          <Suspense fallback={<div className="glass-panel p-8 text-center text-xs text-slate-300">Loading module...</div>}>
          {activeView === 'dashboard' && (
            <div className="space-y-6 sm:space-y-7">
              {/* Teacher Good Morning Banner if logged in as teacher */}
              {isTeacher && (
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-800 via-teal-700 to-indigo-800 p-6 sm:p-7 text-white shadow-xl">
                  <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                  <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md p-1 border border-white/30 shrink-0 overflow-hidden shadow-inner flex items-center justify-center">
                        {loggedInTeacher?.photo ? (
                          <img
                            src={loggedInTeacher.photo}
                            alt={loggedInTeacher.full_name}
                            className="w-full h-full object-cover rounded-xl"
                          />
                        ) : (
                          <User className="w-8 h-8 text-white" />
                        )}
                      </div>
                      <div>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-[10px] sm:text-xs font-black uppercase tracking-wider mb-1">
                          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                          Faculty Portal
                        </div>
                        <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                          Good Morning, {loggedInTeacher?.full_name || 'Teacher'}!
                        </h2>
                        <p className="text-xs text-indigo-100 font-medium mt-0.5">
                          {loggedInTeacher?.designation || 'Faculty Member'} • Department: {loggedInTeacher?.subject || 'Academics'} • ID: {loggedInTeacher?.employee_id || 'TCH-202701'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={() => setActiveView('marks-entry')}
                        className="px-3.5 py-2 rounded-xl bg-white text-emerald-800 hover:bg-emerald-50 font-bold text-xs shadow transition"
                      >
                        Marks Entry
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveView('attendance')}
                        className="px-3.5 py-2 rounded-xl bg-emerald-950/60 hover:bg-emerald-900 text-white font-bold text-xs border border-white/20 transition"
                      >
                        Attendance
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 1. Quick Action Terminal (Moved to Top Position) */}
              <div
                className={`p-4 rounded-[1.75rem] border backdrop-blur-xl ${
                  dashboardTheme === 'lullo-light'
                    ? 'bg-[#fcf7f1]/80 border-[#e8ded0] shadow-sm'
                    : 'bg-[#0e271e]/75 border-emerald-500/20 shadow-md'
                }`}
              >
                <ModernQuickActions onActionClick={(id) => setActiveView(id)} theme={dashboardTheme} />
              </div>

              {/* 2. Primary Interactive Stat Cards Grid (4 Cards - 2 cols on mobile, 4 on desktop) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 sm:gap-5">
                <ModernStatCard
                  title="Total Students"
                  value={totalStudentsCount}
                  subtitle="Active on roll"
                  icon={Users}
                  colorScheme="emerald"
                  trend="100% Enrolled"
                  trendType="up"
                  badge="Roster"
                  theme={dashboardTheme}
                  onClick={() => setActiveView('students')}
                />
                <ModernStatCard
                  title="Today's Present"
                  value={todayPresentCount}
                  subtitle="Verified by barcode"
                  icon={QrCode}
                  colorScheme="teal"
                  trend="Live Terminal"
                  trendType="up"
                  badge="Attendance"
                  theme={dashboardTheme}
                  onClick={() => setActiveView('attendance')}
                />
                <ModernStatCard
                  title="Today's Fee Collected"
                  value={formatINR(todayFeesCollected)}
                  subtitle="UPI & Cash gateway"
                  icon={CreditCard}
                  colorScheme="emerald"
                  trend="Receipts Logged"
                  trendType="up"
                  badge="Revenue"
                  theme={dashboardTheme}
                  onClick={() => setActiveView('fees')}
                />
                <ModernStatCard
                  title="Today's Expenses"
                  value={formatINR(todayExpenses)}
                  subtitle="Daily vouchers"
                  icon={DollarSign}
                  colorScheme="rose"
                  trend="Audited"
                  trendType="neutral"
                  badge="Disbursement"
                  theme={dashboardTheme}
                />
              </div>

              {/* 2. Secondary Metric Strip (4 Cards - 2 cols on mobile, 4 on desktop) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 sm:gap-5">
                <ModernStatCard
                  title="Active Students"
                  value={activeStudentsCount}
                  subtitle="Regular standing"
                  icon={Users}
                  colorScheme="cyan"
                  trend="Good Standing"
                  trendType="up"
                  theme={dashboardTheme}
                />
                <ModernStatCard
                  title="Monthly Fees Collected"
                  value={formatINR(totalFeesCollected)}
                  subtitle="Academic session"
                  icon={CreditCard}
                  colorScheme="emerald"
                  trend="+14.2%"
                  trendType="up"
                  theme={dashboardTheme}
                />
                <ModernStatCard
                  title="Pending Fees Due"
                  value={formatINR(totalPendingFees)}
                  subtitle="Reminders queued"
                  icon={AlertCircle}
                  colorScheme="amber"
                  trend="WhatsApp Active"
                  trendType="down"
                  theme={dashboardTheme}
                  onClick={() => setActiveView('fees')}
                />
                <ModernStatCard
                  title="Monthly Expenses"
                  value={formatINR(totalMonthlyExpenses)}
                  subtitle="Verified ledger"
                  icon={DollarSign}
                  colorScheme="teal"
                  trend="Balanced"
                  trendType="neutral"
                  theme={dashboardTheme}
                />
              </div>

              {/* 3. Modern Analytics & Charts (Image 1 Spline Wave Chart + Radial Polar Gauge Clock) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <NineWeeksWaveChart
                    feesData={[
                      { month: 'Jul', collection: 65000, expense: 40000, label: 'July' },
                      { month: 'Aug', collection: 78000, expense: 45000, label: 'August' },
                      { month: 'Sep', collection: 85000, expense: 50000, label: 'September' },
                      { month: 'Oct', collection: 95000, expense: 55000, label: 'October' },
                      { month: 'Nov', collection: 92000, expense: 48000, label: 'November (Live)' }
                    ]}
                    theme={dashboardTheme}
                  />
                </div>
                <div>
                  <RadialAttendanceClock
                    totalStudents={totalStudentsCount}
                    classDistribution={[
                      { cls: 'Class 10', count: 3, pct: 60, color: 'bg-emerald-500' },
                      { cls: 'Class 12', count: 2, pct: 40, color: 'bg-teal-400' }
                    ]}
                    theme={dashboardTheme}
                  />
                </div>
              </div>

              {/* 4. Three Interactive Operational Cards (Image 2 Plan Cards Replica) */}
              <ModernOperationalCards
                students={students}
                feeTransactions={feeTransactions}
                onWhatsAppClick={(stu) => setWhatsAppModalStudent(stu)}
                onNavigate={(viewId) => setActiveView(viewId)}
                theme={dashboardTheme}
              />
            </div>
          )}

          {activeView === 'students' && (
            <div className="space-y-6">
              <div className="glass-panel p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 text-white">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 max-w-xl">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={studentSearchQuery}
                      onChange={(e) => setStudentSearchQuery(e.target.value)}
                      placeholder="Search students by name, registration ID..."
                      className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-white text-xs placeholder:text-slate-500 font-medium"
                    />
                  </div>
                  <select
                    value={studentClassFilter}
                    onChange={(e) => setStudentClassFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                  >
                    <option value="All">All Classes</option>
                    {CLASS_LEVELS.map((cls) => (
                      <option key={cls} value={cls}>{cls}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {!isTeacher && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setAdmissionPhoto(null);
                          setIsNewAdmissionModalOpen(true);
                        }}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition"
                      >
                        <Plus className="w-4 h-4" /> New Admission
                      </button>

                      <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-400/30 text-xs font-bold flex items-center gap-1.5 transition">
                        <Upload className="w-3.5 h-3.5" /> Import CSV
                        <input
                          type="file"
                          accept=".csv,text/csv"
                          className="hidden"
                          onChange={handleImportStudentsCsv}
                        />
                      </label>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={handleExportStudentsCsv}
                    className="px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-400/30 text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <Download className="w-3.5 h-3.5" /> Export CSV
                  </button>
                </div>
              </div>

              {(() => {
                const q = studentSearchQuery.toLowerCase();
                const filteredDirectoryStudents = students.filter(stu => {
                  const matchesSearch = stu.full_name.toLowerCase().includes(q) ||
                    stu.registration_id.toLowerCase().includes(q) ||
                    (stu.mobile_no || '').includes(studentSearchQuery) ||
                    (stu.pen_number || '').toLowerCase().includes(q) ||
                    (stu.apaar_id || '').toLowerCase().includes(q);
                  const matchesClass = studentClassFilter === 'All' || stu.class_id === studentClassFilter;
                  return matchesSearch && matchesClass;
                });
                return (
                  <div className="glass-panel overflow-hidden text-white">
                    <div className="p-4 border-b border-white/10 font-bold text-white text-sm flex items-center justify-between">
                      <span>Active Student Directory</span>
                      <span className="text-xs text-slate-400 font-normal">
                        Showing {filteredDirectoryStudents.length} results
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm min-w-[700px]">
                        <thead>
                          <tr className="bg-white/5 text-slate-400 text-xs uppercase border-b border-white/10">
                            <th className="py-3 px-4">Registration ID</th>
                            <th className="py-3 px-4">Roll No</th>
                            <th className="py-3 px-4">Student Name</th>
                            <th className="py-3 px-4">Class & Sec</th>
                            <th className="py-3 px-4">Father's Name</th>
                            <th className="py-3 px-4">Mobile No</th>
                            {!isTeacher && <th className="py-3 px-4 text-right">Actions</th>}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                          {filteredDirectoryStudents.map(stu => (
                            <tr key={stu.id} className="hover:bg-white/5 transition">
                              <td className="py-3 px-4 font-mono text-xs font-bold text-cyan-400">{stu.registration_id}</td>
                              <td className="py-3 px-4 font-mono text-xs text-slate-300">#{stu.roll_no}</td>
                              <td className="py-3 px-4">
                                <button
                                  type="button"
                                  onClick={() => setProfileStudent(stu)}
                                  className="text-left font-bold text-white hover:text-cyan-400 hover:underline"
                                  title="Open student profile"
                                >
                                  {stu.full_name}
                                </button>
                              </td>
                              <td className="py-3 px-4 text-xs font-semibold text-slate-300">{stu.class_id} - '{stu.section}'</td>
                              <td className="py-3 px-4 text-xs text-slate-400">{stu.father_name}</td>
                              <td className="py-3 px-4 font-mono text-xs text-slate-400">+91 {stu.mobile_no}</td>
                              {!isTeacher && (
                                <td className="py-3 px-4 text-right">
                                  <button
                                    onClick={() => { setEditPhoto(stu.photo || null); setEditingStudent(stu); }}
                                    className="px-3 py-1.5 rounded-lg bg-indigo-500/20 text-indigo-300 text-xs font-bold hover:bg-indigo-500/30 transition border border-indigo-500/30"
                                  >
                                    Edit
                                  </button>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {activeView === 'teachers-staff' && (
            <TeachersStaffSection
              teachers={teachers}
              setTeachers={setTeachers}
              schoolProfile={schoolProfile}
              setActiveView={setActiveView}
              setSelectedSingleTeacherId={setSelectedSingleTeacherId}
              setBirthdayTargetType={setBirthdayTargetType}
              setBirthdayMonth={setBirthdayMonth}
              showToast={showToast}
              isTeacherRole={isTeacher}
              classLevels={CLASS_LEVELS}
              queueOrSync={queueOrSync}
            />
          )}

          {activeView === 'administration' && (
            <AdministrationSection
              schoolProfile={schoolProfile}
              setSchoolProfile={setSchoolProfile}
              handleBrandingUpload={handleBrandingUpload}
              showToast={showToast}
              classLevels={CLASS_LEVELS}
              feeStructure={feeStructure}
              setFeeStructure={setFeeStructure}
              onSaveFeeStructure={handleSaveFeeStructure}
            />
          )}

          {activeView === 'fees' && (
            <div className="space-y-4">
              <div className="fee-print-grid grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (feeForm.selectedFeeHeads.length === 0) {
                      showToast('⚠️ Please select at least one fee head!');
                      return;
                    }
                    const monthString = feeForm.selectedMonths.length > 0 ? feeForm.selectedMonths.join(', ') : 'General';
                    const activeFeeHeadsList = feeForm.selectedFeeHeads.map(fh => ({
                      fee_type: fh,
                      amount: Number(feeForm.amounts[fh] || 2000)
                    }));
                    const totalSum = activeFeeHeadsList.reduce((acc, item) => acc + item.amount, 0);

                    const stuObj = students.find(s => s.id === feeForm.student_id);
                    setPendingFeeTx({
                      student: stuObj,
                      student_id: feeForm.student_id,
                      fee_heads: activeFeeHeadsList,
                      month: monthString,
                      amount_paid: totalSum,
                      payment_mode: feeForm.payment_mode,
                      date: new Date().toISOString().split('T')[0]
                    });
                  }}
                  className="no-print glass-panel p-4 space-y-3 text-white"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <h3 className="font-extrabold text-white text-xs">Collect Consolidated Fee</h3>
                    <span className="text-[9px] font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-400/30">Multi Fee Gateway</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-0.5">Filter Class</label>
                      <select
                        value={feeFilterClass}
                        onChange={(e) => {
                          const cls = e.target.value;
                          setFeeFilterClass(cls);
                          const filteredStu = cls === 'All' ? students : students.filter(s => s.class_id === cls);
                          if (filteredStu.length > 0) {
                            applyStudentFeeAutoFill(filteredStu[0].id);
                          }
                        }}
                        className="w-full px-2 py-1 rounded-lg border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white font-bold"
                      >
                        <option value="All">All Classes</option>
                        {CLASS_LEVELS.map((cls) => (
                          <option key={cls} value={cls}>{cls}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-0.5">Select Student</label>
                      <select
                        value={feeForm.student_id}
                        onChange={(e) => applyStudentFeeAutoFill(e.target.value)}
                        className="w-full px-2 py-1 rounded-lg border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white font-bold"
                      >
                        {(feeFilterClass === 'All' ? students : students.filter(s => s.class_id === feeFilterClass)).map(s => (
                          <option key={s.id} value={s.id}>
                            {s.full_name} ({s.class_id})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-[9px] font-bold text-slate-400 uppercase">Fee Heads (Multi):</span>
                      <button
                        type="button"
                        onClick={() => {
                          const allHeads = ['Tuition', 'Admission', 'Computer', 'Transport'];
                          const isAll = feeForm.selectedFeeHeads.length === allHeads.length;
                          setFeeForm({ ...feeForm, selectedFeeHeads: isAll ? ['Tuition'] : allHeads });
                        }}
                        className="text-[9px] text-cyan-400 font-bold hover:underline"
                      >
                        {feeForm.selectedFeeHeads.length === 4 ? 'Deselect All' : 'Select All'}
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {['Tuition', 'Admission', 'Computer', 'Transport'].map(fh => {
                        const isSelected = feeForm.selectedFeeHeads.includes(fh);
                        return (
                          <div
                            key={fh}
                            onClick={() => {
                              const updated = isSelected
                                ? feeForm.selectedFeeHeads.filter(item => item !== fh)
                                : [...feeForm.selectedFeeHeads, fh];
                              if (updated.length > 0) {
                                setFeeForm({ ...feeForm, selectedFeeHeads: updated });
                              }
                            }}
                            className={`px-2 py-1 rounded text-[11px] font-bold border cursor-pointer flex items-center justify-between transition ${
                              isSelected
                                ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white border-cyan-400 shadow-sm'
                                : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                            }`}
                          >
                            <span>{fh} Fee</span>
                            <span>{isSelected ? '✓' : '+'}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {feeForm.selectedFeeHeads.length > 0 && (
                    <div className="space-y-1 bg-white/5 p-2 rounded-lg border border-white/10">
                      <span className="text-[9px] font-bold uppercase text-slate-400 block">Configure Amounts:</span>
                      {feeForm.selectedFeeHeads.map(fh => (
                        <div key={fh} className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-slate-200">{fh} (₹)</span>
                          <input
                            type="number"
                            min={0}
                            value={feeForm.amounts[fh]}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setFeeForm({
                                ...feeForm,
                                amounts: { ...feeForm.amounts, [fh]: val }
                              });
                            }}
                            className="w-24 px-1.5 py-0.5 rounded border border-white/20 text-xs font-bold text-right bg-slate-900 text-white"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {(() => {
                    const allMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                    const paidMonthsSet = new Set();
                    feeTransactions
                      .filter((tx) => tx.student_id === feeForm.student_id)
                      .forEach((tx) => {
                        if (!tx.month) return;
                        tx.month.split(',').forEach((part) => {
                          const m = part.trim();
                          if (allMonths.includes(m)) {
                            paidMonthsSet.add(m);
                          }
                        });
                      });
                    const paidMonthsOrdered = allMonths.filter((m) => paidMonthsSet.has(m));
                    const lastPaidMonth = paidMonthsOrdered.length > 0 ? paidMonthsOrdered[paidMonthsOrdered.length - 1] : null;
                    const isAllSelected = feeForm.selectedMonths.length === allMonths.length;

                    return (
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[9px] font-bold text-slate-400 uppercase">Select Months:</span>
                            {lastPaidMonth ? (
                              <span className="text-[9px] font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-1.5 py-0.5 rounded-full">
                                Paid up to: {lastPaidMonth.slice(0, 3)} ({paidMonthsOrdered.length})
                              </span>
                            ) : (
                              <span className="text-[9px] font-semibold text-amber-300/80 bg-amber-500/10 border border-amber-400/20 px-1.5 py-0.5 rounded-full">
                                No months paid
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setFeeForm({ ...feeForm, selectedMonths: isAllSelected ? [] : allMonths });
                            }}
                            className="text-[9px] text-cyan-400 font-bold hover:underline"
                          >
                            {isAllSelected ? 'Deselect All' : 'Select All'}
                          </button>
                        </div>

                        <div className="grid grid-cols-4 sm:grid-cols-6 gap-1">
                          {allMonths.map(m => {
                            const isSelected = feeForm.selectedMonths.includes(m);
                            const isPaid = paidMonthsSet.has(m);
                            return (
                              <button
                                key={m}
                                type="button"
                                title={isPaid ? `${m}: Paid` : `${m}: Unpaid`}
                                onClick={() => {
                                  const updated = isSelected
                                    ? feeForm.selectedMonths.filter(item => item !== m)
                                    : [...feeForm.selectedMonths, m];
                                  setFeeForm({ ...feeForm, selectedMonths: updated });
                                }}
                                className={`relative px-1 py-1 rounded text-[10px] font-bold border transition text-center flex items-center justify-center gap-1 ${
                                  isSelected
                                    ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white border-cyan-400 shadow-sm'
                                    : isPaid
                                      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/30'
                                      : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                                }`}
                              >
                                {isPaid && (
                                  <span
                                    className="inline-flex items-center justify-center w-3 h-3 rounded-full bg-emerald-500 text-slate-950 text-[8px] font-black leading-none shrink-0"
                                    title="Paid"
                                  >
                                    ✓
                                  </span>
                                )}
                                <span>{m.slice(0, 3)}</span>
                                {isSelected && !isPaid && <span className="text-[9px]">✓</span>}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center gap-3 mt-1 text-[9px] text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <span className="inline-flex items-center justify-center w-3 h-3 rounded-full bg-emerald-500 text-slate-950 text-[8px] font-black leading-none">✓</span>
                            Already Paid
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="inline-block w-2.5 h-2.5 rounded bg-gradient-to-r from-indigo-500 to-cyan-500 border border-cyan-400" />
                            Selected Now
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  <div>
                    <label className="text-[9px] font-bold text-slate-400 block mb-0.5">Payment Mode</label>
                    <select
                      value={feeForm.payment_mode}
                      onChange={(e) => setFeeForm({ ...feeForm, payment_mode: e.target.value })}
                      className="w-full px-2 py-1 rounded-lg border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white font-bold"
                    >
                      <option value="UPI">UPI QR</option>
                      <option value="Cash">Cash</option>
                      <option value="Bank Transfer">NEFT</option>
                      <option value="Cheque">Cheque</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-1.5"
                  >
                    <Receipt className="w-3.5 h-3.5" /> Collect & Print Receipt
                  </button>
                </form>

                <div className="lg:col-span-2 space-y-3">
                  {(() => {
                    const activeTx = selectedReceipt || feeTransactions[0];
                    if (!activeTx) {
                      return (
                        <div className="p-8 text-center text-slate-300 text-xs border border-dashed border-white/20 rounded-2xl">
                          No fee receipt selected yet. Collect a fee on the left to generate a printable receipt.
                        </div>
                      );
                    }
                    const stu = students.find(s => s.id === activeTx?.student_id) || students[0];
                    const feeHeadsArr = activeTx.fee_heads || [{ fee_type: 'Tuition', amount: activeTx.amount_paid }];
                    const totalReceiptSum = feeHeadsArr.reduce((acc, item) => acc + Number(item.amount), 0);

                    return (
                      <>
                        {/* Top Action Bar for Receipt Preview (no-print) */}
                        <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white/5 border border-white/10 px-4 py-2.5 rounded-2xl glass-panel-subtle">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                              <Receipt className="w-4 h-4" />
                            </div>
                            <div>
                              <span className="text-xs font-black text-white block">Fee Receipt (A5 Landscape)</span>
                              <span className="text-[10px] text-slate-400">Print Preview • True A5 Ratio</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setWhatsAppModalStudent({ ...stu, lastPaid: totalReceiptSum, receiptNo: activeTx.receipt_no })}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
                            >
                              <Send className="w-3.5 h-3.5" /> WhatsApp
                            </button>
                            <button
                              type="button"
                              onClick={triggerPrint}
                              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-black flex items-center gap-1.5 shadow-md transition"
                            >
                              <Printer className="w-3.5 h-3.5" /> Print Receipt
                            </button>
                          </div>
                        </div>

                        {/* A5 Scale Container: auto-fits mobile screen exactly like Admit Card */}
                        <A5PageFitWrapper fitMode="fit">
                          <div className="fee-print-receipt w-full">
                            <div className="printable-area border-2 border-black rounded-xl p-6 sm:p-7 bg-white shadow-xl flex flex-col justify-between text-black w-full h-[560px] box-border">
                              <div>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-black pb-4 mb-4 gap-4">
                                  <div className="flex items-center gap-3.5">
                                    <div className="w-16 h-16 rounded-xl bg-white border border-slate-300 p-1 flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
                                      {schoolProfile.logo_url ? (
                                        <img
                                          src={schoolProfile.logo_url}
                                          alt={schoolProfile.school_name}
                                          referrerPolicy="no-referrer"
                                          className="w-full h-full object-contain"
                                        />
                                      ) : (
                                        <KALogo />
                                      )}
                                    </div>
                                    <div>
                                      <h3 className="text-base sm:text-lg font-black text-black uppercase tracking-tight">
                                        {schoolProfile.school_name || 'Karchadanga Kalachand Academy'}
                                      </h3>
                                      <p className="text-[11px] text-slate-600 font-medium">
                                        {schoolProfile.address || 'Karchadanga, Dohil, Gazole, Malda • Affiliated to CBSE (1730492)'}
                                      </p>
                                      <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">
                                        DISE: {schoolProfile.dise_no || '19061515304'} • Estd: 2017
                                      </p>
                                    </div>
                                  </div>
                                  <div className="text-left sm:text-right">
                                    <span className="px-3.5 py-1 rounded bg-black text-white text-xs font-black uppercase tracking-wider">
                                      RECEIPT
                                    </span>
                                    <div className="text-xs font-mono font-bold text-slate-900 mt-1.5">
                                      No: {activeTx.receipt_no}
                                    </div>
                                    <div className="text-[11px] text-slate-600 mt-0.5">Date: {activeTx.date}</div>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-3.5 rounded-lg border border-slate-300 mb-4 text-black">
                                  <div>
                                    <span className="text-slate-500 font-bold block text-[10px] uppercase">Student Name</span>
                                    <span className="font-bold text-slate-950">{stu.full_name}</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-500 font-bold block text-[10px] uppercase">Registration ID</span>
                                    <span className="font-mono font-bold text-black">{stu.registration_id}</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-500 font-bold block text-[10px] uppercase">Class & Sec</span>
                                    <span className="font-bold text-slate-950">{stu.class_id} - {stu.section}</span>
                                  </div>
                                  <div>
                                    <span className="text-slate-500 font-bold block text-[10px] uppercase">Father's Name</span>
                                    <span className="font-bold text-slate-950">{stu.father_name}</span>
                                  </div>
                                </div>

                                <table className="w-full text-left border-collapse text-sm mb-4">
                                  <thead>
                                    <tr className="bg-slate-100 text-black border-y-2 border-black text-xs uppercase font-black">
                                      <th className="py-2.5 px-3.5 font-black text-black">S.No</th>
                                      <th className="py-2.5 px-3.5 font-black text-black">Fee Particulars</th>
                                      <th className="py-2.5 px-3.5 font-black text-black">Months</th>
                                      <th className="py-2.5 px-3.5 font-black text-black">Mode</th>
                                      <th className="py-2.5 px-3.5 text-right font-black text-black">Amount (₹)</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-200 border-b border-slate-300">
                                    {feeHeadsArr.map((fh, idx) => (
                                      <tr key={idx}>
                                        <td className="py-2.5 px-3.5 font-mono text-xs text-black">0{idx + 1}</td>
                                        <td className="py-2.5 px-3.5 font-bold text-black">
                                          {fh.fee_type.toLowerCase().includes('fee') ? fh.fee_type : `${fh.fee_type} Fee`}
                                        </td>
                                        <td className="py-2.5 px-3.5 text-slate-700 text-xs">{activeTx.month}</td>
                                        <td className="py-2.5 px-3.5">
                                          {idx === 0 && (
                                            <span className="px-2 py-0.5 rounded bg-slate-100 text-black border border-slate-300 text-xs font-bold">
                                              {activeTx.payment_mode}
                                            </span>
                                          )}
                                        </td>
                                        <td className="py-2.5 px-3.5 text-right font-black text-black">
                                          {formatINR(fh.amount)}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>

                                <div className="flex items-center justify-between mb-4 bg-slate-50 p-3 rounded-lg border border-slate-300">
                                  <span className="text-xs font-black text-black uppercase tracking-wide">Total Consolidated Paid:</span>
                                  <span className="text-base font-black text-black">{formatINR(totalReceiptSum)}</span>
                                </div>
                              </div>

                              <div className="flex items-end justify-between pt-2 border-t border-black/20 gap-3">
                                <div className="text-[11px] text-slate-600 font-medium">
                                  * Computer generated receipt verified via Supabase Cloud ERP.
                                </div>
                                <div className="text-right flex flex-col items-end relative min-w-[140px]">
                                  <div className="h-11 flex items-end justify-end mb-1">
                                    {schoolProfile.principal_signature_url ? (
                                      <img
                                        src={schoolProfile.principal_signature_url}
                                        alt="Principal Signature"
                                        className="max-h-11 max-w-[50mm] object-contain ml-auto relative z-10"
                                      />
                                    ) : (
                                      <span className="text-xs sm:text-sm italic font-bold text-black font-serif leading-tight relative z-10">
                                        {schoolProfile.principal_name}
                                      </span>
                                    )}
                                  </div>
                                  <div className="w-36 border-b border-black/50 mb-1 ml-auto"></div>
                                  <span className="text-[11px] font-black text-black uppercase tracking-wider">
                                    AUTHORIZED SIGNATORY
                                  </span>
                                  {schoolProfile.seal_url && (
                                    <img
                                      src={schoolProfile.seal_url}
                                      alt="School Seal"
                                      className="pointer-events-none absolute -top-3 -left-3 h-11 w-11 object-contain opacity-85 z-0"
                                    />
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </A5PageFitWrapper>
                      </>
                    );
                  })()}
                </div>
              </div>

              <div className="no-print glass-panel p-5 text-white">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-extrabold text-white text-sm">Recent Fee Transactions ({feeTransactions.length})</h3>
                  <span className="text-[11px] text-slate-400">Click receipt to preview or delete incorrect entries</span>
                </div>
                {feeTransactions.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">No fee transactions recorded yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-white/10 text-[10px] uppercase text-slate-400">
                          <th className="py-2 pr-3">Receipt No</th>
                          <th className="py-2 pr-3">Student</th>
                          <th className="py-2 pr-3">Months</th>
                          <th className="py-2 pr-3">Mode</th>
                          <th className="py-2 pr-3">Date</th>
                          <th className="py-2 pr-3 text-right">Amount</th>
                          <th className="py-2 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {feeTransactions.map((tx) => {
                          const stu = students.find((s) => s.id === tx.student_id);
                          return (
                            <tr key={tx.id} className="hover:bg-white/5 transition">
                              <td className="py-2 pr-3 font-mono font-bold text-cyan-300">{tx.receipt_no}</td>
                              <td className="py-2 pr-3 font-semibold text-white">
                                {stu ? `${stu.full_name} (${stu.class_id})` : tx.student_id}
                              </td>
                              <td className="py-2 pr-3 text-slate-300">{tx.month}</td>
                              <td className="py-2 pr-3 text-slate-300">{tx.payment_mode}</td>
                              <td className="py-2 pr-3 font-mono text-slate-400">{tx.date}</td>
                              <td className="py-2 pr-3 text-right font-mono font-bold text-emerald-300">
                                {formatINR(tx.amount_paid)}
                              </td>
                              <td className="py-2 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedReceipt(tx)}
                                    className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold transition"
                                  >
                                    View
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (!window.confirm(`Delete fee receipt "${tx.receipt_no}" (${formatINR(tx.amount_paid)})?`)) return;
                                      const remaining = feeTransactions.filter((item) => item.id !== tx.id);
                                      setFeeTransactions(remaining);
                                      if (selectedReceipt?.id === tx.id) {
                                        setSelectedReceipt(remaining[0] || null);
                                      }
                                      queueOrSync({
                                        type: 'supabase_delete',
                                        table: 'fee_transactions',
                                        matchQuery: `receipt_no=eq.${encodeURIComponent(tx.receipt_no)}`
                                      });
                                      showToast(`Fee receipt deleted: ${tx.receipt_no}`);
                                    }}
                                    className="px-2 py-1 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white text-[11px] font-bold inline-flex items-center gap-1 transition"
                                    title="Delete Fee Transaction"
                                  >
                                    <Trash2 className="w-3 h-3" /> Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeView === 'attendance' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass-panel p-4 flex items-center justify-between text-white">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Today's Students</span>
                    <div className="text-2xl font-black text-white mt-0.5">{totalStudentsCount} Enrolled</div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-300 bg-emerald-500/20 px-2.5 py-0.5 rounded-full mt-1.5 shadow-sm border border-emerald-400/30">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> {todayPresentCount} Present today, {Math.max(0, totalStudentsCount - todayPresentCount)} absent
                    </span>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                </div>

                <div className="glass-panel p-4 flex flex-col justify-between text-white">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">School Time (Editable)</span>
                    <button
                      onClick={() => {
                        if (isEditingSchoolTime) {
                          showToast('School timings updated successfully!');
                        }
                        setIsEditingSchoolTime(!isEditingSchoolTime);
                      }}
                      className="text-xs font-bold text-cyan-400 hover:underline flex items-center gap-1"
                    >
                      <Clock className="w-3 h-3" /> {isEditingSchoolTime ? 'Save' : 'Edit'}
                    </button>
                  </div>
                  {isEditingSchoolTime ? (
                    <div className="grid grid-cols-3 gap-1.5 mt-2">
                      <div>
                        <span className="text-[9px] text-slate-400 block">Opening</span>
                        <input
                          type="text"
                          value={schoolTime.openingTime}
                          onChange={(e) => setSchoolTime({ ...schoolTime, openingTime: e.target.value })}
                          className="w-full px-1.5 py-1 rounded border border-white/20 bg-slate-900 text-white text-xs font-bold text-center"
                        />
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block">Late After</span>
                        <input
                          type="text"
                          value={schoolTime.lateThreshold}
                          onChange={(e) => setSchoolTime({ ...schoolTime, lateThreshold: e.target.value })}
                          className="w-full px-1.5 py-1 rounded border border-white/20 bg-slate-900 text-amber-400 text-xs font-bold text-center"
                        />
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block">Closing</span>
                        <input
                          type="text"
                          value={schoolTime.closingTime}
                          onChange={(e) => setSchoolTime({ ...schoolTime, closingTime: e.target.value })}
                          className="w-full px-1.5 py-1 rounded border border-white/20 bg-slate-900 text-white text-xs font-bold text-center"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between mt-2 text-xs font-bold text-slate-200">
                      <span>Open: <span className="text-cyan-400">{schoolTime.openingTime}</span></span>
                      <span>Late: <span className="text-amber-400">{schoolTime.lateThreshold}</span></span>
                      <span>Close: <span className="text-slate-400">{schoolTime.closingTime}</span></span>
                    </div>
                  )}
                </div>

                <div
                  onClick={() => barcodeInputRef.current?.focus()}
                  className="bg-gradient-to-br from-indigo-950 via-slate-900 to-teal-950 text-white rounded-2xl p-4 shadow-lg border border-indigo-800/60 flex flex-col justify-center cursor-pointer select-none"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs font-black tracking-tight">USB Barcode Terminal</h3>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-500/20 border border-teal-400/40 text-teal-300 text-[9px] font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping" />
                        Scanner Ready
                      </span>
                    </div>
                    <span className="text-[10px] text-teal-300/80 font-mono">
                      Auto-Focus Active • Audio Beep On
                    </span>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleBarcodeScan(barcodeInput);
                    }}
                    className="flex gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="relative flex-1">
                      <QrCode className="w-3.5 h-3.5 text-teal-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        ref={barcodeInputRef}
                        type="text"
                        value={barcodeInput}
                        onChange={(e) => setBarcodeInput(e.target.value)}
                        placeholder="Ready to scan ID card with USB scanner (or type)..."
                        className="w-full pl-8 pr-2 py-1.5 rounded-xl bg-slate-950/90 border border-teal-500/60 text-white font-mono text-xs focus:outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs shadow transition shrink-0"
                    >
                      Scan / Submit
                    </button>
                  </form>
                </div>
              </div>

              <div className="glass-panel overflow-hidden text-white">
                <div className="p-4 border-b border-white/10 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-white">Today's Present Students</h3>
                    <p className="text-xs text-slate-400">Filtered to show present students today</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                    {todayPresentCount} Present Today
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm min-w-[650px]">
                    <thead>
                      <tr className="bg-white/5 text-slate-400 text-xs uppercase border-b border-white/10">
                        <th className="py-3 px-4">Registration ID</th>
                        <th className="py-3 px-4">Student Name</th>
                        <th className="py-3 px-4">Class</th>
                        <th className="py-3 px-4">Timestamp</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {(() => {
                        const todayStr = new Date().toISOString().split('T')[0];
                        const todayRows = students
                          .map(stu => {
                            const att = attendanceList.find(a => a.student_id === stu.id && a.date === todayStr);
                            const status = att ? att.status : 'Absent';
                            return { stu, att, status };
                          })
                          .filter(item => item.status === 'Present' || item.status === 'Late');

                        if (todayRows.length === 0) {
                          return (
                            <tr>
                              <td colSpan={6} className="py-8 text-center text-xs text-slate-400">
                                No students marked present today ({todayStr}). Scan a student ID or mark manually.
                              </td>
                            </tr>
                          );
                        }

                        return todayRows.map(({ stu, att, status }) => (
                          <tr key={stu.id} className="hover:bg-white/5 transition">
                            <td className="py-3 px-4 font-mono text-xs font-bold text-cyan-400">{stu.registration_id}</td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => setProfileStudent(stu)}
                                className="flex items-center gap-3 text-left group"
                                title="Open student profile"
                              >
                                {stu.photo ? (
                                  <img
                                    src={stu.photo}
                                    alt={stu.full_name}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-9 h-9 rounded-lg object-cover border border-white/20 shrink-0"
                                  />
                                ) : (
                                  <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
                                    {stu.full_name.charAt(0)}
                                  </div>
                                )}
                                <span className="font-bold text-white group-hover:text-cyan-400 group-hover:underline">{stu.full_name}</span>
                              </button>
                            </td>
                            <td className="py-3 px-4 text-xs font-semibold text-slate-300">{stu.class_id}-{stu.section}</td>
                            <td className="py-3 px-4 font-mono text-xs text-slate-400">
                              {att ? `${att.time} (${att.mode})` : 'Not scanned'}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                status === 'Present' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30' : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                              }`}>
                                {status}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right space-x-1">
                              {['Present', 'Late', 'Absent'].map(stOption => (
                                <button
                                  key={stOption}
                                  onClick={() => {
                                    const filtered = attendanceList.filter(a => !(a.student_id === stu.id && a.date === todayStr));
                                    if (stOption !== 'Absent') {
                                      const timeStr = new Date().toLocaleTimeString('en-IN');
                                      setAttendanceList([
                                        {
                                          id: `att-${Date.now()}`,
                                          student_id: stu.id,
                                          date: todayStr,
                                          time: timeStr,
                                          status: stOption,
                                          mode: 'Manual'
                                        },
                                        ...filtered
                                      ]);
                                      queueOrSync({
                                        type: 'supabase_upsert',
                                        table: 'attendance',
                                        onConflict: 'student_id,date',
                                        payload: {
                                          student_id: stu.id,
                                          date: todayStr,
                                          time: timeStr,
                                          status: stOption,
                                          mode: 'Manual'
                                        },
                                        _studentSnapshot: stu
                                      });
                                    } else {
                                      setAttendanceList(filtered);
                                    }
                                  }}
                                  className={`px-2 py-1 rounded text-[11px] font-bold transition ${
                                    status === stOption
                                      ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white'
                                      : 'bg-white/10 text-slate-300 hover:bg-white/20'
                                  }`}
                                >
                                  {stOption}
                                </button>
                              ))}
                            </td>
                          </tr>
                        ));
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeView === 'exams' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.target);
                    const newEx = {
                      id: `ex-${Date.now()}`,
                      exam_name: fd.get('exam_name'),
                      class_id: createExamClass,
                      session: '2026-27',
                      start_date: fd.get('start_date'),
                      end_date: fd.get('end_date'),
                      center_name: 'Main Academic Block - Hall A & B',
                      subjects: buildExamSubjects(),
                      routine: buildRoutine()
                    };
                    setExams([newEx, ...exams]);
                    queueOrSync({
                      type: 'supabase_insert',
                      table: 'exams',
                      payload: {
                        exam_name: newEx.exam_name,
                        class_id: newEx.class_id,
                        session: newEx.session,
                        start_date: newEx.start_date || null,
                        end_date: newEx.end_date || null,
                        center_name: newEx.center_name,
                        subjects: newEx.subjects,
                        routine: newEx.routine
                      }
                    });
                    showToast(`Created Exam: ${newEx.exam_name}`);
                    e.target.reset();
                    setCreateExamClass('All Class');
                  }}
                  className="glass-panel p-5 space-y-4 h-fit text-white"
                >
                  <h3 className="font-extrabold text-white">Create New Examination</h3>
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Exam Title *</label>
                    <input name="exam_name" required placeholder="e.g. Annual Final Examination 2027" className="w-full px-3 py-2 rounded-xl border border-white/20 text-white bg-[rgba(0,240,255,0.3)] text-sm focus:outline-none focus:border-cyan-400" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Target Class</label>
                    <select
                      name="class_id"
                      value={createExamClass}
                      onChange={(e) => setCreateExamClass(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-white/20 text-sm bg-[rgba(0,240,255,0.3)] text-white font-bold"
                    >
                      <option value="All Class">All Class</option>
                      {CLASS_LEVELS.map((cls) => (
                        <option key={cls} value={cls}>{cls}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-bold text-slate-400 block mb-1">Start Date</label>
                      <input type="date" name="start_date" defaultValue="2027-03-02" className="w-full px-3 py-2 rounded-xl border border-white/20 text-white bg-[rgba(0,240,255,0.3)] text-xs" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-400 block mb-1">End Date</label>
                      <input type="date" name="end_date" defaultValue="2027-03-18" className="w-full px-3 py-2 rounded-xl border border-white/20 text-white bg-[rgba(0,240,255,0.3)] text-xs" />
                    </div>
                  </div>
                  <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white font-bold text-xs shadow">
                    Create Exam
                  </button>
                </form>

                <div className="lg:col-span-2 space-y-6">
                  <div className="glass-panel p-5 space-y-4 text-white">
                    <h3 className="font-bold text-white">Scheduled Examinations</h3>
                    <div className="space-y-3">
                      {exams.map(ex => (
                        <div key={ex.id} className="p-4 rounded-xl border border-white/10 bg-white/5 text-white">
                          {editingExamId === ex.id ? (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                const fd = new FormData(e.target);
                                const selectedSubjects = (editingExamSubjects || [])
                                  .filter((sub) => sub.enabled)
                                  .map(({ enabled, ...rest }) => rest);
                                if (!selectedSubjects.length) {
                                  showToast('Select at least one subject for this exam.');
                                  return;
                                }
                                const invalidSubject = selectedSubjects.find(
                                  (sub) => Number(sub.writtenMarks) + Number(sub.oralMarks) > Number(sub.fullMarks)
                                );
                                if (invalidSubject) {
                                  showToast(`Written + Oral cannot exceed Full Marks for ${invalidSubject.name}.`);
                                  return;
                                }
                                setExams(exams.map(item => item.id === ex.id ? {
                                  ...item,
                                  exam_name: fd.get('exam_name'),
                                  class_id: fd.get('class_id'),
                                  start_date: fd.get('start_date'),
                                  end_date: fd.get('end_date'),
                                  subjects: selectedSubjects
                                } : item));
                                if (UUID_RE.test(String(ex.id))) {
                                  queueOrSync({
                                    type: 'supabase_update',
                                    table: 'exams',
                                    matchQuery: `id=eq.${encodeURIComponent(ex.id)}`,
                                    payload: {
                                      exam_name: fd.get('exam_name'),
                                      class_id: fd.get('class_id'),
                                      start_date: fd.get('start_date') || null,
                                      end_date: fd.get('end_date') || null,
                                      subjects: selectedSubjects
                                    }
                                  });
                                }
                                setEditingExamId(null);
                                setEditingExamSubjects(null);
                                showToast(`Updated Exam: ${fd.get('exam_name')}`);
                              }}
                              className="space-y-3"
                            >
                              <div>
                                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Exam Title</label>
                                <input name="exam_name" defaultValue={ex.exam_name} required className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white" />
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                <div>
                                  <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Target Class</label>
                                  <select name="class_id" defaultValue={ex.class_id} className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white font-bold">
                                    <option value="All Class">All Class</option>
                                    {CLASS_LEVELS.map((cls) => (
                                      <option key={cls} value={cls}>{cls}</option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Start Date</label>
                                  <input type="date" name="start_date" defaultValue={ex.start_date} className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white" />
                                </div>
                                <div>
                                  <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">End Date</label>
                                  <input type="date" name="end_date" defaultValue={ex.end_date} className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white" />
                                </div>
                              </div>
                              <ExamSubjectsEditor
                                subjects={editingExamSubjects || buildExamSubjects()}
                                onChange={setEditingExamSubjects}
                                classLabel={ex.class_id}
                              />
                              <div className="flex flex-wrap gap-2 items-center">
                                <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
                                  Save Changes
                                </button>
                                <button type="button" onClick={() => { setEditingExamId(null); setEditingExamSubjects(null); }} className="px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-slate-300 text-xs font-bold hover:bg-white/20">
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedExamId(ex.id);
                                    setActiveView('admit-card');
                                    setIsRoutineEditable(true);
                                    setAdmitCardPage('both');
                                    showToast(`Opened Admit Card routine editor for: ${ex.exam_name}`);
                                  }}
                                  className="px-3 py-2 rounded-xl bg-cyan-600/30 border border-cyan-400/40 text-cyan-300 hover:bg-cyan-600 hover:text-white text-xs font-bold transition flex items-center gap-1.5"
                                  title="Edit and delete individual routine dates on Admit Card"
                                >
                                  <FileText className="w-3.5 h-3.5" /> Edit Routine Dates &amp; Admit Card
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!window.confirm(`Delete exam "${ex.exam_name}"?`)) return;
                                    setExams(exams.filter(item => item.id !== ex.id));
                                    if (UUID_RE.test(String(ex.id))) {
                                      queueOrSync({
                                        type: 'supabase_delete',
                                        table: 'exams',
                                        matchQuery: `id=eq.${encodeURIComponent(ex.id)}`
                                      });
                                    }
                                    if (selectedExamId === ex.id) {
                                      const remaining = exams.filter(item => item.id !== ex.id);
                                      setSelectedExamId(remaining[0]?.id || '');
                                    }
                                    setEditingExamId(null);
                                    setEditingExamSubjects(null);
                                    showToast(`Deleted Exam: ${ex.exam_name}`);
                                  }}
                                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold ml-auto"
                                >
                                  Delete
                                </button>
                              </div>
                            </form>
                          ) : (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div>
                                <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-xs font-bold">
                                  {ex.class_id} • Session {ex.session}
                                </span>
                                <h4 className="font-extrabold text-white mt-1">{ex.exam_name}</h4>
                                <p className="text-xs text-slate-400">
                                  Duration: {ex.start_date} to {ex.end_date} • {ex.center_name}
                                </p>
                                {ex.subjects && ex.subjects.length > 0 && (
                                  <p className="text-[11px] text-cyan-300 font-semibold mt-1">
                                    {ex.subjects.length} subjects • Total full marks: {ex.subjects.reduce((sum, sub) => sum + Number(sub.fullMarks || 0), 0)}
                                  </p>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const suggested = `${ex.exam_name} (Copy)`;
                                    const newName = window.prompt('Enter name for the copied examination:', suggested);
                                    if (!newName || !newName.trim()) return;
                                    const copiedExam = {
                                      id: `ex-${Date.now()}`,
                                      exam_name: newName.trim(),
                                      class_id: ex.class_id || 'All Class',
                                      session: ex.session || '2026-27',
                                      start_date: ex.start_date || '',
                                      end_date: ex.end_date || '',
                                      center_name: ex.center_name || 'Main Academic Block - Hall A & B',
                                      subjects: Array.isArray(ex.subjects) && ex.subjects.length
                                        ? ex.subjects.map((sub) => ({ ...sub }))
                                        : buildExamSubjects(),
                                      routine: Array.isArray(ex.routine) && ex.routine.length
                                        ? ex.routine.map((r) => ({ ...r }))
                                        : buildRoutine()
                                    };
                                    setExams((prev) => [copiedExam, ...prev]);
                                    queueOrSync({
                                      type: 'supabase_insert',
                                      table: 'exams',
                                      payload: {
                                        exam_name: copiedExam.exam_name,
                                        class_id: copiedExam.class_id,
                                        session: copiedExam.session,
                                        start_date: copiedExam.start_date || null,
                                        end_date: copiedExam.end_date || null,
                                        center_name: copiedExam.center_name,
                                        subjects: copiedExam.subjects,
                                        routine: copiedExam.routine
                                      }
                                    });
                                    showToast(`Copied Exam: ${copiedExam.exam_name}`);
                                  }}
                                  className="px-3 py-2 rounded-xl bg-emerald-600/25 border border-emerald-400/40 text-emerald-200 text-xs font-bold hover:bg-emerald-600 hover:text-white transition"
                                  title="Duplicate this exam with all subjects and marks"
                                >
                                  Copy
                                </button>
                                <button
                                  onClick={() => {
                                    setEditingExamId(ex.id);
                                    setEditingExamSubjects(
                                      ex.subjects && ex.subjects.length
                                        ? ex.subjects.map((sub) => ({ enabled: true, ...sub }))
                                        : buildExamSubjects()
                                    );
                                  }}
                                  className="px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-slate-200 text-xs font-bold hover:border-cyan-400 hover:text-cyan-300 transition"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => setSelectedExamId(ex.id)}
                                  className={`px-4 py-2 rounded-xl text-xs font-bold ${
                                    selectedExamId === ex.id
                                      ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white'
                                      : 'bg-white/10 border border-white/20 text-slate-300 hover:bg-white/20'
                                  }`}
                                >
                                  {selectedExamId === ex.id ? '✓ Selected' : 'Select'}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeView === 'marks-entry' && (() => {
            const normalizedAssignments = normalizeTeacherAssignments(teacherAssignedClasses);
            const hasAllClasses = normalizedAssignments.some((a) => a.class_id === 'All Class');
            const allowedMarksClasses =
              isTeacher && !hasAllClasses
                ? Array.from(new Set(normalizedAssignments.map((a) => a.class_id)))
                : CLASS_LEVELS;

            if (isTeacher && normalizedAssignments.length === 0) {
              return (
                <div className="glass-panel p-6 text-center text-white space-y-2">
                  <h3 className="font-bold text-base">No Classes Assigned</h3>
                  <p className="text-xs text-slate-300">
                    You do not have any assigned classes or sections for Marks Entry yet. Please ask your Administrator to assign them in Teachers &amp; Staff.
                  </p>
                </div>
              );
            }

            const effectiveMarksClass = allowedMarksClasses.includes(marksEntryClass)
              ? marksEntryClass
              : allowedMarksClasses[0];

            const classAssignments = normalizedAssignments.filter(
              (a) => a.class_id === 'All Class' || a.class_id === effectiveMarksClass
            );
            const hasAllSections = !isTeacher || classAssignments.some((a) => a.section === 'All');
            const allowedSections = hasAllSections
              ? ['All', 'A', 'B']
              : Array.from(new Set(classAssignments.map((a) => a.section)));
            const effectiveMarksSection = allowedSections.includes(marksEntrySection)
              ? marksEntrySection
              : allowedSections[0];

            const classStudents = students.filter(
              s => s.class_id === effectiveMarksClass && (effectiveMarksSection === 'All' || s.section === effectiveMarksSection)
            );
            const activeSubject = marksEntrySubjects.find(sub => sub.id === marksEntrySubjectId) || marksEntrySubjects[0];
            const handleMarksEnter = (e, col, rowIndex) => {
              if (e.key !== 'Enter') return;
              e.preventDefault();
              const nextInput = document.querySelector(
                `input[data-marks-col="${col}"][data-marks-row="${rowIndex + 1}"]`
              );
              if (nextInput) {
                nextInput.focus();
                nextInput.select();
              }
            };
            return (
              <div className="space-y-6">
                <div className="glass-panel p-4 sm:p-5 flex flex-wrap items-end gap-3 text-white">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Entry Mode</label>
                    <div className="flex items-center gap-1 p-1 bg-black/40 border border-white/10 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setMarksEntryMode('student')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-black transition ${
                          marksEntryMode === 'student'
                            ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Student-Wise
                      </button>
                      <button
                        type="button"
                        onClick={() => setMarksEntryMode('subject')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-black transition ${
                          marksEntryMode === 'subject'
                            ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Subject-Wise
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Examination</label>
                    <select
                      value={selectedExamId}
                      onChange={(e) => setSelectedExamId(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                    >
                      {exams.map(ex => (
                        <option key={ex.id} value={ex.id}>{ex.exam_name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Select Class</label>
                    <select
                      value={effectiveMarksClass}
                      onChange={(e) => {
                        const cls = e.target.value;
                        setMarksEntryClass(cls);
                        const firstStudent = students.find(
                          s => s.class_id === cls && (marksEntrySection === 'All' || s.section === marksEntrySection)
                        );
                        setMarksEntryStudentId(firstStudent ? firstStudent.id : '');
                      }}
                      className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                    >
                      {allowedMarksClasses.map((cls) => (
                        <option key={cls} value={cls}>{cls}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Select Section</label>
                    <select
                      value={effectiveMarksSection}
                      onChange={(e) => {
                        const sec = e.target.value;
                        setMarksEntrySection(sec);
                        const firstStudent = students.find(
                          s => s.class_id === effectiveMarksClass && (sec === 'All' || s.section === sec)
                        );
                        setMarksEntryStudentId(firstStudent ? firstStudent.id : '');
                      }}
                      className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                    >
                      {allowedSections.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec === 'All' ? 'All Sections' : `Section ${sec}`}
                        </option>
                      ))}
                    </select>
                  </div>

                  {marksEntryMode === 'student' ? (
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Select Student</label>
                      <select
                        value={marksEntryStudentId}
                        onChange={(e) => setMarksEntryStudentId(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                      >
                        {classStudents.length === 0 && (
                          <option value="">No students in this class &amp; section</option>
                        )}
                        {classStudents.map(s => (
                          <option key={s.id} value={s.id}>{s.full_name} ({s.registration_id}) - Sec {s.section}</option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Select Subject</label>
                      <select
                        value={activeSubject?.id || ''}
                        onChange={(e) => setMarksEntrySubjectId(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                      >
                        {marksEntrySubjects.map(sub => (
                          <option key={sub.id} value={sub.id}>{sub.name} ({sub.code})</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="glass-panel p-5 space-y-4 text-white">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <h3 className="font-bold text-white text-sm">
                      {marksEntryMode === 'student'
                        ? 'Teacher Marks Entry — Student-Wise Matrix'
                        : `Teacher Marks Entry — Subject-Wise (${activeSubject?.name || 'Subject'})`}
                    </h3>
                    <span className="text-xs font-bold text-teal-300 bg-teal-500/20 border border-teal-400/30 px-2.5 py-1 rounded-full">
                      {marksEntryMode === 'student' ? 'Student-Wise Entry' : 'Subject-Wise Entry'}
                    </span>
                  </div>

                  {marksEntryMode === 'student' ? (
                    <>
                      <div className="text-xs text-slate-400">
                        {(() => {
                          const stu = students.find(s => s.id === marksEntryStudentId);
                          return stu
                            ? `Entering marks for ${stu.full_name} • ${stu.registration_id} • ${stu.class_id} - '${stu.section}' (Press Enter to move down)`
                            : 'Select a student to enter marks';
                        })()}
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs min-w-[600px]">
                          <thead>
                            <tr className="bg-white/5 text-slate-400 uppercase border-b border-white/10">
                              <th className="py-2.5 px-3">Subject Name</th>
                              <th className="py-2.5 px-3 text-center">Full Marks</th>
                              <th className="py-2.5 px-3 text-center">Written</th>
                              <th className="py-2.5 px-3 text-center">Oral</th>
                              <th className="py-2.5 px-3 text-center">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/10">
                            {marksEntrySubjects.map((sub, rowIdx) => {
                              const existing = marks.find(m => m.student_id === marksEntryStudentId && m.exam_id === selectedExamId && m.subject_id === sub.id);
                              return (
                                <tr key={sub.id} className="hover:bg-white/5 transition">
                                  <td className="py-2.5 px-3 font-bold text-white">{sub.name} <span className="font-mono text-slate-400">({sub.code})</span></td>
                                  <td className="py-2.5 px-3 text-center font-mono font-black text-cyan-400">{sub.maxTotal}</td>
                                  <td className="py-2.5 px-3 text-center">
                                    <input
                                      type="number"
                                      min="0"
                                      max={sub.maxTheory}
                                      data-marks-col="written"
                                      data-marks-row={rowIdx}
                                      value={existing ? existing.theory_marks_obtained : ''}
                                      placeholder={`/ ${sub.maxTheory}`}
                                      onChange={(e) => updateMarkScore(sub, 'theory_marks_obtained', e.target.value, marksEntryStudentId)}
                                      onKeyDown={(e) => handleMarksEnter(e, 'written', rowIdx)}
                                      className="w-20 px-2 py-1 rounded-lg border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-center font-mono font-semibold text-xs"
                                    />
                                  </td>
                                  <td className="py-2.5 px-3 text-center">
                                    <input
                                      type="number"
                                      min="0"
                                      max={sub.maxPractical}
                                      data-marks-col="oral"
                                      data-marks-row={rowIdx}
                                      value={existing ? existing.practical_marks_obtained : ''}
                                      placeholder={`/ ${sub.maxPractical}`}
                                      onChange={(e) => updateMarkScore(sub, 'practical_marks_obtained', e.target.value, marksEntryStudentId)}
                                      onKeyDown={(e) => handleMarksEnter(e, 'oral', rowIdx)}
                                      className="w-20 px-2 py-1 rounded-lg border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-center font-mono font-semibold text-xs"
                                    />
                                  </td>
                                  <td className="py-2.5 px-3 text-center font-mono font-bold text-emerald-400">
                                    {existing ? Number(existing.theory_marks_obtained) + Number(existing.practical_marks_obtained) : 0} / {sub.maxTotal}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-xs text-slate-400">
                        {activeSubject
                          ? `Entering ${activeSubject.name} (${activeSubject.code}) marks for ${marksEntryClass}${marksEntrySection !== 'All' ? ` - Sec '${marksEntrySection}'` : ''} • Full Marks: ${activeSubject.maxTotal} (Press Enter to move down)`
                          : 'No subject available'}
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs min-w-[650px]">
                          <thead>
                            <tr className="bg-white/5 text-slate-400 uppercase border-b border-white/10">
                              <th className="py-2.5 px-3">Roll No</th>
                              <th className="py-2.5 px-3">Registration ID</th>
                              <th className="py-2.5 px-3">Student Name</th>
                              <th className="py-2.5 px-3 text-center">Full Marks</th>
                              <th className="py-2.5 px-3 text-center">Written</th>
                              <th className="py-2.5 px-3 text-center">Oral</th>
                              <th className="py-2.5 px-3 text-center">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/10">
                            {classStudents.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="py-6 text-center text-slate-400">
                                  No students found in {marksEntryClass}{marksEntrySection !== 'All' ? ` - Section ${marksEntrySection}` : ''}.
                                </td>
                              </tr>
                            ) : (
                              classStudents.map((stu, rowIdx) => {
                                const existing = activeSubject
                                  ? marks.find(m => m.student_id === stu.id && m.exam_id === selectedExamId && m.subject_id === activeSubject.id)
                                  : null;
                                return (
                                  <tr key={stu.id} className="hover:bg-white/5 transition">
                                    <td className="py-2.5 px-3 font-mono text-slate-300">#{stu.roll_no}</td>
                                    <td className="py-2.5 px-3 font-mono font-bold text-cyan-400">{stu.registration_id}</td>
                                    <td className="py-2.5 px-3 font-bold text-white">
                                      {stu.full_name} <span className="text-slate-400 font-normal">Sec '{stu.section}'</span>
                                    </td>
                                    <td className="py-2.5 px-3 text-center font-mono font-black text-cyan-400">{activeSubject?.maxTotal ?? 0}</td>
                                    <td className="py-2.5 px-3 text-center">
                                      <input
                                        type="number"
                                        min="0"
                                        max={activeSubject?.maxTheory ?? 0}
                                        data-marks-col="written"
                                        data-marks-row={rowIdx}
                                        value={existing ? existing.theory_marks_obtained : ''}
                                        placeholder={`/ ${activeSubject?.maxTheory ?? 0}`}
                                        onChange={(e) => updateMarkScore(activeSubject, 'theory_marks_obtained', e.target.value, stu.id)}
                                        onKeyDown={(e) => handleMarksEnter(e, 'written', rowIdx)}
                                        className="w-20 px-2 py-1 rounded-lg border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-center font-mono font-semibold text-xs"
                                      />
                                    </td>
                                    <td className="py-2.5 px-3 text-center">
                                      <input
                                        type="number"
                                        min="0"
                                        max={activeSubject?.maxPractical ?? 0}
                                        data-marks-col="oral"
                                        data-marks-row={rowIdx}
                                        value={existing ? existing.practical_marks_obtained : ''}
                                        placeholder={`/ ${activeSubject?.maxPractical ?? 0}`}
                                        onChange={(e) => updateMarkScore(activeSubject, 'practical_marks_obtained', e.target.value, stu.id)}
                                        onKeyDown={(e) => handleMarksEnter(e, 'oral', rowIdx)}
                                        className="w-20 px-2 py-1 rounded-lg border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-center font-mono font-semibold text-xs"
                                      />
                                    </td>
                                    <td className="py-2.5 px-3 text-center font-mono font-bold text-emerald-400">
                                      {existing ? Number(existing.theory_marks_obtained) + Number(existing.practical_marks_obtained) : 0} / {activeSubject?.maxTotal ?? 0}
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })()}

          {activeView === 'admit-card' && (
            <div className="space-y-6">
              <div className="no-print glass-panel p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 text-white">
                <div className="flex flex-wrap items-center gap-3">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Examination</label>
                    <select
                      value={selectedExamId}
                      onChange={(e) => setSelectedExamId(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                    >
                      {exams.map(ex => (
                        <option key={ex.id} value={ex.id}>{ex.exam_name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Issuance Mode</label>
                    <select
                      value={printMode}
                      onChange={(e) => setPrintMode(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                    >
                      <option value="single">Single Student </option>
                      <option value="class">Bulk Class-Wise </option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Select Class</label>
                    <select
                      value={admitClass}
                      onChange={(e) => {
                        const newClass = e.target.value;
                        setAdmitClass(newClass);
                        const match = students.find((s) => (newClass === 'All' || s.class_id === newClass) && (admitSection === 'All' || s.section === admitSection));
                        if (match) setSelectedSingleStudentId(match.id);
                      }}
                      className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                    >
                      <option value="All">All Classes</option>
                      {CLASS_LEVELS.map((cls) => (
                        <option key={cls} value={cls}>{cls}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Select Section</label>
                    <select
                      value={admitSection}
                      onChange={(e) => {
                        const newSec = e.target.value;
                        setAdmitSection(newSec);
                        const match = students.find((s) => (admitClass === 'All' || s.class_id === admitClass) && (newSec === 'All' || s.section === newSec));
                        if (match) setSelectedSingleStudentId(match.id);
                      }}
                      className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                    >
                      <option value="All">All Sections</option>
                      <option value="A">Section A</option>
                      <option value="B">Section B</option>
                    </select>
                  </div>

                  {printMode === 'single' && (
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Select Student</label>
                      <select
                        value={selectedSingleStudentId}
                        onChange={(e) => setSelectedSingleStudentId(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white max-w-[220px]"
                      >
                        {filteredAdmitStudents.map(s => (
                          <option key={s.id} value={s.id}>
                            {s.full_name} ({s.registration_id}) - Sec {s.section}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Page Level</label>
                    <select
                      value={admitCardPage}
                      onChange={(e) => setAdmitCardPage(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                    >
                      <option value="front">Front Page</option>
                      <option value="back">Back Page</option>
                      <option value="both">Both Pages</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Mobile Display</label>
                    <div className="flex items-center gap-1 p-0.5 bg-black/40 border border-white/10 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setAdmitMobileFitMode('fit')}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                          admitMobileFitMode === 'fit'
                            ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                        title="Fit entire A5 landscape page ratio in mobile screen without scrolling"
                      >
                        <Smartphone className="w-3.5 h-3.5" /> A5 Fit
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdmitMobileFitMode('scroll')}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                          admitMobileFitMode === 'scroll'
                            ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                        title="100% full scale with horizontal scroll"
                      >
                        <Maximize2 className="w-3.5 h-3.5" /> 100%
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setIsRoutineEditable((prev) => {
                        const next = !prev;
                        if (next && admitCardPage === 'front') {
                          setAdmitCardPage('both');
                        }
                        return next;
                      });
                    }}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition border ${
                      isRoutineEditable
                        ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/20'
                        : 'bg-white/10 text-slate-200 border-white/20 hover:bg-white/20'
                    }`}
                    title="Click to edit dates, subjects or delete routine rows"
                  >
                    <FileText className="w-4 h-4" /> {isRoutineEditable ? 'Done Editing' : 'Edit Routine'}
                  </button>
                  <button
                    onClick={triggerPrint}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition"
                  >
                    <Printer className="w-4 h-4" /> Print Admit Cards
                  </button>
                </div>
              </div>

              {isRoutineEditable && (
                <div className="no-print bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs px-4 py-2.5 rounded-xl flex flex-wrap items-center justify-between gap-3 shadow-sm">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span><strong>রুটিন এডিট মোড চালু আছে:</strong> অ্যাডমিট কার্ডের পেছনের পৃষ্ঠায় যেকোনো তারিখ/বিষয় সরাসরি এডিট করতে পারেন অথবা কোনো তারিখ মুছে ফেলতে লাল ডিলিট বোতাম (<Trash2 className="w-3.5 h-3.5 inline text-rose-400 mx-0.5" />) ব্যবহার করুন।</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => addRoutineRow(selectedExamId)}
                      className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1 shadow"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Date / Subject
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsRoutineEditable(false)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow"
                    >
                      Done Editing
                    </button>
                  </div>
                </div>
              )}

              {/* A5 Ratio Indicator & Print Assurance */}
              <div className="no-print flex items-center justify-between text-xs text-slate-400 px-1">
                <span className="flex items-center gap-1.5 font-semibold text-cyan-400">
                  <FileText className="w-3.5 h-3.5" /> ISO 216 A5 Landscape Ratio (210mm × 148mm • 1.42:1)
                </span>
                <span className="text-[11px] text-slate-400 hidden sm:inline">
                  Fitted to mobile screen ratio • 100% Print Safe
                </span>
              </div>

              <div className="printable-area admit-cards-area space-y-12">
                {(() => {
                  const targetList = printMode === 'single'
                    ? (students.filter(s => s.id === selectedSingleStudentId).length ? students.filter(s => s.id === selectedSingleStudentId) : filteredAdmitStudents.slice(0, 1))
                    : filteredAdmitStudents;
                  if (targetList.length === 0) {
                    return (
                      <div className="glass-panel p-8 text-center text-slate-300">
                        <p className="font-bold text-sm">No students found matching the selected class and section.</p>
                        <p className="text-xs text-slate-400 mt-1">Try selecting another class or &apos;All Sections&apos;.</p>
                      </div>
                    );
                  }
                  return targetList.map(stu => {
                  const examObj = exams.find(e => e.id === selectedExamId) || exams[0];
                  return (
                    <div key={stu.id} className="space-y-6">
                      {/* FRONT PAGE */}
                      {(admitCardPage === 'front' || admitCardPage === 'both') && (
                      <A5PageFitWrapper fitMode={admitMobileFitMode}>
                        <div className="admit-card-sheet">
                          <div className="print-admit-card-box printable-card bg-white border-2 border-black rounded-xl p-6 sm:p-7 shadow-sm flex flex-col w-full h-[560px] justify-between text-black">
                            {/* Top Header */}
                            <div className="flex items-start justify-between gap-4 pb-3 border-b-2 border-black">
                              <div className="flex items-center gap-3">
                                <div className="w-16 h-16 rounded-lg bg-white border border-black/20 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                                  {schoolProfile.logo_url ? (
                                    <img
                                      src={schoolProfile.logo_url}
                                      alt={schoolProfile.school_name}
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-contain"
                                    />
                                  ) : (
                                    <div className="w-14 h-14"><KALogo /></div>
                                  )}
                                </div>
                                <div>
                                  <div className="text-[10px] font-bold text-black/60 tracking-[0.14em] uppercase">
                                    DISE: {schoolProfile.dise_no} • Estd: 2017
                                  </div>
                                  <h3 className="text-xl font-black text-black tracking-tight uppercase leading-tight">
                                    {schoolProfile.school_name}
                                  </h3>
                                  <div className="text-xs text-black/60">{schoolProfile.address}</div>
                                </div>
                              </div>

                              <div className="text-right shrink-0 flex flex-col items-end">
                                <div className="text-base font-bold text-black">
                                  {examObj.exam_name}
                                </div>
                                <div className="admit-card-title-box inline-block bg-black text-white border-2 border-black text-xs font-black tracking-[0.28em] uppercase px-3.5 py-1 mt-1.5 rounded-sm">
                                  ADMIT CARD
                                </div>
                              </div>
                            </div>

                            {/* Middle Row: Candidate Details (Left) & Dashed Student Photo Box (Right) */}
                            <div className="flex items-stretch gap-3.5 my-2">
                              <div className="flex-1 bg-slate-50 border border-black/20 rounded-lg px-3 py-2 grid grid-cols-4 gap-y-2 gap-x-3 items-center">
                                <div className="leading-tight">
                                  <div className="text-[9px] text-black/50 font-semibold uppercase tracking-wide leading-tight">Candidate Name</div>
                                  <div className="text-sm font-black text-black leading-snug truncate">
                                    {stu.full_name}
                                  </div>
                                </div>

                                <div className="leading-tight">
                                  <div className="text-[9px] text-black/50 font-semibold uppercase tracking-wide leading-tight">Roll Number</div>
                                  <div className="text-sm font-black text-black tabular-nums leading-snug">
                                    {stu.roll_no}
                                  </div>
                                </div>

                                <div className="leading-tight">
                                  <div className="text-[9px] text-black/50 font-semibold uppercase tracking-wide leading-tight">Registration ID</div>
                                  <div className="text-xs font-bold text-black tabular-nums leading-snug">
                                    {stu.registration_id}
                                  </div>
                                </div>

                                <div className="leading-tight">
                                  <div className="text-[9px] text-black/50 font-semibold uppercase tracking-wide leading-tight">Class &amp; Section</div>
                                  <div className="text-xs font-bold text-black leading-snug">
                                    {stu.class_id} - Sec &apos;{stu.section}&apos;
                                  </div>
                                </div>

                                <div className="leading-tight">
                                  <div className="text-[9px] text-black/50 font-semibold uppercase tracking-wide leading-tight">Father&apos;s Name</div>
                                  <div className="text-xs font-bold text-black leading-snug truncate">
                                    {stu.father_name}
                                  </div>
                                </div>

                                <div className="leading-tight">
                                  <div className="text-[9px] text-black/50 font-semibold uppercase tracking-wide leading-tight">Mother&apos;s Name</div>
                                  <div className="text-xs font-bold text-black leading-snug truncate">
                                    {stu.mother_name}
                                  </div>
                                </div>

                                <div className="leading-tight">
                                  <div className="text-[9px] text-black/50 font-semibold uppercase tracking-wide leading-tight">Student Phone</div>
                                  <div className="text-xs font-bold text-black tabular-nums leading-snug">
                                    {stu.mobile_no ? `+91 ${stu.mobile_no}` : (stu.phone || '—')}
                                  </div>
                                </div>

                                <div className="leading-tight">
                                  <div className="text-[9px] text-black/50 font-semibold uppercase tracking-wide leading-tight">Date of Birth</div>
                                  <div className="text-xs font-bold text-black tabular-nums leading-snug">
                                    {stu.dob || '—'}
                                  </div>
                                </div>
                              </div>

                              {/* Dashed Student Passport Photo Container (35mm x 45mm) */}
                              <div className="shrink-0 border-2 border-dashed border-black/30 rounded-lg p-1.5 flex items-center justify-center bg-white">
                                <div
                                  data-testid="admit-student-photo-box"
                                  className="admit-photo-box w-[27mm] h-[35mm] bg-slate-50 border border-black/15 rounded flex flex-col items-center justify-center p-1 text-center relative overflow-hidden"
                                >
                                  {stu.photo ? (
                                    <img
                                      src={getStudentPhotoUrl(stu.photo, { width: 324, height: 420 })}
                                      alt={stu.full_name}
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-cover rounded"
                                    />
                                  ) : (
                                    <>
                                      <span className="text-2xl font-black text-black/80 select-none leading-none">
                                        {stu.full_name.charAt(0)}
                                      </span>
                                      <span className="text-[9px] font-bold text-black/50 tracking-wider uppercase mt-1 leading-tight">
                                        PASSPORT PHOTO
                                      </span>
                                      <span className="text-[8px] font-mono text-black/40 mt-0.5 leading-none">
                                        45mm × 35mm
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Important Instructions Box (Bengali + English) */}
                            <div className="admit-instructions bg-slate-50 border border-black/20 rounded-lg p-2.5 mb-2.5">
                              <div className="admit-instructions-title text-[12px] font-bold text-black mb-1">
                                পরীক্ষার্থীদের জন্য গুরুত্বপূর্ণ নির্দেশাবলী (IMPORTANT INSTRUCTIONS):
                              </div>
                              <ul className="admit-instructions-list text-[11.5px] text-black/80 space-y-1 list-disc pl-5 leading-relaxed">
                                {ADMIT_INSTRUCTIONS.map((inst, idx) => (
                                  <li key={idx}>{inst}</li>
                                ))}
                              </ul>
                            </div>

                            {/* Signature Footer Row — Fully Visible in Print & Screen */}
                            <div className="border-t border-black/15 pt-2 pb-0.5">
                              <div className="grid grid-cols-3 gap-6 text-center items-end">
                                <div>
                                  <div className="h-12 mb-1" aria-hidden="true" />
                                  <div className="border-t border-black/40 pt-1 text-[11px] font-bold text-black leading-tight">
                                    Student&apos;s Signature
                                  </div>
                                </div>

                                <div>
                                  <div className="h-12 flex items-end justify-center mb-1">
                                    {schoolProfile.controller_signature_url ? (
                                      <img
                                        src={schoolProfile.controller_signature_url}
                                        alt="Controller Signature"
                                        className="max-h-11 max-w-[48mm] object-contain"
                                      />
                                    ) : (
                                      <span className="text-xs sm:text-sm italic text-black/70 font-serif leading-tight">
                                        {schoolProfile.controller_name}
                                      </span>
                                    )}
                                  </div>
                                  <div className="border-t border-black/40 pt-1 text-[11px] font-bold text-black leading-tight">
                                    Controller of Examinations
                                  </div>
                                </div>

                                <div className="relative">
                                  <div className="h-12 flex items-end justify-center mb-1">
                                    {schoolProfile.principal_signature_url ? (
                                      <img
                                        src={schoolProfile.principal_signature_url}
                                        alt="Principal Signature"
                                        className="max-h-12 max-w-[54mm] object-contain"
                                      />
                                    ) : (
                                      <span className="text-sm sm:text-base italic font-bold text-black font-serif leading-tight">
                                        {schoolProfile.principal_name}
                                      </span>
                                    )}
                                  </div>
                                  <div className="border-t border-black/40 pt-1 text-[11px] font-bold text-black leading-tight">
                                    Principal &amp; School Seal
                                  </div>
                                  {schoolProfile.seal_url ? (
                                    <img
                                      src={schoolProfile.seal_url}
                                      alt="School Seal"
                                      className="pointer-events-none absolute -top-4 right-0 h-12 w-12 object-contain opacity-90"
                                    />
                                  ) : null}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </A5PageFitWrapper>
                      )}

                      {/* BACK PAGE */}
                      {(admitCardPage === 'back' || admitCardPage === 'both') && (
                      <A5PageFitWrapper fitMode={admitMobileFitMode}>
                        <div className="admit-card-sheet">
                          <div className="page-break printable-card bg-white border-2 border-black rounded-xl p-4 sm:p-5 shadow-md w-full h-[560px] flex flex-col justify-between text-black">
                            <div>
                              <div className="flex items-start justify-between gap-4 border-b-2 border-black pb-1.5 mb-2">
                                <div>
                                  <h3 className="font-black text-black uppercase text-xs sm:text-sm tracking-wide">Admit Card - Exam Routine</h3>
                                  <p className="text-[10px] text-black/60 font-semibold mt-0.5">
                                    {examObj.exam_name}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  {isRoutineEditable && (
                                    <div className="no-print flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => addRoutineRow(examObj.id)}
                                        className="px-2 py-0.5 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold flex items-center gap-1 shadow-xs transition"
                                        title="Add a new row / date to routine"
                                      >
                                        <Plus className="w-3 h-3" /> Add Row
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => resetRoutine(examObj.id)}
                                        className="px-2 py-0.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 text-[10px] font-bold flex items-center gap-1 transition"
                                        title="Reset routine to default"
                                      >
                                        <RotateCcw className="w-3 h-3" /> Reset
                                      </button>
                                    </div>
                                  )}
                                  <span className="text-xs sm:text-sm font-black text-black text-right leading-tight">
                                    {stu.class_id}
                                  </span>
                                </div>
                              </div>
                              <table className="admit-schedule-table w-full text-left border-collapse text-[10px] sm:text-[10.5px] border border-black/30 table-fixed">
                                <thead>
                                  <tr className="bg-black text-white uppercase text-[10px]">
                                    <th className={`py-1 px-2 border border-black ${isRoutineEditable ? 'w-[25%]' : 'w-[27%]'}`}>Date &amp; Day</th>
                                    <th className={`py-1 px-2 border border-black ${isRoutineEditable ? 'w-[20%]' : 'w-[22%]'}`}>Time</th>
                                    <th className={`py-1 px-2 border border-black ${isRoutineEditable ? 'w-[25%]' : 'w-[27%]'}`}>Subject Name</th>
                                    <th className="py-1 px-2 border border-black text-center w-[11%]">Max Marks</th>
                                    <th className={`py-1 px-2 border border-black ${isRoutineEditable ? 'w-[11%]' : 'w-[13%]'}`}>Type</th>
                                    {isRoutineEditable && (
                                      <th className="no-print py-1 px-1.5 border border-black text-center w-[8%] bg-rose-800 text-white font-bold">Action</th>
                                    )}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-black/15">
                                  {(() => {
                                    const routineList = examObj.routine !== undefined ? examObj.routine : buildRoutine();
                                    if (routineList.length === 0) {
                                      return (
                                        <tr>
                                          <td colSpan={isRoutineEditable ? 6 : 5} className="py-4 text-center text-slate-500 font-semibold text-xs">
                                            No routine dates scheduled.
                                            {isRoutineEditable && (
                                              <button
                                                type="button"
                                                onClick={() => addRoutineRow(examObj.id)}
                                                className="ml-2 text-indigo-600 underline font-bold"
                                              >
                                                + Add Date / Subject
                                              </button>
                                            )}
                                          </td>
                                        </tr>
                                      );
                                    }
                                    return routineList.map((sub, idx) => {
                                      const displayDate = sub.date ? (sub.day ? `${sub.date} (${sub.day})` : sub.date) : '—';
                                      return (
                                        <tr key={sub.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                                          <td className="py-0.5 sm:py-1 px-1.5 border border-black/20 font-bold leading-tight">
                                            {isRoutineEditable ? (
                                              <input
                                                type="text"
                                                value={sub.date ? (sub.day ? `${sub.date} (${sub.day})` : sub.date) : ''}
                                                onChange={(e) => {
                                                  const val = e.target.value;
                                                  const match = val.match(/^(.*?)\s*\(([^)]*)\)\s*$/);
                                                  updateRoutineRow(
                                                    examObj.id,
                                                    sub.id,
                                                    match ? { date: match[1].trim(), day: match[2].trim() } : { date: val, day: '' }
                                                  );
                                                }}
                                                placeholder="Date (Day)"
                                                className="w-full bg-blue-50/80 border border-blue-400 rounded px-1 py-0.5 text-[10px] font-bold text-black focus:outline-none focus:bg-white"
                                              />
                                            ) : (
                                              <span className="truncate block">{displayDate}</span>
                                            )}
                                          </td>
                                          <td className="py-0.5 sm:py-1 px-1.5 border border-black/20 font-mono text-[10px] leading-tight">
                                            {isRoutineEditable ? (
                                              <input
                                                type="text"
                                                value={sub.time || ''}
                                                onChange={(e) => updateRoutineRow(examObj.id, sub.id, { time: e.target.value })}
                                                placeholder="Time"
                                                className="w-full bg-blue-50/80 border border-blue-400 rounded px-1 py-0.5 font-mono text-[10px] text-black focus:outline-none focus:bg-white"
                                              />
                                            ) : (
                                              <span className="truncate block">{sub.time || '—'}</span>
                                            )}
                                          </td>
                                          <td className="py-0.5 sm:py-1 px-1.5 border border-black/20 font-bold text-black leading-tight">
                                            {isRoutineEditable ? (
                                              <input
                                                type="text"
                                                value={sub.name || ''}
                                                onChange={(e) => updateRoutineRow(examObj.id, sub.id, { name: e.target.value })}
                                                placeholder="Subject Name"
                                                className="w-full bg-blue-50/80 border border-blue-400 rounded px-1 py-0.5 font-bold text-[10px] text-black focus:outline-none focus:bg-white"
                                              />
                                            ) : (
                                              <span className="truncate block">{sub.name || '—'}</span>
                                            )}
                                          </td>
                                          <td className="py-0.5 sm:py-1 px-1.5 border border-black/20 text-center font-mono font-black text-black leading-tight">
                                            {isRoutineEditable ? (
                                              <input
                                                type="text"
                                                value={sub.maxTotal ?? ''}
                                                onChange={(e) => updateRoutineRow(examObj.id, sub.id, { maxTotal: e.target.value })}
                                                placeholder="Marks"
                                                className="w-full bg-blue-50/80 border border-blue-400 rounded px-1 py-0.5 text-center font-mono font-black text-[10px] text-black focus:outline-none focus:bg-white"
                                              />
                                            ) : (
                                              sub.maxTotal ?? '—'
                                            )}
                                          </td>
                                          <td className="py-0.5 sm:py-1 px-1.5 border border-black/20 leading-tight">
                                            {isRoutineEditable ? (
                                              <input
                                                type="text"
                                                value={sub.type || ''}
                                                onChange={(e) => updateRoutineRow(examObj.id, sub.id, { type: e.target.value })}
                                                placeholder="Type"
                                                className="w-full bg-blue-50/80 border border-blue-400 rounded px-1 py-0.5 text-[10px] text-black focus:outline-none focus:bg-white"
                                              />
                                            ) : (
                                              <span className="truncate block">{sub.type || '—'}</span>
                                            )}
                                          </td>
                                          {isRoutineEditable && (
                                            <td className="no-print py-0.5 px-1 border border-black/20 text-center align-middle">
                                              <button
                                                type="button"
                                                onClick={() => deleteRoutineRow(examObj.id, sub.id)}
                                                className="p-1 rounded bg-rose-100 hover:bg-rose-600 text-rose-600 hover:text-white transition inline-flex items-center justify-center shadow-xs"
                                                title="Delete this date / routine row"
                                              >
                                                <Trash2 className="w-3.5 h-3.5" />
                                              </button>
                                            </td>
                                          )}
                                        </tr>
                                      );
                                    });
                                  })()}
                                </tbody>
                              </table>
                            </div>
                            <div className="border-t border-black/20 pt-1 flex items-center justify-between text-[10px] text-black/60 font-medium">
                              <span>* Candidates must report 15 minutes before exam commencement with valid photo ID.</span>
                              <span>Hall Ticket Backpage</span>
                            </div>
                          </div>
                        </div>
                      </A5PageFitWrapper>
                      )}
                    </div>
                  );
                });
                })()}
              </div>
            </div>
          )}

          {activeView === 'id-cards' && (
            <div className="space-y-6">
              <div className="no-print glass-panel p-4 sm:p-5 flex flex-col gap-4 text-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                  {/* Student vs Teacher Toggle */}
                  <div className="flex items-center gap-1.5 p-1 bg-black/40 border border-white/10 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setIdCardTargetType('student')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition ${
                        idCardTargetType === 'student'
                          ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <GraduationCap className="w-3.5 h-3.5" /> Students ({students.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setIdCardTargetType('teacher')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition ${
                        idCardTargetType === 'teacher'
                          ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <User className="w-3.5 h-3.5" /> Teachers ({teachers.length})
                    </button>
                  </div>

                  <div className="flex flex-col items-stretch sm:items-end gap-1">
                    <button
                      onClick={triggerPrint}
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition"
                    >
                      <Printer className="w-4 h-4" /> Print ID Cards
                    </button>
                    <span className="text-[10px] text-slate-400 font-semibold text-center sm:text-right">
                      Front only • CR80 85.6 × 54 mm (portrait) • 2 mm bleed
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {idCardTargetType === 'student' ? (
                    <>
                      <div>
                        <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Issuance Mode</label>
                        <select
                          value={printMode}
                          onChange={(e) => setPrintMode(e.target.value)}
                          className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                        >
                          <option value="single">Single Student</option>
                          <option value="class">Bulk Class-Wise</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Select Class</label>
                        <select
                          value={idCardClass}
                          onChange={(e) => {
                            const newClass = e.target.value;
                            setIdCardClass(newClass);
                            const match = students.find((s) => (newClass === 'All' || s.class_id === newClass) && (idCardSection === 'All' || s.section === idCardSection));
                            if (match) setSelectedSingleStudentId(match.id);
                          }}
                          className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                        >
                          <option value="All">All Classes</option>
                          {CLASS_LEVELS.map((cls) => (
                            <option key={cls} value={cls}>{cls}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Select Section</label>
                        <select
                          value={idCardSection}
                          onChange={(e) => {
                            const newSec = e.target.value;
                            setIdCardSection(newSec);
                            const match = students.find((s) => (idCardClass === 'All' || s.class_id === idCardClass) && (newSec === 'All' || s.section === newSec));
                            if (match) setSelectedSingleStudentId(match.id);
                          }}
                          className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                        >
                          <option value="All">All Sections</option>
                          <option value="A">Section A</option>
                          <option value="B">Section B</option>
                        </select>
                      </div>

                      {printMode === 'single' && (
                        <div>
                          <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Select Student</label>
                          <select
                            value={selectedSingleStudentId}
                            onChange={(e) => setSelectedSingleStudentId(e.target.value)}
                            className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white max-w-[230px]"
                          >
                            {filteredIdCardStudents.map((s) => (
                              <option key={s.id} value={s.id}>{s.full_name} ({s.registration_id}) - Sec {s.section}</option>
                            ))}
                          </select>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Issuance Mode</label>
                        <select
                          value={printMode}
                          onChange={(e) => setPrintMode(e.target.value)}
                          className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                        >
                          <option value="single">Single Teacher</option>
                          <option value="all">All Faculty ({teachers.length})</option>
                        </select>
                      </div>

                      {printMode === 'single' && (
                        <div>
                          <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Select Teacher</label>
                          <select
                            value={selectedSingleTeacherId}
                            onChange={(e) => setSelectedSingleTeacherId(e.target.value)}
                            className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white max-w-[260px]"
                          >
                            {teachers.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.full_name} - {t.subject} ({t.employee_id})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </>
                  )}

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Card Design</label>
                    <select
                      value={idCardDesign}
                      onChange={(e) => setIdCardDesign(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                    >
                      {ID_CARD_DESIGNS.map((design) => (
                        <option key={design.id} value={design.id}>{design.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="id-cards-print-wrap w-full overflow-x-auto pb-8">
                <div className="id-cards-area flex flex-wrap justify-center gap-6">
                  {idCardTargetType === 'student'
                    ? (printMode === 'single'
                        ? (students.filter((s) => s.id === selectedSingleStudentId).length ? students.filter((s) => s.id === selectedSingleStudentId) : filteredIdCardStudents.slice(0, 1))
                        : filteredIdCardStudents
                      ).map((stu) => (
                        <StudentIdCard
                          key={stu.id}
                          student={stu}
                          schoolProfile={schoolProfile}
                          design={idCardDesign}
                          type="student"
                        />
                      ))
                    : (printMode === 'single'
                        ? teachers.filter((t) => t.id === selectedSingleTeacherId)
                        : teachers
                      ).map((tch) => (
                        <StudentIdCard
                          key={tch.id}
                          student={tch}
                          schoolProfile={schoolProfile}
                          design={idCardDesign}
                          type="teacher"
                        />
                      ))}
                </div>
                {idCardTargetType === 'student' && (printMode === 'single' ? (students.filter((s) => s.id === selectedSingleStudentId).length ? [1] : filteredIdCardStudents.slice(0, 1)) : filteredIdCardStudents).length === 0 && (
                  <div className="glass-panel p-8 text-center text-slate-300 w-full max-w-lg mx-auto mt-4">
                    <p className="font-bold text-sm">No students found matching the selected class and section.</p>
                    <p className="text-xs text-slate-400 mt-1">Try selecting another class or &apos;All Sections&apos;.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeView === 'birthday-card' && (() => {
            const pool = birthdayTargetType === 'student' ? students : teachers;
            const monthList = [
              { id: 'all', label: 'All Months' },
              { id: '01', label: 'January' },
              { id: '02', label: 'February' },
              { id: '03', label: 'March' },
              { id: '04', label: 'April' },
              { id: '05', label: 'May' },
              { id: '06', label: 'June' },
              { id: '07', label: 'July' },
              { id: '08', label: 'August' },
              { id: '09', label: 'September' },
              { id: '10', label: 'October' },
              { id: '11', label: 'November' },
              { id: '12', label: 'December' },
            ];

            // Filter candidates by month and search query
            const candidatePool = pool.filter((person) => {
              // Month check
              if (birthdayMonth !== 'all') {
                const pMonth = person.dob ? person.dob.split('-')[1] : null;
                if (pMonth !== birthdayMonth) return false;
              }

              // Search query check
              if (birthdaySearchQuery.trim()) {
                const q = birthdaySearchQuery.toLowerCase().trim();
                const name = (person.full_name || '').toLowerCase();
                const roll = String(person.roll_no || '');
                const reg = (person.registration_id || '').toLowerCase();
                const emp = (person.employee_id || '').toLowerCase();
                const mobile = (person.mobile_no || person.phone || '');
                const guardian = (person.guardian_name || person.father_name || '').toLowerCase();
                const cls = (person.class_id || '').toLowerCase();
                const desig = (person.designation || '').toLowerCase();
                const subj = (person.subject || '').toLowerCase();

                const match =
                  name.includes(q) ||
                  roll.includes(q) ||
                  reg.includes(q) ||
                  emp.includes(q) ||
                  mobile.includes(q) ||
                  guardian.includes(q) ||
                  cls.includes(q) ||
                  desig.includes(q) ||
                  subj.includes(q);
                if (!match) return false;
              }

              return true;
            });

            // Sort by birth day within the month for a natural chronological birthday calendar
            candidatePool.sort((a, b) => {
              const dayA = a.dob ? parseInt(a.dob.split('-')[2] || '0', 10) : 0;
              const dayB = b.dob ? parseInt(b.dob.split('-')[2] || '0', 10) : 0;
              return dayA - dayB;
            });

            // Filter for display/print (respecting single person selection)
            const filteredPool = candidatePool.filter((person) => {
              if (birthdayPrintMode === 'single' && selectedBirthdayPersonId && selectedBirthdayPersonId !== 'all') {
                return person.id === selectedBirthdayPersonId;
              }
              return true;
            });

            const currentMonthObj = monthList.find((m) => m.id === birthdayMonth) || monthList[0];

            return (
              <div className="space-y-6">
                {/* Control Panel (Hidden during Print) */}
                <div className="no-print glass-panel p-4 sm:p-6 space-y-5 text-white">
                  <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border-b border-white/10 pb-4">
                    {/* Student vs Teacher Toggle */}
                    <div className="flex items-center gap-1.5 p-1 bg-black/40 border border-white/10 rounded-xl shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setBirthdayTargetType('student');
                          setSelectedBirthdayPersonId('all');
                        }}
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-black transition ${
                          birthdayTargetType === 'student'
                            ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <GraduationCap className="w-4 h-4" /> Students ({students.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBirthdayTargetType('teacher');
                          setSelectedBirthdayPersonId('all');
                        }}
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-black transition ${
                          birthdayTargetType === 'teacher'
                            ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <User className="w-4 h-4" /> Teachers ({teachers.length})
                      </button>
                    </div>

                    {/* Print Button & Specs */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <button
                        type="button"
                        onClick={triggerPrint}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-600 hover:from-amber-600 hover:to-indigo-700 text-white text-xs font-black flex items-center justify-center gap-2 shadow-md transition"
                      >
                        <Printer className="w-4 h-4" /> Print Birthday Cards (A4)
                      </button>
                      <span className="text-[10px] text-slate-400 font-semibold text-center sm:text-right">
                        A4 Paper • 1 Full Card Per Page
                      </span>
                    </div>
                  </div>

                  {/* Filter Toolbar: Month, Search, and Mode */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                    {/* Month Filter Dropdown */}
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                        Select Month
                      </label>
                      <select
                        value={birthdayMonth}
                        onChange={(e) => {
                          setBirthdayMonth(e.target.value);
                          setSelectedBirthdayPersonId('all');
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                      >
                        {monthList.map((m) => {
                          const count = pool.filter((p) => m.id === 'all' || (p.dob && p.dob.split('-')[1] === m.id)).length;
                          return (
                            <option key={m.id} value={m.id}>
                              {m.label} ({count})
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {/* Search Input */}
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                        Search (Name, Roll, Mobile, Class)
                      </label>
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={birthdaySearchQuery}
                          onChange={(e) => setBirthdaySearchQuery(e.target.value)}
                          placeholder="Search name, phone, roll..."
                          className="w-full pl-8 pr-3 py-2 rounded-xl glass-input text-white text-xs placeholder:text-slate-500 font-semibold focus:outline-none focus:border-cyan-400"
                        />
                        {birthdaySearchQuery && (
                          <button
                            type="button"
                            onClick={() => setBirthdaySearchQuery('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Print Mode: All vs Single Card */}
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                        Print Mode
                      </label>
                      <select
                        value={birthdayPrintMode}
                        onChange={(e) => setBirthdayPrintMode(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white"
                      >
                        <option value="all">All Filtered Cards ({filteredPool.length})</option>
                        <option value="single">Single Card Only</option>
                      </select>
                    </div>

                    {/* Single Person Picker if Print Mode is Single */}
                    {birthdayPrintMode === 'single' ? (
                      <div>
                        <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                          Select Person ({candidatePool.length} available)
                        </label>
                        <select
                          value={selectedBirthdayPersonId}
                          onChange={(e) => setSelectedBirthdayPersonId(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs font-bold text-white"
                        >
                          <option value="all">First Available Card ({candidatePool.length})</option>
                          {candidatePool.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.full_name} ({p.dob ? p.dob : 'No DOB'}{p.class_id ? ` • ${p.class_id}` : ''})
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-bold">
                        <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>Showing {filteredPool.length} {birthdayTargetType === 'student' ? 'students' : 'teachers'}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Printable Birthday Cards Grid */}
                <div className="birthday-cards-area">
                  {filteredPool.length === 0 ? (
                    <div className="no-print bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center max-w-lg mx-auto">
                      <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-600 mx-auto flex items-center justify-center mb-3">
                        <Cake className="w-8 h-8" />
                      </div>
                      <h3 className="text-base font-black text-slate-800">
                        No birthdays found in {currentMonthObj.label}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Try selecting another month or clearing your search filter.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setBirthdayMonth('all');
                          setBirthdaySearchQuery('');
                        }}
                        className="mt-4 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
                      >
                        Show All Months ({pool.length})
                      </button>
                    </div>
                  ) : (
                    <div className="birthday-cards-print-grid grid grid-cols-1 md:grid-cols-2 gap-8 justify-items-center">
                      {filteredPool.map((person) => (
                        <BirthdayCard
                          key={person.id}
                          person={person}
                          schoolProfile={schoolProfile}
                          type={birthdayTargetType}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {activeView === 'marksheet' && (
            <Marksheet
              students={students}
              exams={exams}
              marks={marks}
              attendanceList={attendanceList}
              printMode={printMode}
              onPrintModeChange={setPrintMode}
              selectedStudentId={selectedSingleStudentId}
              onSelectStudent={setSelectedSingleStudentId}
              selectedClass={selectedAcademicClass}
              onSelectClass={setSelectedAcademicClass}
              classLevels={CLASS_LEVELS}
              schoolLogo={schoolProfile.logo_url}
              signature={schoolProfile.principal_signature_url}
              onPrint={triggerPrint}
            />
          )}

          {activeView === 'expenses-notices' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass-panel p-5 space-y-3 text-white">
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <h3 className="font-extrabold text-white text-sm">School Expense Vouchers ({expenses.length})</h3>
                  <button
                    type="button"
                    onClick={() => setIsAddExpenseModalOpen(true)}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1 transition shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Expense
                  </button>
                </div>
                {expenses.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">No expense vouchers recorded yet.</p>
                ) : (
                  expenses.map(exp => (
                    <div key={exp.id} className="p-3 rounded-xl bg-white/5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-400/30">{exp.category}</span>
                        <div className="font-bold text-white text-sm mt-0.5">{exp.title}</div>
                        <div className="text-xs text-slate-400">{exp.description} • {exp.date}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-black text-rose-400 text-sm">{formatINR(exp.amount)}</span>
                        <button
                          type="button"
                          onClick={() => {
                            if (!window.confirm(`Delete expense "${exp.title}" (${formatINR(exp.amount)})?`)) return;
                            setExpenses((prev) => prev.filter((item) => item.id !== exp.id));
                            if (UUID_RE.test(String(exp.id))) {
                              queueOrSync({
                                type: 'supabase_delete',
                                table: 'expenses',
                                matchQuery: `id=eq.${encodeURIComponent(exp.id)}`
                              });
                            }
                            showToast(`Expense deleted: ${exp.title}`);
                          }}
                          className="p-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white transition"
                          title="Delete Expense"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="glass-panel p-5 space-y-3 text-white">
                <h3 className="font-extrabold text-white text-sm border-b border-white/10 pb-3">Active Circulars &amp; Notices</h3>
                {notices.map(not => (
                  <div key={not.id} className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-500/30 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-[10px] font-bold">
                        Target: {not.target_audience}
                      </span>
                      <span className="text-[11px] text-slate-400">{not.created_at}</span>
                    </div>
                    <h5 className="font-bold text-white text-sm">{not.title}</h5>
                    <p className="text-xs text-slate-300 leading-relaxed">{not.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeView === 'reports' && (
            <ReportsSection
              students={students}
              attendanceList={attendanceList}
              feeTransactions={feeTransactions}
              expenses={expenses}
              exams={exams}
              marks={marks}
              classLevels={CLASS_LEVELS}
              schoolProfile={schoolProfile}
              showToast={showToast}
            />
          )}

          {activeView === 'schema' && (
            <div className="bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="font-mono text-xs font-bold text-teal-400">supabase/migrations/001_school_erp_schema.sql</h3>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(SUPABASE_SQL_SCHEMA);
                    showToast('Copied SQL Schema to Clipboard!');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-teal-500 text-slate-950 font-black text-xs flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy SQL
                </button>
              </div>
              <pre className="text-xs font-mono text-slate-300 overflow-x-auto max-h-[500px] leading-relaxed">
                {SUPABASE_SQL_SCHEMA}
              </pre>
            </div>
          )}
          </Suspense>
        </main>
      </div>

      {/* New Admission Modal */}
      {isNewAdmissionModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel-elevated max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto text-white border border-white/20">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-extrabold text-white text-base">New Student Admission Form (Complete)</h3>
              <button onClick={() => setIsNewAdmissionModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.target);
                const targetClass = fd.get('class_id');
                const nextClassRoll = students
                  .filter(s => s.class_id === targetClass)
                  .reduce((max, s) => Math.max(max, Number(s.roll_no) || 0), 0) + 1;
                const newStu = {
                  id: `stu-${Date.now()}`,
                  registration_id: `2027${String(1001 + students.length).padStart(4, '0')}`,
                  roll_no: nextClassRoll,
                  full_name: fd.get('full_name'),
                  father_name: fd.get('father_name'),
                  mother_name: fd.get('mother_name'),
                  dob: fd.get('dob'),
                  gender: fd.get('gender'),
                  blood_group: fd.get('blood_group'),
                  aadhar_no: sanitizeText(fd.get('aadhar_no'), 30),
                  pen_number: sanitizeText(fd.get('pen_number'), 30),
                  apaar_id: sanitizeText(fd.get('apaar_id'), 30),
                  class_id: fd.get('class_id'),
                  section: fd.get('section'),
                  admission_date: fd.get('admission_date'),
                  category: fd.get('category'),
                  religion: fd.get('religion'),
                  mobile_no: fd.get('mobile_no'),
                  phone: fd.get('mobile_no'),
                  alternative_number: sanitizeText(fd.get('alternative_number'), 20),
                  car_needed: fd.get('car_needed'),
                  transport_place: sanitizeText(fd.get('transport_place'), 80),
                  distance_from_school: sanitizeText(fd.get('distance_from_school'), 40),
                  road_side_landmark: sanitizeText(fd.get('road_side_landmark'), 120),
                  parent_qualification: fd.get('parent_qualification'),
                  address: fd.get('address'),
                  photo: admissionPhoto,
                  status: 'Active',
                  balance: 5000
                };
                setStudents([newStu, ...students]);
                setIsNewAdmissionModalOpen(false);
                setAdmissionPhoto(null);
                queueOrSync({
                  type: 'supabase_insert',
                  table: 'students',
                  payload: {
                    registration_id: newStu.registration_id,
                    roll_no: newStu.roll_no,
                    full_name: newStu.full_name,
                    father_name: newStu.father_name,
                    mother_name: newStu.mother_name,
                    dob: newStu.dob || null,
                    gender: newStu.gender,
                    blood_group: newStu.blood_group,
                    aadhar_no: newStu.aadhar_no,
                    pen_number: newStu.pen_number,
                    apaar_id: newStu.apaar_id,
                    class_id: newStu.class_id,
                    section: newStu.section,
                    admission_date: newStu.admission_date || null,
                    category: newStu.category,
                    religion: newStu.religion,
                    address: newStu.address,
                    road_side_landmark: newStu.road_side_landmark,
                    distance_from_school: newStu.distance_from_school,
                    car_needed: newStu.car_needed || null,
                    transport_place: newStu.transport_place || null,
                    parent_qualification: newStu.parent_qualification,
                    mobile_no: newStu.mobile_no,
                    alternative_number: newStu.alternative_number,
                    photo_url: newStu.photo,
                    status: newStu.status
                  }
                });
                showToast(`Admission Successful! Registration ID: ${newStu.registration_id}`);
              }}
              className="space-y-4 text-xs"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-20 rounded-lg bg-white/5 border border-dashed border-white/20 flex items-center justify-center overflow-hidden shrink-0">
                  {admissionPhoto ? (
                    <img src={admissionPhoto} alt="Student" className="w-full h-full object-cover" />
                  ) : (
                    <ImagePlus className="w-6 h-6 text-slate-400" />
                  )}
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Student Photo</label>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="cursor-pointer px-3 py-2 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-xs font-bold hover:bg-indigo-500/30 transition flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" /> Upload Photo
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleStudentPhoto(e, setAdmissionPhoto)} />
                    </label>
                    {admissionPhoto && (
                      <>
                        <button
                          type="button"
                          disabled={isRemovingStudentBg}
                          onClick={() => handleStudentOffWhiteBg(admissionPhoto, setAdmissionPhoto)}
                          className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-60 text-white text-xs font-bold transition"
                        >
                          {isRemovingStudentBg ? 'Removing BG...' : 'Off-White BG'}
                        </button>
                        <button type="button" onClick={() => setAdmissionPhoto(null)} className="text-xs font-bold text-rose-400 hover:underline">
                          Remove
                        </button>
                      </>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">JPG or PNG, passport size preferred.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Student Full Name *</label>
                  <input name="full_name" required className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Class & Section *</label>
                  <div className="grid grid-cols-2 gap-2">
                    <select name="class_id" className="px-2 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white font-bold">
                      {CLASS_LEVELS.map((cls) => (
                        <option key={cls} value={cls}>{cls}</option>
                      ))}
                    </select>
                    <select name="section" className="px-2 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white font-bold">
                      <option value="A">Sec A</option>
                      <option value="B">Sec B</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Father's Name *</label>
                  <input name="father_name" required className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Mother's Name *</label>
                  <input name="mother_name" required className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Date of Birth</label>
                  <input type="date" name="dob" className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Gender</label>
                  <select name="gender" className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Blood Group</label>
                  <select name="blood_group" className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white">
                    <option value="B+">B+</option>
                    <option value="A+">A+</option>
                    <option value="O+">O+</option>
                    <option value="AB+">AB+</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Aadhar Number *</label>
                  <input name="aadhar_no" required className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs font-mono" />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">PEN Number (UDISE+)</label>
                  <input name="pen_number" className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs font-mono" />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">APAAR ID (ABC ID)</label>
                  <input name="apaar_id" className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs font-mono" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Category</label>
                  <select name="category" className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white">
                    <option value="General">General</option>
                    <option value="OBC">OBC</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Religion</label>
                  <select name="religion" defaultValue="" className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white">
                    <option value="">Select</option>
                    <option value="Hindu">Hindu</option>
                    <option value="Islam">Islam</option>
                    <option value="Christian">Christian</option>
                    <option value="Sikh">Sikh</option>
                    <option value="Jain">Jain</option>
                    <option value="Buddhist">Buddhist</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Mobile No (SMS/WhatsApp) *</label>
                  <input name="mobile_no" required className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs font-mono" />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Alternative Number</label>
                  <input name="alternative_number" className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs font-mono" />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Admission Date</label>
                  <input type="date" name="admission_date" className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Car Needed</label>
                  <select name="car_needed" defaultValue="" className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white">
                    <option value="">Select</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Place (Transport Stop)</label>
                  <select name="transport_place" defaultValue="" className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white">
                    <option value="">Select Place</option>
                    {(feeStructure.transportByPlace || []).map((item) => (
                      <option key={item.place} value={item.place}>
                        {item.place} (₹{item.amount})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Distance from School</label>
                  <input name="distance_from_school" className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Road Side Landmark</label>
                  <input name="road_side_landmark" className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Parent Qualification</label>
                  <select name="parent_qualification" defaultValue="" className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white">
                    <option value="">Select</option>
                    <option value="Illiterate">Illiterate</option>
                    <option value="Below 10th">Below 10th</option>
                    <option value="10th Pass">10th Pass</option>
                    <option value="12th Pass">12th Pass</option>
                    <option value="Graduate">Graduate</option>
                    <option value="Post Graduate">Post Graduate</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Residential Address</label>
                  <input name="address" className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
                </div>
                
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsNewAdmissionModalOpen(false)} className="px-4 py-2 rounded-xl bg-white/10 text-slate-300 text-xs font-bold hover:bg-white/20">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white text-xs font-bold shadow">
                  Submit & Generate Registration ID
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      {isAddExpenseModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel-elevated max-w-md w-full p-6 space-y-4 text-white border border-white/20">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-extrabold text-white text-base">Record New Expense Voucher</h3>
              <button onClick={() => setIsAddExpenseModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.target);
                const newExp = {
                  id: `exp-${Date.now()}`,
                  title: fd.get('title'),
                  category: fd.get('category'),
                  amount: Number(fd.get('amount')),
                  date: new Date().toISOString().split('T')[0],
                  description: fd.get('description')
                };
                setExpenses([newExp, ...expenses]);
                setIsAddExpenseModalOpen(false);
                queueOrSync({
                  type: 'supabase_insert',
                  table: 'expenses',
                  payload: {
                    title: newExp.title,
                    category: newExp.category,
                    amount: newExp.amount,
                    date: newExp.date,
                    description: newExp.description || ''
                  }
                });
                showToast(`Expense Logged: ${newExp.title} (${formatINR(newExp.amount)})`);
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="font-bold text-slate-300 block mb-1">Expense Title *</label>
                <input name="title" required placeholder="e.g. Science Lab Equipment" className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Category</label>
                  <select name="category" className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white">
                    <option value="Academics">Academics</option>
                    <option value="Transport">Transport</option>
                    <option value="IT & Infrastructure">IT & Infrastructure</option>
                    <option value="Utilities">Utilities</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Amount (₹) *</label>
                  <input type="number" name="amount" required defaultValue={5000} className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-300 block mb-1">Description / Vendor</label>
                <input name="description" placeholder="Vendor bill number or notes" className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsAddExpenseModalOpen(false)} className="px-4 py-2 rounded-xl bg-white/10 text-slate-300 text-xs font-bold hover:bg-white/20">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-500 hover:from-rose-500 hover:to-pink-400 text-white text-xs font-bold shadow">
                  Save Expense Voucher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WhatsApp Modal */}
      {whatsAppModalStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 no-print">
          <div className="glass-panel-elevated max-w-md w-full p-6 space-y-4 text-white border border-white/20">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                  WA
                </div>
                <div>
                  <h4 className="font-extrabold text-white text-sm">WhatsApp Cloud API Gateway</h4>
                  <p className="text-xs text-slate-400">To: +91 {whatsAppModalStudent.mobile_no}</p>
                </div>
              </div>
              <button onClick={() => setWhatsAppModalStudent(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs text-slate-200 space-y-2">
              <p className="font-bold text-emerald-300">नमस्ते / Dear Parent ({whatsAppModalStudent.father_name}),</p>
              <p>
                This is a gentle reminder from <strong>Karchadanga Kalachand Academy</strong> regarding your ward <strong>{whatsAppModalStudent.full_name}</strong> ({whatsAppModalStudent.registration_id}). An installment balance of <strong>{formatINR(whatsAppModalStudent.balance)}</strong> is currently due.
              </p>
              <p className="text-[11px] text-emerald-400 font-semibold">— Principal, Karchadanga Kalachand Academy ERP</p>
            </div>

            <div className="flex justify-end gap-2">
              <button onClick={() => setWhatsAppModalStudent(null)} className="px-4 py-2 rounded-xl bg-white/10 text-slate-300 text-xs font-bold hover:bg-white/20">
                Close
              </button>
              <button
                onClick={() => {
                  showToast(`WhatsApp Alert Dispatched to +91 ${whatsAppModalStudent.mobile_no}!`);
                  setWhatsAppModalStudent(null);
                }}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-bold flex items-center gap-1.5 shadow"
              >
                <Send className="w-3.5 h-3.5" /> Send Instant WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student Profile Modal */}
      {profileStudent && (() => {
        const studentTxs = feeTransactions.filter(t => t.student_id === profileStudent.id);
        const totalPaid = studentTxs.reduce((acc, t) => acc + Number(t.amount_paid), 0);
        const balanceDue = Number(profileStudent.balance) || 0;
        const infoRows = [
          ['Registration ID', profileStudent.registration_id || '—'],
          ['Roll No', `#${profileStudent.roll_no}`],
          ['Class & Section', `${profileStudent.class_id} - '${profileStudent.section}'`],
          ['Admission Date', profileStudent.admission_date || '—'],
          ['Status', profileStudent.status || 'Active'],
          ["Father's Name", profileStudent.father_name || '—'],
          ["Mother's Name", profileStudent.mother_name || '—'],
          ['Parent Qualification', profileStudent.parent_qualification || '—'],
          ['Date of Birth', profileStudent.dob || '—'],
          ['Gender', profileStudent.gender || '—'],
          ['Blood Group', profileStudent.blood_group || '—'],
          ['Aadhar No', profileStudent.aadhar_no || '—'],
          ['Category', profileStudent.category || '—'],
          ['Religion', profileStudent.religion || '—'],
          ['Mobile No', profileStudent.mobile_no ? `+91 ${profileStudent.mobile_no}` : '—'],
          ['Alternative Number', profileStudent.alternative_number ? `+91 ${profileStudent.alternative_number}` : '—'],
          ['Car Needed', profileStudent.car_needed || '—'],
          ['Distance from School', profileStudent.distance_from_school || '—'],
          ['Road Side Landmark', profileStudent.road_side_landmark || '—'],
          ['Address', profileStudent.address || '—'],
        ];

        return (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="glass-panel-elevated max-w-5xl w-full text-white border border-white/20 max-h-[92vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-4 border-b border-white/10 p-5">
                <div className="flex items-center gap-4">
                  {profileStudent.photo ? (
                    <img src={profileStudent.photo} alt={profileStudent.full_name} className="w-16 h-20 rounded-xl object-cover border border-white/20 shrink-0" />
                  ) : (
                    <div className="w-16 h-20 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-xl font-black text-slate-300 shrink-0">
                      {profileStudent.full_name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h3 className="font-extrabold text-white text-lg">{profileStudent.full_name}</h3>
                    <span className="text-xs text-cyan-400 font-mono font-bold">{profileStudent.registration_id}</span>
                    <p className="text-xs text-slate-400 mt-0.5">{profileStudent.class_id} - Section '{profileStudent.section}'</p>
                  </div>
                </div>
                <button onClick={() => setProfileStudent(null)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 p-5">
                <div className="lg:col-span-2 space-y-4">
                  <div className="rounded-2xl border border-white/10 overflow-hidden bg-white/5">
                    <div className="bg-white/10 px-4 py-2 text-[11px] font-bold uppercase text-slate-300 border-b border-white/10">Student Information</div>
                    <div className="divide-y divide-white/10">
                      {infoRows.map(([label, value]) => (
                        <div key={label} className="flex items-start justify-between gap-3 px-4 py-2 text-xs">
                          <span className="text-slate-400 shrink-0">{label}</span>
                          <span className="font-bold text-white text-right">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-3 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/40 p-3">
                      <span className="text-[10px] font-bold uppercase text-emerald-300 block">Total Fee Paid</span>
                      <span className="text-lg font-black text-emerald-300">{formatINR(totalPaid)}</span>
                    </div>
                    <div className="rounded-2xl border border-rose-500/30 bg-rose-950/40 p-3">
                      <span className="text-[10px] font-bold uppercase text-rose-300 block">Balance Due</span>
                      <span className="text-lg font-black text-rose-300">{formatINR(balanceDue)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-white text-sm flex items-center gap-2">
                      <Receipt className="w-4 h-4 text-cyan-400" /> Consolidated Fee Log
                    </h4>
                    <span className="text-xs font-bold text-slate-400">{studentTxs.length} record(s)</span>
                  </div>

                  {studentTxs.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/20 p-8 text-center text-xs text-slate-400">
                      No fee transactions recorded for this student yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-2xl border border-white/10">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-white/10 text-slate-300 uppercase text-[10px]">
                            <th className="py-2.5 px-3">Date</th>
                            <th className="py-2.5 px-3">Receipt No</th>
                            <th className="py-2.5 px-3">Fee Heads</th>
                            <th className="py-2.5 px-3">Months</th>
                            <th className="py-2.5 px-3">Mode</th>
                            <th className="py-2.5 px-3 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                          {studentTxs.map(tx => (
                            <tr key={tx.id} className="hover:bg-white/5">
                              <td className="py-2.5 px-3 font-mono text-slate-300">{tx.date}</td>
                              <td className="py-2.5 px-3 font-mono font-bold text-cyan-400">{tx.receipt_no}</td>
                              <td className="py-2.5 px-3">
                                <div className="flex flex-wrap gap-1">
                                  {tx.fee_heads.map(fh => (
                                    <span key={fh.fee_type} className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-semibold text-slate-200">
                                      {fh.fee_type}: {formatINR(fh.amount)}
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 text-slate-400">{tx.month}</td>
                              <td className="py-2.5 px-3">
                                <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold">{tx.payment_mode}</span>
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono font-black text-white">{formatINR(tx.amount_paid)}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="bg-white/10 font-bold">
                            <td className="py-2.5 px-3 text-slate-300" colSpan={5}>Total Collected</td>
                            <td className="py-2.5 px-3 text-right font-mono font-black text-cyan-400">{formatINR(totalPaid)}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Edit Student Modal */}
      {editingStudent && (
        <div key={editingStudent.id} className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel-elevated max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto text-white border border-white/20">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="font-extrabold text-white text-base">Edit Student Details</h3>
                <span className="text-xs text-cyan-400 font-mono font-bold">{editingStudent.registration_id}</span>
              </div>
              <button onClick={() => setEditingStudent(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.target);
                const updated = {
                  ...editingStudent,
                  full_name: fd.get('full_name'),
                  roll_no: Number(fd.get('roll_no')),
                  class_id: fd.get('class_id'),
                  section: fd.get('section'),
                  father_name: fd.get('father_name'),
                  mother_name: fd.get('mother_name'),
                  dob: fd.get('dob'),
                  gender: fd.get('gender'),
                  blood_group: fd.get('blood_group'),
                  aadhar_no: sanitizeText(fd.get('aadhar_no'), 30),
                  pen_number: sanitizeText(fd.get('pen_number'), 30),
                  apaar_id: sanitizeText(fd.get('apaar_id'), 30),
                  category: fd.get('category'),
                  religion: fd.get('religion'),
                  mobile_no: fd.get('mobile_no'),
                  phone: fd.get('mobile_no'),
                  alternative_number: sanitizeText(fd.get('alternative_number'), 20),
                  car_needed: fd.get('car_needed'),
                  transport_place: sanitizeText(fd.get('transport_place'), 80),
                  distance_from_school: sanitizeText(fd.get('distance_from_school'), 40),
                  road_side_landmark: sanitizeText(fd.get('road_side_landmark'), 120),
                  parent_qualification: fd.get('parent_qualification'),
                  address: fd.get('address'),
                  photo: editPhoto
                };
                setStudents(students.map(s => (s.id === updated.id ? updated : s)));
                setEditingStudent(null);
                showToast(`Student updated: ${updated.full_name} (${updated.registration_id})`);
              }}
              className="space-y-4 text-xs"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-20 rounded-lg bg-white/5 border border-dashed border-white/20 flex items-center justify-center overflow-hidden shrink-0">
                  {editPhoto ? (
                    <img src={editPhoto} alt="Student" className="w-full h-full object-cover" />
                  ) : (
                    <ImagePlus className="w-6 h-6 text-slate-400" />
                  )}
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Student Photo</label>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="cursor-pointer px-3 py-2 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-xs font-bold hover:bg-indigo-500/30 transition flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" /> Upload Photo
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleStudentPhoto(e, setEditPhoto, editingStudent.id)} />
                    </label>
                    {editPhoto && (
                      <>
                        <button
                          type="button"
                          disabled={isRemovingStudentBg}
                          onClick={() => handleStudentOffWhiteBg(editPhoto, setEditPhoto, editingStudent.id)}
                          className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-60 text-white text-xs font-bold transition"
                        >
                          {isRemovingStudentBg ? 'Removing BG...' : 'Off-White BG'}
                        </button>
                        <button type="button" onClick={() => setEditPhoto(null)} className="text-xs font-bold text-rose-400 hover:underline">
                          Remove
                        </button>
                      </>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">JPG or PNG, passport size preferred.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Student Full Name *</label>
                  <input name="full_name" required defaultValue={editingStudent.full_name} className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Roll No</label>
                  <input type="number" name="roll_no" defaultValue={editingStudent.roll_no} className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs font-mono" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Class & Section *</label>
                  <div className="grid grid-cols-2 gap-2">
                    <select name="class_id" defaultValue={editingStudent.class_id} className="px-2 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white font-bold">
                      {CLASS_LEVELS.map((cls) => (
                        <option key={cls} value={cls}>{cls}</option>
                      ))}
                    </select>
                    <select name="section" defaultValue={editingStudent.section} className="px-2 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white font-bold">
                      <option value="A">Sec A</option>
                      <option value="B">Sec B</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Mobile No (SMS/WhatsApp) *</label>
                  <input name="mobile_no" required defaultValue={editingStudent.mobile_no} className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs font-mono" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Father's Name *</label>
                  <input name="father_name" required defaultValue={editingStudent.father_name} className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Mother's Name *</label>
                  <input name="mother_name" required defaultValue={editingStudent.mother_name} className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Date of Birth</label>
                  <input type="date" name="dob" defaultValue={editingStudent.dob} className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Gender</label>
                  <select name="gender" defaultValue={editingStudent.gender} className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Blood Group</label>
                  <select name="blood_group" defaultValue={editingStudent.blood_group} className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white">
                    <option value="B+">B+</option>
                    <option value="A+">A+</option>
                    <option value="O+">O+</option>
                    <option value="AB+">AB+</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Aadhar Number *</label>
                  <input name="aadhar_no" required defaultValue={editingStudent.aadhar_no} className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs font-mono" />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">PEN Number (UDISE+)</label>
                  <input name="pen_number" defaultValue={editingStudent.pen_number || ''} placeholder="21048592011" className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs font-mono" />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">APAAR ID (ABC ID)</label>
                  <input name="apaar_id" defaultValue={editingStudent.apaar_id || ''} placeholder="4829 1029 3841" className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs font-mono" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Category</label>
                  <select name="category" defaultValue={editingStudent.category} className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white">
                    <option value="General">General</option>
                    <option value="OBC">OBC</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Religion</label>
                  <select name="religion" defaultValue={editingStudent.religion || ''} className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white">
                    <option value="">Select</option>
                    <option value="Hindu">Hindu</option>
                    <option value="Islam">Islam</option>
                    <option value="Christian">Christian</option>
                    <option value="Sikh">Sikh</option>
                    <option value="Jain">Jain</option>
                    <option value="Buddhist">Buddhist</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Alternative Number</label>
                  <input name="alternative_number" defaultValue={editingStudent.alternative_number || ''} className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs font-mono" />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Car Needed</label>
                  <select name="car_needed" defaultValue={editingStudent.car_needed || ''} className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white">
                    <option value="">Select</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Place (Transport Stop)</label>
                  <select name="transport_place" defaultValue={editingStudent.transport_place || ''} className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white">
                    <option value="">Select Place</option>
                    {(feeStructure.transportByPlace || []).map((item) => (
                      <option key={item.place} value={item.place}>
                        {item.place} (₹{item.amount})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Distance from School</label>
                  <input name="distance_from_school" defaultValue={editingStudent.distance_from_school || ''} className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Parent Qualification</label>
                  <select name="parent_qualification" defaultValue={editingStudent.parent_qualification || ''} className="w-full px-3 py-2 rounded-xl border border-white/20 text-xs bg-[rgba(0,240,255,0.3)] text-white">
                    <option value="">Select</option>
                    <option value="Below 10th">Below 10th</option>
                    <option value="10th Pass">10th Pass</option>
                    <option value="12th Pass">12th Pass</option>
                    <option value="Graduate">Graduate</option>
                    <option value="Post Graduate">Post Graduate</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Road Side Landmark</label>
                  <input name="road_side_landmark" defaultValue={editingStudent.road_side_landmark || ''} className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
                </div>
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Residential Address</label>
                  <input name="address" defaultValue={editingStudent.address} className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[rgba(0,240,255,0.3)] text-white text-xs" />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    if (!window.confirm(`Are you sure you want to delete student "${editingStudent.full_name}" (${editingStudent.registration_id})?`)) return;
                    const deletedName = editingStudent.full_name;
                    const deletedId = editingStudent.id;
                    const remaining = students.filter((s) => s.id !== deletedId);
                    setStudents(remaining);
                    if (selectedSingleStudentId === deletedId) {
                      setSelectedSingleStudentId(remaining[0]?.id || '');
                    }
                    if (marksEntryStudentId === deletedId) {
                      setMarksEntryStudentId(remaining[0]?.id || '');
                    }
                    if (profileStudent?.id === deletedId) {
                      setProfileStudent(null);
                    }
                    setEditingStudent(null);
                    queueOrSync({
                      type: 'supabase_delete',
                      table: 'students',
                      matchQuery: `registration_id=eq.${encodeURIComponent(editingStudent.registration_id)}`
                    });
                    showToast(`Student deleted: ${deletedName}`);
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow transition"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Student
                </button>
                <div className="flex items-center gap-2 ml-auto">
                  <button type="button" onClick={() => setEditingStudent(null)} className="px-4 py-2 rounded-xl bg-white/10 text-slate-300 text-xs font-bold hover:bg-white/20">
                    Cancel
                  </button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white text-xs font-bold shadow">
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fee Collection Confirmation Modal */}
      {pendingFeeTx && (
        <div className="no-print fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel-elevated max-w-md w-full p-6 space-y-4 text-white border border-white/20 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-sm">Confirm Fee Collection</h3>
                  <p className="text-[10px] text-slate-400">Please verify details before generating receipt</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingFeeTx(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Student:</span>
                  <span className="font-bold text-white">{pendingFeeTx.student?.full_name || '—'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Class &amp; Reg ID:</span>
                  <span className="font-mono text-cyan-300 font-semibold">
                    {pendingFeeTx.student?.class_id} ({pendingFeeTx.student?.section}) • {pendingFeeTx.student?.registration_id}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Payment Mode:</span>
                  <span className="font-bold text-emerald-300">{pendingFeeTx.payment_mode}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                <div className="text-[10px] uppercase font-bold text-slate-400">Fee Breakdown</div>
                {pendingFeeTx.fee_heads.map((fh, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-slate-200">{fh.fee_type} Fee</span>
                    <span className="font-mono font-bold text-white">{formatINR(fh.amount)}</span>
                  </div>
                ))}
                <div className="pt-1.5 border-t border-white/10 flex items-start justify-between gap-2">
                  <span className="text-slate-400 shrink-0">Months:</span>
                  <span className="font-semibold text-cyan-300 text-right">{pendingFeeTx.month}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-between">
                <span className="font-bold text-emerald-200 text-sm">Total Payable</span>
                <span className="text-lg font-black font-mono text-emerald-300">{formatINR(pendingFeeTx.amount_paid)}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setPendingFeeTx(null)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-bold transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const newTx = {
                    id: `tx-${Date.now()}`,
                    student_id: pendingFeeTx.student_id,
                    receipt_no: `RCP-2026-${Math.floor(900 + Math.random() * 99)}`,
                    fee_heads: pendingFeeTx.fee_heads,
                    month: pendingFeeTx.month,
                    amount_paid: pendingFeeTx.amount_paid,
                    payment_mode: pendingFeeTx.payment_mode,
                    date: pendingFeeTx.date
                  };
                  setFeeTransactions([newTx, ...feeTransactions]);
                  setSelectedReceipt(newTx);
                  setPendingFeeTx(null);
                  queueOrSync({
                    type: 'supabase_insert',
                    table: 'fee_transactions',
                    payload: {
                      student_id: newTx.student_id,
                      receipt_no: newTx.receipt_no,
                      fee_heads: newTx.fee_heads,
                      month: newTx.month,
                      amount_paid: newTx.amount_paid,
                      payment_mode: newTx.payment_mode,
                      date: newTx.date
                    },
                    _studentSnapshot: pendingFeeTx.student
                  });
                  showToast(`Consolidated Fee Collected! Receipt No: ${newTx.receipt_no}`);
                }}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-bold shadow-md flex items-center gap-1.5 transition"
              >
                <CheckCircle2 className="w-4 h-4" /> Confirm &amp; Collect
              </button>
            </div>
          </div>
        </div>
      )}
      <LegalPolicyModal mode={legalModal} onClose={() => setLegalModal(null)} schoolProfile={schoolProfile} />
    </div>
  );
}
