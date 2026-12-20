import React, { useState, useMemo } from 'react';
import {
  Users,
  GraduationCap,
  Briefcase,
  Plus,
  Search,
  Filter,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Award,
  Trash2,
  Edit3,
  Check,
  X,
  Printer,
  IdCard as IdCardIcon,
  Cake,
  Eye,
  Grid,
  List,
  ShieldCheck,
  Building2,
  Sparkles,
  Heart,
  Upload
} from 'lucide-react';
import BarcodeGraphic from './BarcodeGraphic.jsx';
import { formatBirthdayDate } from './BirthdayCard.jsx';
import { isSupabaseConfigured, getSupabaseSession, createTeacherSupabaseAccount } from '../lib/supabase.js';
import { uploadTeacherPhoto, applyOffWhiteBackgroundAndUpload } from '../utils/storageService.js';

const DEFAULT_AVATARS = [
  'https://images.unsplash.com/photo-1544717305-2782549b5136?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop'
];

export default function TeachersStaffSection({
  teachers,
  setTeachers,
  schoolProfile,
  setActiveView,
  setSelectedSingleTeacherId,
  setBirthdayTargetType,
  setBirthdayMonth,
  showToast,
  isTeacherRole = false,
  classLevels = [],
  queueOrSync = null
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All'); // 'All' | 'Teaching' | 'Non-Teaching'
  const [deptFilter, setDeptFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [profileTeacher, setProfileTeacher] = useState(null);
  const [modalPhoto, setModalPhoto] = useState(null);
  const [assignedClasses, setAssignedClasses] = useState([]);
  const [assignClassPick, setAssignClassPick] = useState('Class 1');
  const [assignSectionPick, setAssignSectionPick] = useState('All');
  const [isSavingAuth, setIsSavingAuth] = useState(false);
  const [isRemovingTeacherBg, setIsRemovingTeacherBg] = useState(false);

  const normalizeAssignments = (list) => {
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

  // Departments list extracted dynamically from teachers
  const departments = useMemo(() => {
    const set = new Set();
    teachers.forEach((t) => {
      if (t.subject) set.add(t.subject);
    });
    return Array.from(set).sort();
  }, [teachers]);

  // Filtered teachers list
  const filteredTeachers = useMemo(() => {
    return teachers.filter((t) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (t.full_name && t.full_name.toLowerCase().includes(q)) ||
        (t.employee_id && t.employee_id.toLowerCase().includes(q)) ||
        (t.designation && t.designation.toLowerCase().includes(q)) ||
        (t.subject && t.subject.toLowerCase().includes(q)) ||
        (t.mobile_no && t.mobile_no.includes(q)) ||
        (t.qualification && t.qualification.toLowerCase().includes(q));

      const isNonTeaching = t.staff_type === 'Non-Teaching';
      const matchesType =
        typeFilter === 'All' ||
        (typeFilter === 'Teaching' && !isNonTeaching) ||
        (typeFilter === 'Non-Teaching' && isNonTeaching);

      const matchesDept = deptFilter === 'All' || t.subject === deptFilter;

      return matchesSearch && matchesType && matchesDept;
    });
  }, [teachers, searchQuery, typeFilter, deptFilter]);

  // Statistics
  const totalCount = teachers.length;
  const teachingCount = teachers.filter((t) => t.staff_type !== 'Non-Teaching').length;
  const nonTeachingCount = teachers.filter((t) => t.staff_type === 'Non-Teaching').length;
  const deptCount = departments.length;

  // Handle Quick Jump to ID Card
  const handleJumpToIdCard = (teacher) => {
    if (setSelectedSingleTeacherId) {
      setSelectedSingleTeacherId(teacher.id);
    }
    setActiveView('id-cards');
    showToast(`Opening ID Card for ${teacher.full_name}`);
  };

  // Handle Quick Jump to Birthday Card
  const handleJumpToBirthdayCard = (teacher) => {
    if (setBirthdayTargetType) {
      setBirthdayTargetType('teacher');
    }
    if (setBirthdayMonth && teacher.dob) {
      const monthNum = teacher.dob.split('-')[1];
      if (monthNum) setBirthdayMonth(monthNum);
    }
    setActiveView('birthday-card');
    showToast(`Opening Birthday Card for ${teacher.full_name}`);
  };

  // Handle Delete Teacher
  const handleDelete = (teacher) => {
    if (isTeacherRole) {
      showToast('⚠️ Only school administrators can remove staff members.');
      return;
    }
    if (window.confirm(`Are you sure you want to remove ${teacher.full_name} (${teacher.employee_id}) from the directory?`)) {
      setTeachers((prev) => prev.filter((t) => t.id !== teacher.id));
      if (queueOrSync && teacher.employee_id) {
        queueOrSync({
          type: 'supabase_delete',
          table: 'teachers',
          matchQuery: `employee_id=eq.${encodeURIComponent(teacher.employee_id)}`
        });
      }
      showToast(`Removed ${teacher.full_name} from staff directory.`);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (teacher) => {
    setEditingTeacher(teacher);
    setModalPhoto(teacher.photo || null);
    setAssignedClasses(normalizeAssignments(teacher.assigned_classes));
    setAssignClassPick(classLevels[0] || 'Class 1');
    setAssignSectionPick('All');
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingTeacher(null);
    setModalPhoto(null);
    setAssignedClasses([]);
    setAssignClassPick(classLevels[0] || 'Class 1');
    setAssignSectionPick('All');
    setIsAddModalOpen(true);
  };

  const handleAddAssignment = () => {
    const cls = String(assignClassPick || '').trim();
    const sec = String(assignSectionPick || 'All').trim() || 'All';
    if (!cls) return;
    setAssignedClasses((prev) => {
      const normalized = normalizeAssignments(prev);
      const exists = normalized.some((a) => a.class_id === cls && a.section === sec);
      if (exists) return normalized;
      return [...normalized, { class_id: cls, section: sec }];
    });
  };

  const handleRemoveAssignment = (cls, sec) => {
    setAssignedClasses((prev) =>
      normalizeAssignments(prev).filter((a) => !(a.class_id === cls && a.section === sec))
    );
  };

  const handleTeacherPhotoUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file.');
      return;
    }
    try {
      const { url, sizeBytes, storage } = await uploadTeacherPhoto(file);
      setModalPhoto(url);
      const kb = Math.round((sizeBytes || 0) / 1024);
      showToast(
        storage === 'cloudinary'
          ? `Passport photo uploaded to Cloudinary (${kb} KB).`
          : storage === 'r2'
            ? `Photo uploaded to R2 (${kb} KB).`
            : `Passport photo ready (${kb} KB).`
      );
    } catch {
      const reader = new FileReader();
      reader.onload = () => setModalPhoto(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleTeacherOffWhiteBg = async () => {
    if (!modalPhoto || isRemovingTeacherBg) return;
    setIsRemovingTeacherBg(true);
    try {
      const { url, sizeBytes } = await applyOffWhiteBackgroundAndUpload(modalPhoto, 'edusphere/teachers');
      setModalPhoto(url);
      showToast(`Off-white background applied (${Math.round((sizeBytes || 0) / 1024)} KB).`);
    } catch (err) {
      showToast(err?.message || 'Could not remove background.');
    } finally {
      setIsRemovingTeacherBg(false);
    }
  };

  // Handle Save (Add / Update)
  const handleSaveTeacher = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const fullName = fd.get('full_name')?.trim();
    if (!fullName) {
      showToast('Please enter the full name.');
      return;
    }

    const staffType = fd.get('staff_type') || 'Teaching';
    const autoEmpId =
      staffType === 'Non-Teaching'
        ? `STF-2027${String(teachers.length + 1).padStart(2, '0')}`
        : `TCH-2027${String(teachers.length + 1).padStart(2, '0')}`;
    const email = fd.get('email')?.trim() || '';
    const loginPassword = fd.get('login_password')?.trim() || '';

    const teacherData = {
      id: editingTeacher ? editingTeacher.id : `tch-${Date.now()}`,
      employee_id: (fd.get('employee_id')?.trim() || (editingTeacher ? editingTeacher.employee_id : autoEmpId)).toUpperCase(),
      full_name: fullName,
      designation: fd.get('designation')?.trim() || (staffType === 'Non-Teaching' ? 'Administrative Staff' : 'Assistant Teacher'),
      subject: fd.get('subject')?.trim() || 'General',
      staff_type: staffType,
      qualification: fd.get('qualification')?.trim() || '',
      dob: fd.get('dob') || '1990-01-01',
      gender: fd.get('gender') || 'Male',
      blood_group: fd.get('blood_group') || 'B+',
      mobile_no: fd.get('mobile_no')?.trim() || '9830000000',
      email,
      assigned_classes: assignedClasses,
      guardian_name: fd.get('guardian_name')?.trim() || '',
      father_name: fd.get('guardian_name')?.trim() || '',
      address: fd.get('address')?.trim() || schoolProfile?.address || '',
      joining_date: fd.get('joining_date') || new Date().toISOString().split('T')[0],
      photo: modalPhoto
    };

    if (editingTeacher) {
      setTeachers((prev) => prev.map((t) => (t.id === editingTeacher.id ? teacherData : t)));
      setEditingTeacher(null);
    } else {
      setTeachers((prev) => [teacherData, ...prev]);
      setIsAddModalOpen(false);
    }

    if (queueOrSync) {
      queueOrSync({
        type: 'supabase_upsert',
        table: 'teachers',
        onConflict: 'employee_id',
        payload: {
          employee_id: teacherData.employee_id,
          full_name: teacherData.full_name,
          designation: teacherData.designation,
          subject: teacherData.subject,
          staff_type: teacherData.staff_type,
          qualification: teacherData.qualification,
          dob: teacherData.dob || null,
          gender: teacherData.gender,
          blood_group: teacherData.blood_group,
          mobile_no: teacherData.mobile_no,
          email: teacherData.email || null,
          assigned_classes: teacherData.assigned_classes || [],
          guardian_name: teacherData.guardian_name || null,
          address: teacherData.address || null,
          joining_date: teacherData.joining_date || null,
          photo_url: teacherData.photo || null
        }
      });
    }

    if (!isTeacherRole && email && isSupabaseConfigured()) {
      if (!getSupabaseSession()?.access_token) {
        showToast(`Saved ${teacherData.full_name} locally. Sign in as Supabase Admin to create their email login.`);
        return;
      }
      if (!editingTeacher && loginPassword.length < 6) {
        showToast(`Saved ${teacherData.full_name} locally. Enter a 6+ char password to also create Supabase login.`);
        return;
      }
      setIsSavingAuth(true);
      try {
        await createTeacherSupabaseAccount({
          email,
          password: loginPassword,
          full_name: fullName,
          assigned_classes: assignedClasses
        });
        showToast(`Saved ${teacherData.full_name} & created Supabase login (${email}).`);
      } catch (err) {
        const msg = err?.message || 'Check create-teacher Edge Function';
        showToast(`Teacher saved, but login account failed: ${msg}`);
        window.alert(`Teacher profile saved, but Supabase login account was NOT created:\n\n${msg}\n\nPlease make sure the "create-teacher" Edge Function is deployed in Supabase Dashboard.`);
      } finally {
        setIsSavingAuth(false);
      }
    } else {
      showToast(
        editingTeacher
          ? `Updated profile: ${teacherData.full_name}`
          : `Added new staff member: ${teacherData.full_name} (${teacherData.employee_id})`
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 no-print">
        <div className="glass-panel p-4 flex items-center justify-between text-white">
          <div>
            <div className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Staff
            </div>
            <div className="text-xl sm:text-2xl font-black text-white mt-0.5">
              {totalCount}
            </div>
            <div className="text-[10px] text-slate-400 font-medium">Faculty &amp; Employees</div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shrink-0">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-4 flex items-center justify-between text-white">
          <div>
            <div className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
              Teaching Faculty
            </div>
            <div className="text-xl sm:text-2xl font-black text-emerald-400 mt-0.5">
              {teachingCount}
            </div>
            <div className="text-[10px] text-slate-400 font-medium">Teachers &amp; HODs</div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-4 flex items-center justify-between text-white">
          <div>
            <div className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
              Non-Teaching Staff
            </div>
            <div className="text-xl sm:text-2xl font-black text-amber-400 mt-0.5">
              {nonTeachingCount}
            </div>
            <div className="text-[10px] text-slate-400 font-medium">Office, Labs &amp; Admin</div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-4 flex items-center justify-between text-white">
          <div>
            <div className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
              Departments
            </div>
            <div className="text-xl sm:text-2xl font-black text-cyan-400 mt-0.5">
              {deptCount}
            </div>
            <div className="text-[10px] text-slate-400 font-medium">Subjects &amp; Branches</div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center text-cyan-300 shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Control Panel: Search, Type filter, Dept filter, View switcher, Add button */}
      <div className="glass-panel p-4 sm:p-5 space-y-4 no-print text-white">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          
          {/* Search Bar */}
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by teacher name, employee ID, designation, subject, phone..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-white text-xs placeholder:text-slate-500 font-medium transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Action Buttons: Add Teacher & Print */}
          <div className="flex items-center gap-2 self-end lg:self-auto">
            <div className="flex items-center bg-black/40 rounded-xl p-1 border border-white/10">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  viewMode === 'grid'
                    ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Grid Card View"
              >
                <Grid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  viewMode === 'table'
                    ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Table View"
              >
                <List className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Table</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-2 rounded-xl border border-white/20 text-xs font-bold text-slate-200 hover:bg-white/10 transition flex items-center gap-1.5"
              title="Print Staff Directory"
            >
              <Printer className="w-4 h-4 text-slate-300" />
              <span className="hidden sm:inline">Print Directory</span>
            </button>

            {!isTeacherRole && (
              <button
                type="button"
                onClick={handleOpenAdd}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white text-xs font-black shadow-md transition flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add Teacher / Staff</span>
              </button>
            )}
          </div>
        </div>

        {/* Filters Row: Category Pills & Department Selector */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10 text-xs">
          {/* Category Toggle Pills */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Category:
            </span>
            {[
              { id: 'All', label: 'All Staff', count: totalCount },
              { id: 'Teaching', label: 'Teaching Faculty', count: teachingCount },
              { id: 'Non-Teaching', label: 'Non-Teaching', count: nonTeachingCount }
            ].map((cat) => {
              const active = typeFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setTypeFilter(cat.id)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    active
                      ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-sm'
                      : 'bg-white/10 text-slate-300 hover:bg-white/20'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      active ? 'bg-black/30 text-white' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Department Dropdown */}
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Department:
            </span>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-white/20 text-xs font-bold bg-[rgba(0,240,255,0.3)] text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="All">All Departments ({teachers.length})</option>
              {departments.map((dept) => {
                const count = teachers.filter((t) => t.subject === dept).length;
                return (
                  <option key={dept} value={dept}>
                    {dept} ({count})
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </div>

      {/* Directory Count Header */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1 font-semibold">
        <span>
          Showing <strong className="text-slate-900">{filteredTeachers.length}</strong> of{' '}
          {teachers.length} total staff members
        </span>
        {searchQuery && (
          <span className="text-indigo-600 font-bold">
            Search: &quot;{searchQuery}&quot;
          </span>
        )}
      </div>

      {/* Empty State */}
      {filteredTeachers.length === 0 && (
        <div className="glass-panel p-12 text-center text-white">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 flex items-center justify-center mx-auto mb-3">
            <GraduationCap className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-white">No staff members match the filters</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            Try adjusting your search query, selecting &apos;All Staff&apos;, or choosing a different department.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setTypeFilter('All');
              setDeptFilter('All');
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-white/10 text-slate-200 border border-white/20 text-xs font-bold hover:bg-white/20 transition"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {/* 1. GRID VIEW */}
      {viewMode === 'grid' && filteredTeachers.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTeachers.map((teacher) => {
            const isNonTeaching = teacher.staff_type === 'Non-Teaching';
            const birthInfo = formatBirthdayDate(teacher.dob);
            const initial = (teacher.full_name || '?').charAt(0);

            return (
              <div
                key={teacher.id}
                className="glass-panel hover:border-cyan-400/50 transition overflow-hidden flex flex-col justify-between text-white"
              >
                {/* Top Card Banner & Badges */}
                <div className="p-4 sm:p-5 pb-3">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        isNonTeaching
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                      }`}
                    >
                      {isNonTeaching ? (
                        <>
                          <Briefcase className="w-3 h-3 text-amber-300" />
                          Support Staff
                        </>
                      ) : (
                        <>
                          <GraduationCap className="w-3 h-3 text-emerald-300" />
                          Faculty Member
                        </>
                      )}
                    </span>
                    <span className="font-mono text-xs font-black text-cyan-300 bg-white/10 px-2 py-0.5 rounded-lg border border-white/10">
                      {teacher.employee_id}
                    </span>
                  </div>

                  {/* Photo, Name & Designation */}
                  <div className="flex items-start gap-3.5">
                    <div className="relative shrink-0">
                      <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 p-0.5 overflow-hidden shadow-sm flex items-center justify-center">
                        {teacher.photo ? (
                          <img
                            src={teacher.photo}
                            alt={teacher.full_name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover rounded-xl"
                          />
                        ) : (
                          <span className="text-xl font-black text-cyan-300">{initial}</span>
                        )}
                      </div>
                      {teacher.blood_group && (
                        <span className="absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[9px] font-black shadow border border-white/40">
                          {teacher.blood_group}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => setProfileTeacher(teacher)}
                        className="text-left font-black text-white text-sm hover:text-cyan-300 hover:underline leading-snug line-clamp-1"
                        title="Click to view full staff dossier"
                      >
                        {teacher.full_name}
                      </button>
                      <div className="text-xs font-semibold text-slate-300 mt-0.5 line-clamp-1">
                        {teacher.designation}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                        <span className="px-2 py-0.5 rounded-lg bg-white/10 text-slate-200 text-[10px] font-bold">
                          {teacher.subject}
                        </span>
                        {teacher.qualification && (
                          <span className="px-2 py-0.5 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-[10px] font-semibold truncate max-w-[170px]">
                            {teacher.qualification}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Contact & Birthday Details */}
                  <div className="space-y-1.5 pt-4 mt-3 border-t border-slate-100 text-xs">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Phone className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span className="font-mono font-bold text-slate-900">
                        {teacher.mobile_no ? `+91 ${teacher.mobile_no}` : '—'}
                      </span>
                    </div>

                    {teacher.email && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <Mail className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span className="truncate text-slate-700">{teacher.email}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Cake className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span>DOB: <strong className="text-slate-800">{birthInfo.dayMonth}</strong></span>
                      </div>
                      {teacher.joining_date && (
                        <div className="text-slate-400 text-[10px]">
                          Joined: {teacher.joining_date}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions: ID Card, Birthday Card, Edit, Delete */}
                <div className="bg-slate-50/80 px-4 py-2.5 border-t border-slate-100 flex items-center justify-between gap-1 text-xs">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleJumpToIdCard(teacher)}
                      className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] transition flex items-center gap-1"
                      title="Generate and print official ID Card"
                    >
                      <IdCardIcon className="w-3.5 h-3.5" />
                      ID Card
                    </button>
                    <button
                      type="button"
                      onClick={() => handleJumpToBirthdayCard(teacher)}
                      className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-[11px] transition flex items-center gap-1"
                      title="View Birthday Greeting Card"
                    >
                      <Cake className="w-3.5 h-3.5" />
                      Birthday
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setProfileTeacher(teacher)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white transition"
                      title="View Complete Profile"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {!isTeacherRole && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(teacher)}
                          className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 transition"
                          title="Edit Details"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(teacher)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition"
                          title="Delete from Directory"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. TABLE VIEW */}
      {viewMode === 'table' && filteredTeachers.length > 0 && (
        <div className="glass-panel overflow-hidden text-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm min-w-[850px]">
              <thead>
                <tr className="bg-white/5 text-slate-400 text-xs uppercase border-b border-white/10">
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Employee ID</th>
                  <th className="py-3 px-4">Role &amp; Category</th>
                  <th className="py-3 px-4">Department / Subject</th>
                  <th className="py-3 px-4">Contact Info</th>
                  <th className="py-3 px-4">Birthday</th>
                  <th className="py-3 px-4">Joining Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-xs">
                {filteredTeachers.map((teacher) => {
                  const isNonTeaching = teacher.staff_type === 'Non-Teaching';
                  const birthInfo = formatBirthdayDate(teacher.dob);
                  const initial = (teacher.full_name || '?').charAt(0);

                  return (
                    <tr key={teacher.id} className="hover:bg-white/5 transition">
                      {/* Name & Photo */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 overflow-hidden flex items-center justify-center shrink-0">
                            {teacher.photo ? (
                              <img
                                src={teacher.photo}
                                alt={teacher.full_name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="font-bold text-cyan-300">{initial}</span>
                            )}
                          </div>
                          <div>
                            <button
                              type="button"
                              onClick={() => setProfileTeacher(teacher)}
                              className="font-bold text-white hover:text-cyan-300 hover:underline text-left block"
                            >
                              {teacher.full_name}
                            </button>
                            <span className="text-[11px] text-slate-400 font-medium">
                              {teacher.designation}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Employee ID */}
                      <td className="py-3 px-4 font-mono font-bold text-indigo-700">
                        {teacher.employee_id}
                      </td>

                      {/* Role & Category */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isNonTeaching
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-emerald-100 text-emerald-900'
                          }`}
                        >
                          {isNonTeaching ? 'Support Staff' : 'Faculty'}
                        </span>
                        {teacher.qualification && (
                          <div className="text-[10px] text-slate-500 mt-0.5 truncate max-w-[140px]">
                            {teacher.qualification}
                          </div>
                        )}
                      </td>

                      {/* Department */}
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {teacher.subject}
                      </td>

                      {/* Contact */}
                      <td className="py-3 px-4">
                        <div className="font-mono text-slate-900 font-bold">
                          +91 {teacher.mobile_no}
                        </div>
                        {teacher.email && (
                          <div className="text-[11px] text-slate-500 truncate max-w-[180px]">
                            {teacher.email}
                          </div>
                        )}
                      </td>

                      {/* Birthday */}
                      <td className="py-3 px-4 text-slate-700 font-medium whitespace-nowrap">
                        🎂 {birthInfo.dayMonth}
                      </td>

                      {/* Joining Date */}
                      <td className="py-3 px-4 text-slate-600 font-mono text-[11px]">
                        {teacher.joining_date || '—'}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleJumpToIdCard(teacher)}
                            className="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[10px] transition"
                            title="Generate ID Card"
                          >
                            ID Card
                          </button>
                          <button
                            type="button"
                            onClick={() => setProfileTeacher(teacher)}
                            className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                            title="View Profile"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {!isTeacherRole && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(teacher)}
                                className="p-1 rounded-lg text-indigo-600 hover:bg-indigo-50"
                                title="Edit"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(teacher)}
                                className="p-1 rounded-lg text-rose-500 hover:bg-rose-50"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: ADD OR EDIT TEACHER/STAFF MODAL */}
      {(isAddModalOpen || editingTeacher) && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel-elevated max-w-2xl w-full p-6 sm:p-7 space-y-5 max-h-[90vh] overflow-y-auto text-white border border-white/20">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-base">
                    {editingTeacher ? 'Edit Staff Profile' : 'Add New Teacher / Staff Member'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {editingTeacher
                      ? `Updating details for ${editingTeacher.employee_id}`
                      : 'Register a new faculty or administrative employee'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAddModalOpen(false);
                  setEditingTeacher(null);
                }}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveTeacher} className="space-y-4 text-xs">
              
              {/* Photo & Avatar Chooser */}
              <div>
                <label className="font-bold text-slate-200 block mb-1.5">Profile Photo</label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-100 border-2 border-indigo-200 overflow-hidden flex items-center justify-center shrink-0">
                    {modalPhoto ? (
                      <img src={modalPhoto} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Users className="w-7 h-7 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer transition shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleTeacherPhotoUpload}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="url"
                        value={modalPhoto || ''}
                        onChange={(e) => setModalPhoto(e.target.value)}
                        placeholder="Or paste photo URL..."
                        className="flex-1 min-w-[140px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-950 placeholder:text-slate-400 text-xs font-medium"
                      />
                      {modalPhoto && (
                        <button
                          type="button"
                          disabled={isRemovingTeacherBg}
                          onClick={handleTeacherOffWhiteBg}
                          className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 disabled:opacity-60 text-slate-900 text-xs font-bold transition shrink-0"
                        >
                          {isRemovingTeacherBg ? 'Removing BG...' : 'Off-White BG'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 1: Full Name & Staff Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-200 block mb-1">Full Name *</label>
                  <input
                    name="full_name"
                    required
                    defaultValue={editingTeacher?.full_name || ''}
                    placeholder="e.g. Animesh Mukherjee"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-950 placeholder:text-slate-400 text-xs font-semibold focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-200 block mb-1">Staff Category *</label>
                  <select
                    name="staff_type"
                    defaultValue={editingTeacher?.staff_type || 'Teaching'}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold !bg-white !text-slate-950"
                  >
                    <option value="Teaching">Teaching Faculty (Teacher/HOD)</option>
                    <option value="Non-Teaching">Non-Teaching (Office, Accounts, Lab, Caretaker)</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Designation & Subject/Department */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-200 block mb-1">Designation *</label>
                  <input
                    name="designation"
                    required
                    defaultValue={editingTeacher?.designation || ''}
                    placeholder="e.g. Senior Teacher (Mathematics)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-950 placeholder:text-slate-400 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-200 block mb-1">Department / Subject *</label>
                  <input
                    name="subject"
                    required
                    defaultValue={editingTeacher?.subject || ''}
                    placeholder="e.g. Mathematics, Science, Accounts, Office"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-950 placeholder:text-slate-400 text-xs font-medium"
                  />
                </div>
              </div>

              {/* Row 3: Employee ID & Highest Qualification */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-200 block mb-1">
                    Employee ID (Optional, auto-generated if blank)
                  </label>
                  <input
                    name="employee_id"
                    defaultValue={editingTeacher?.employee_id || ''}
                    placeholder="e.g. TCH-202713 or STF-202706"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-950 placeholder:text-slate-400 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-200 block mb-1">Academic Qualification</label>
                  <input
                    name="qualification"
                    defaultValue={editingTeacher?.qualification || ''}
                    placeholder="e.g. M.Sc, B.Ed (Gold Medalist)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-950 placeholder:text-slate-400 text-xs font-medium"
                  />
                </div>
              </div>

              {/* Row 4: Mobile, Email & Guardian Name */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-200 block mb-1">Mobile Number *</label>
                  <input
                    name="mobile_no"
                    required
                    defaultValue={editingTeacher?.mobile_no || ''}
                    placeholder="10-digit mobile number"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-950 placeholder:text-slate-400 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-200 block mb-1">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    defaultValue={editingTeacher?.email || ''}
                    placeholder="teacher@school.edu.in"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-950 placeholder:text-slate-400 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-200 block mb-1">Father / Guardian Name</label>
                  <input
                    name="guardian_name"
                    defaultValue={editingTeacher?.guardian_name || editingTeacher?.father_name || ''}
                    placeholder="Guardian full name"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-950 placeholder:text-slate-400 text-xs font-medium"
                  />
                </div>
              </div>

              {/* Row 5: DOB, Gender & Blood Group */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-200 block mb-1">Date of Birth</label>
                  <input
                    type="date"
                    name="dob"
                    defaultValue={editingTeacher?.dob || '1990-01-01'}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-950 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-200 block mb-1">Gender</label>
                  <select
                    name="gender"
                    defaultValue={editingTeacher?.gender || 'Male'}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium !bg-white !text-slate-950"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-200 block mb-1">Blood Group</label>
                  <select
                    name="blood_group"
                    defaultValue={editingTeacher?.blood_group || 'B+'}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium !bg-white !text-slate-950"
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
              </div>

              {/* Row 6: Joining Date & Address */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-200 block mb-1">Date of Joining</label>
                  <input
                    type="date"
                    name="joining_date"
                    defaultValue={editingTeacher?.joining_date || '2020-01-01'}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-950 text-xs font-medium"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-200 block mb-1">Residential Address</label>
                  <input
                    name="address"
                    defaultValue={editingTeacher?.address || 'Gazole, Malda, 732138'}
                    placeholder="Full residential address"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-950 placeholder:text-slate-400 text-xs font-medium"
                  />
                </div>
              </div>

              {/* Row 7: Supabase Login Password & Class Assignment (Admin Security) */}
              {!isTeacherRole && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-slate-950">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      Supabase Login &amp; Assigned Classes
                    </span>
                    <span className="text-[10px] text-slate-500">Enforced by Supabase RLS</span>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Login Password {editingTeacher ? '(leave blank to keep unchanged)' : '(min 6 chars, uses Email above)'}
                    </label>
                    <input
                      type="password"
                      name="login_password"
                      minLength={6}
                      placeholder={editingTeacher ? 'Optional: enter new password to reset' : 'Set teacher Supabase login password'}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-950 placeholder:text-slate-400 font-medium"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1.5">
                      Assign Class &amp; Section (Marks entry restricted to these; attendance works for all students)
                    </label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      <select
                        value={assignClassPick}
                        onChange={(e) => setAssignClassPick(e.target.value)}
                        className="flex-1 min-w-[120px] px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold !bg-white !text-slate-950"
                      >
                        <option value="All Class">All Class</option>
                        {classLevels.map((cls) => (
                          <option key={cls} value={cls}>{cls}</option>
                        ))}
                      </select>
                      <select
                        value={assignSectionPick}
                        onChange={(e) => setAssignSectionPick(e.target.value)}
                        className="w-32 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold !bg-white !text-slate-950"
                      >
                        <option value="All">All Sections</option>
                        <option value="A">Section A</option>
                        <option value="B">Section B</option>
                      </select>
                      <button
                        type="button"
                        onClick={handleAddAssignment}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                      >
                        + Assign
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {normalizeAssignments(assignedClasses).length === 0 ? (
                        <span className="text-[11px] text-slate-500">No class &amp; section assigned yet.</span>
                      ) : (
                        normalizeAssignments(assignedClasses).map((item) => (
                          <span
                            key={`${item.class_id}::${item.section}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-600 text-white"
                          >
                            {item.class_id} • {item.section === 'All' ? 'All Sec' : `Sec ${item.section}`}
                            <button
                              type="button"
                              onClick={() => handleRemoveAssignment(item.class_id, item.section)}
                              className="hover:text-rose-200 font-black leading-none"
                              aria-label={`Remove ${item.class_id} ${item.section}`}
                            >
                              ×
                            </button>
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setEditingTeacher(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingAuth}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-black shadow-md transition"
                >
                  {isSavingAuth ? 'Syncing...' : editingTeacher ? 'Save Changes' : 'Register Staff Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: FULL PROFILE DOSSIER MODAL */}
      {profileTeacher && (() => {
        const isNonTeaching = profileTeacher.staff_type === 'Non-Teaching';
        const birthInfo = formatBirthdayDate(profileTeacher.dob);
        const initial = (profileTeacher.full_name || '?').charAt(0);

        return (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="glass-panel-elevated max-w-xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto text-white border border-white/20">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase ${
                      isNonTeaching
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                    }`}
                  >
                    {isNonTeaching ? 'Non-Teaching Staff Dossier' : 'Faculty Member Dossier'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setProfileTeacher(null)}
                  className="text-slate-400 hover:text-white p-1.5 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Profile Card Highlight */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 bg-gradient-to-r from-slate-50 to-indigo-50/50 p-5 rounded-2xl border border-slate-200">
                <div className="w-24 h-24 rounded-2xl bg-white border-2 border-indigo-200 shadow-md overflow-hidden flex items-center justify-center shrink-0">
                  {profileTeacher.photo ? (
                    <img
                      src={profileTeacher.photo}
                      alt={profileTeacher.full_name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-3xl font-black text-indigo-600">{initial}</span>
                  )}
                </div>
                <div className="text-center sm:text-left flex-1 min-w-0">
                  <span className="font-mono text-xs font-black text-indigo-700 bg-white px-2.5 py-1 rounded-lg border border-indigo-100 shadow-sm inline-block">
                    {profileTeacher.employee_id}
                  </span>
                  <h3 className="text-xl font-black text-slate-900 mt-1.5 leading-snug">
                    {profileTeacher.full_name}
                  </h3>
                  <div className="text-xs font-bold text-slate-600 mt-0.5">
                    {profileTeacher.designation}
                  </div>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 mt-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-indigo-600 text-white text-[11px] font-black uppercase tracking-wide">
                      {profileTeacher.subject}
                    </span>
                    {profileTeacher.qualification && (
                      <span className="px-2.5 py-0.5 rounded-lg bg-white border border-slate-200 text-slate-800 text-[11px] font-semibold">
                        {profileTeacher.qualification}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Barcode & Identity Strip */}
              <div className="bg-white border border-slate-200 rounded-2xl p-3.5 flex flex-col items-center justify-center shadow-inner">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Official Security Barcode (Code 128)
                </div>
                <div className="w-48 h-10 flex items-center justify-center">
                  <BarcodeGraphic
                    value={profileTeacher.employee_id.replace(/[^0-9]/g, '') || '20271001'}
                    className="w-full h-full"
                  />
                </div>
                <span className="font-mono text-[10px] font-bold text-slate-700 mt-1">
                  {profileTeacher.employee_id}
                </span>
              </div>

              {/* Key Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                    Contact Phone
                  </span>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    +91 {profileTeacher.mobile_no}
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                    Email Address
                  </span>
                  <span className="font-medium text-slate-900 truncate block">
                    {profileTeacher.email || '—'}
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                    Date of Birth & Age
                  </span>
                  <span className="font-bold text-slate-900">
                    🎂 {birthInfo.fullDate} {birthInfo.age ? `(${birthInfo.age} yrs)` : ''}
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                    Blood Group & Gender
                  </span>
                  <span className="font-bold text-slate-900">
                    {profileTeacher.blood_group} • {profileTeacher.gender}
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                    Father / Guardian
                  </span>
                  <span className="font-bold text-slate-900">
                    {profileTeacher.guardian_name || profileTeacher.father_name || '—'}
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                    Date of Joining
                  </span>
                  <span className="font-mono font-bold text-slate-900">
                    {profileTeacher.joining_date || '—'}
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 sm:col-span-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                    Residential Address
                  </span>
                  <span className="font-medium text-slate-900">
                    {profileTeacher.address || '—'}
                  </span>
                </div>
              </div>

              {/* Action Buttons: Jump to ID card or Birthday card */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const t = profileTeacher;
                      setProfileTeacher(null);
                      handleJumpToIdCard(t);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition flex items-center gap-1.5 shadow"
                  >
                    <IdCardIcon className="w-4 h-4" />
                    Open ID Card
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const t = profileTeacher;
                      setProfileTeacher(null);
                      handleJumpToBirthdayCard(t);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition flex items-center gap-1.5 shadow"
                  >
                    <Cake className="w-4 h-4" />
                    Open Birthday Card
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setProfileTeacher(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
