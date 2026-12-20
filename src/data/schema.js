export const SUPABASE_SQL_SCHEMA = `-- ====================================================================
-- EDUSPHERE ERP - POSTGRESQL SUPABASE SCHEMA (11 CORE TABLES + RLS)
-- ====================================================================

-- 1. Profiles (Users & Roles linked to Supabase Auth)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT CHECK (role IN ('super_admin', 'teacher', 'student', 'parent')) DEFAULT 'student',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Students Master (Includes PEN Number & APAAR ID)
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  registration_id TEXT UNIQUE NOT NULL,
  roll_no INT,
  full_name TEXT NOT NULL,
  father_name TEXT NOT NULL,
  mother_name TEXT NOT NULL,
  dob DATE,
  gender TEXT CHECK (gender IN ('Male', 'Female', 'Other')),
  blood_group TEXT,
  aadhar_no TEXT,
  pen_number TEXT,
  apaar_id TEXT,
  class_id TEXT NOT NULL,
  section TEXT DEFAULT 'A',
  admission_date DATE DEFAULT CURRENT_DATE,
  category TEXT DEFAULT 'General',
  religion TEXT DEFAULT 'Hindu',
  address TEXT,
  road_side_landmark TEXT,
  distance_from_school TEXT,
  car_needed TEXT CHECK (car_needed IN ('Yes', 'No')),
  transport_place TEXT,
  parent_qualification TEXT,
  mobile_no TEXT NOT NULL,
  alternative_number TEXT,
  photo_url TEXT,
  status TEXT CHECK (status IN ('Active', 'Inactive', 'Passed Out')) DEFAULT 'Active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Admission Enquiries (CRM)
CREATE TABLE IF NOT EXISTS admission_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name TEXT NOT NULL,
  father_name TEXT NOT NULL,
  mobile_no TEXT NOT NULL,
  class_interested_in TEXT NOT NULL,
  address TEXT,
  remarks TEXT,
  status TEXT CHECK (status IN ('New', 'Form Issued', 'Admitted')) DEFAULT 'New',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Fees Structure
CREATE TABLE IF NOT EXISTS fees_structure (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id TEXT NOT NULL,
  fee_type TEXT CHECK (fee_type IN ('Admission', 'Tuition', 'Computer', 'Transport')) NOT NULL,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
  UNIQUE (class_id, fee_type)
);

-- 5. Fee Transactions
CREATE TABLE IF NOT EXISTS fee_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  receipt_no TEXT UNIQUE NOT NULL,
  fee_heads JSONB NOT NULL,
  month TEXT NOT NULL,
  amount_paid NUMERIC(10, 2) NOT NULL CHECK (amount_paid >= 0),
  payment_mode TEXT CHECK (payment_mode IN ('UPI', 'Cash', 'Bank Transfer', 'Cheque')) DEFAULT 'UPI',
  date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Attendance Terminal Log
CREATE TABLE IF NOT EXISTS attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  date DATE DEFAULT CURRENT_DATE,
  time TIME DEFAULT CURRENT_TIME,
  status TEXT CHECK (status IN ('Present', 'Absent', 'Late')) DEFAULT 'Present',
  mode TEXT DEFAULT 'Barcode',
  UNIQUE (student_id, date)
);

-- 7. Examinations
CREATE TABLE IF NOT EXISTS exams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_name TEXT NOT NULL,
  class_id TEXT NOT NULL,
  session TEXT DEFAULT '2026-27',
  start_date DATE,
  end_date DATE,
  center_name TEXT DEFAULT 'Main Academic Block - Hall A',
  subjects JSONB DEFAULT '[]'::jsonb,
  routine JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Admit Cards
CREATE TABLE IF NOT EXISTS admit_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  roll_number TEXT NOT NULL,
  center_name TEXT,
  instructions TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (student_id, exam_id)
);

-- 9. Marks & Grades
CREATE TABLE IF NOT EXISTS marks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  subject_id TEXT NOT NULL,
  theory_marks_obtained NUMERIC(6, 2) DEFAULT 0 CHECK (theory_marks_obtained >= 0),
  practical_marks_obtained NUMERIC(6, 2) DEFAULT 0 CHECK (practical_marks_obtained >= 0),
  total_max_marks NUMERIC(6, 2) DEFAULT 100 CHECK (total_max_marks > 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (student_id, exam_id, subject_id)
);

-- 10. School Expenses
CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
  date DATE DEFAULT CURRENT_DATE,
  description TEXT
);

-- 11. Circulars & Notices
CREATE TABLE IF NOT EXISTS notices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  target_audience TEXT CHECK (target_audience IN ('All', 'Students', 'Teachers')) DEFAULT 'All',
  created_at DATE DEFAULT CURRENT_DATE
);

-- 12. Teacher Class Assignments (Admin-managed class access control)
CREATE TABLE IF NOT EXISTS teacher_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  class_id TEXT NOT NULL,
  section TEXT DEFAULT 'All',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (teacher_id, class_id, section)
);

-- 13. School Branding & Settings (Logo, Seal, Signature, Profile)
CREATE TABLE IF NOT EXISTS school_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  school_name TEXT,
  affiliation_no TEXT,
  dise_no TEXT,
  address TEXT,
  phone TEXT,
  controller_name TEXT,
  principal_name TEXT,
  logo_url TEXT,
  seal_url TEXT,
  principal_signature_url TEXT,
  fee_structure JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. Teachers & Staff Directory
CREATE TABLE IF NOT EXISTS teachers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  designation TEXT,
  subject TEXT,
  staff_type TEXT DEFAULT 'Teaching',
  qualification TEXT,
  dob DATE,
  gender TEXT,
  blood_group TEXT,
  mobile_no TEXT,
  email TEXT,
  assigned_classes JSONB DEFAULT '[]'::jsonb,
  guardian_name TEXT,
  address TEXT,
  joining_date DATE,
  photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- PERFORMANCE INDEXES
-- ====================================================================
CREATE INDEX IF NOT EXISTS idx_students_class_sec ON students(class_id, section);
CREATE INDEX IF NOT EXISTS idx_students_pen ON students(pen_number);
CREATE INDEX IF NOT EXISTS idx_fee_tx_student ON fee_transactions(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date, student_id);
CREATE INDEX IF NOT EXISTS idx_marks_exam_student ON marks(exam_id, student_id);
CREATE INDEX IF NOT EXISTS idx_teacher_assignments_teacher ON teacher_assignments(teacher_id, class_id);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE admission_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE fees_structure ENABLE ROW LEVEL SECURITY;
ALTER TABLE fee_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE admit_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE school_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;

-- Safe helper to read current user role without recursive RLS lookup
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Safe helper: checks if current user is super_admin OR assigned to target_class
CREATE OR REPLACE FUNCTION public.teacher_has_class(target_class TEXT)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (
    public.current_user_role() = 'super_admin'
    OR (
      public.current_user_role() = 'teacher'
      AND EXISTS (
        SELECT 1 FROM public.teacher_assignments ta
        WHERE ta.teacher_id = auth.uid()
          AND (ta.class_id = target_class OR ta.class_id = 'All Class')
      )
    )
  );
$$;

-- Safe helper: checks if current user is super_admin OR assigned to target_class + target_section
CREATE OR REPLACE FUNCTION public.teacher_has_class_section(target_class TEXT, target_section TEXT)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (
    public.current_user_role() = 'super_admin'
    OR (
      public.current_user_role() = 'teacher'
      AND EXISTS (
        SELECT 1 FROM public.teacher_assignments ta
        WHERE ta.teacher_id = auth.uid()
          AND (ta.class_id = target_class OR ta.class_id = 'All Class')
          AND (ta.section IS NULL OR ta.section = 'All' OR ta.section = target_section)
      )
    )
  );
$$;

-- Teacher Assignments: super_admin manages all; teachers read own assignments
DROP POLICY IF EXISTS "teacher_assignments_admin_all" ON teacher_assignments;
CREATE POLICY "teacher_assignments_admin_all" ON teacher_assignments
  FOR ALL USING (public.current_user_role() = 'super_admin')
  WITH CHECK (public.current_user_role() = 'super_admin');
DROP POLICY IF EXISTS "teacher_assignments_self_read" ON teacher_assignments;
CREATE POLICY "teacher_assignments_self_read" ON teacher_assignments
  FOR SELECT USING (teacher_id = auth.uid());

-- Profiles: users read own profile; super_admin manages all
DROP POLICY IF EXISTS "profiles_self_read" ON profiles;
CREATE POLICY "profiles_self_read" ON profiles
  FOR SELECT USING (auth.uid() = id OR public.current_user_role() = 'super_admin');
DROP POLICY IF EXISTS "profiles_admin_all" ON profiles;
CREATE POLICY "profiles_admin_all" ON profiles
  FOR ALL USING (public.current_user_role() = 'super_admin')
  WITH CHECK (public.current_user_role() = 'super_admin');

-- Students: admin full access; teachers read; students/parents read own record
DROP POLICY IF EXISTS "students_admin_all" ON students;
CREATE POLICY "students_admin_all" ON students
  FOR ALL USING (public.current_user_role() = 'super_admin')
  WITH CHECK (public.current_user_role() = 'super_admin');
DROP POLICY IF EXISTS "students_staff_read" ON students;
CREATE POLICY "students_staff_read" ON students
  FOR SELECT USING (public.current_user_role() IN ('super_admin', 'teacher') OR user_id = auth.uid());

-- Admission Enquiries, Fees Structure, Fee Transactions, Expenses: super_admin only
DROP POLICY IF EXISTS "enquiries_admin_all" ON admission_enquiries;
CREATE POLICY "enquiries_admin_all" ON admission_enquiries
  FOR ALL USING (public.current_user_role() = 'super_admin')
  WITH CHECK (public.current_user_role() = 'super_admin');
DROP POLICY IF EXISTS "fees_structure_read" ON fees_structure;
CREATE POLICY "fees_structure_read" ON fees_structure
  FOR SELECT USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "fees_structure_admin_write" ON fees_structure;
CREATE POLICY "fees_structure_admin_write" ON fees_structure
  FOR ALL USING (public.current_user_role() = 'super_admin')
  WITH CHECK (public.current_user_role() = 'super_admin');
DROP POLICY IF EXISTS "fee_tx_admin_all" ON fee_transactions;
CREATE POLICY "fee_tx_admin_all" ON fee_transactions
  FOR ALL USING (public.current_user_role() = 'super_admin')
  WITH CHECK (public.current_user_role() = 'super_admin');
DROP POLICY IF EXISTS "expenses_admin_all" ON expenses;
CREATE POLICY "expenses_admin_all" ON expenses
  FOR ALL USING (public.current_user_role() = 'super_admin')
  WITH CHECK (public.current_user_role() = 'super_admin');

-- Attendance: admin + all teachers can read/write attendance for all students
DROP POLICY IF EXISTS "attendance_staff_all" ON attendance;
CREATE POLICY "attendance_staff_all" ON attendance
  FOR ALL USING (public.current_user_role() IN ('super_admin', 'teacher'))
  WITH CHECK (public.current_user_role() IN ('super_admin', 'teacher'));

-- Marks: admin full access; teachers only for assigned class + section
DROP POLICY IF EXISTS "marks_staff_all" ON marks;
CREATE POLICY "marks_staff_all" ON marks
  FOR ALL USING (
    public.current_user_role() = 'super_admin'
    OR EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.id = marks.student_id AND public.teacher_has_class_section(s.class_id, s.section)
    )
  )
  WITH CHECK (
    public.current_user_role() = 'super_admin'
    OR EXISTS (
      SELECT 1 FROM public.students s
      WHERE s.id = marks.student_id AND public.teacher_has_class_section(s.class_id, s.section)
    )
  );

-- Exams, Admit Cards, Notices, School Settings: authenticated read; admin write
DROP POLICY IF EXISTS "exams_auth_read" ON exams;
CREATE POLICY "exams_auth_read" ON exams
  FOR SELECT USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "exams_admin_write" ON exams;
CREATE POLICY "exams_admin_write" ON exams
  FOR ALL USING (public.current_user_role() = 'super_admin')
  WITH CHECK (public.current_user_role() = 'super_admin');
DROP POLICY IF EXISTS "admit_cards_auth_read" ON admit_cards;
CREATE POLICY "admit_cards_auth_read" ON admit_cards
  FOR SELECT USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "admit_cards_admin_write" ON admit_cards;
CREATE POLICY "admit_cards_admin_write" ON admit_cards
  FOR ALL USING (public.current_user_role() = 'super_admin')
  WITH CHECK (public.current_user_role() = 'super_admin');
DROP POLICY IF EXISTS "notices_auth_read" ON notices;
CREATE POLICY "notices_auth_read" ON notices
  FOR SELECT USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "notices_admin_write" ON notices;
CREATE POLICY "notices_admin_write" ON notices
  FOR ALL USING (public.current_user_role() = 'super_admin')
  WITH CHECK (public.current_user_role() = 'super_admin');
DROP POLICY IF EXISTS "school_settings_auth_read" ON school_settings;
CREATE POLICY "school_settings_auth_read" ON school_settings
  FOR SELECT USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "school_settings_admin_write" ON school_settings;
CREATE POLICY "school_settings_admin_write" ON school_settings
  FOR ALL USING (public.current_user_role() = 'super_admin')
  WITH CHECK (public.current_user_role() = 'super_admin');
DROP POLICY IF EXISTS "teachers_auth_read" ON teachers;
CREATE POLICY "teachers_auth_read" ON teachers
  FOR SELECT USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "teachers_admin_write" ON teachers;
CREATE POLICY "teachers_admin_write" ON teachers
  FOR ALL USING (public.current_user_role() = 'super_admin')
  WITH CHECK (public.current_user_role() = 'super_admin');

-- ====================================================================
-- TABLE PERMISSIONS FOR SUPABASE AUTHENTICATED USERS (GUARDED BY RLS)
-- ====================================================================
GRANT USAGE ON SCHEMA public TO authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.teacher_has_class(TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.teacher_has_class_section(TEXT, TEXT) TO authenticated, service_role;
`;
