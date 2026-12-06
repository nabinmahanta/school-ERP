const BASE_STUDENTS = [
  {
    id: 'stu-101',
    registration_id: '20271001',
    roll_no: 1,
    full_name: 'Aarav Sharma',
    father_name: 'Rajesh Sharma',
    mother_name: 'Sunita Sharma',
    dob: '2010-05-14',
    gender: 'Male',
    blood_group: 'B+',
    aadhar_no: '4821 9321 8402',
    class_id: 'Class 10',
    section: 'A',
    admission_date: '2024-04-01',
    category: 'General',
    religion: 'Hindu',
    address: 'B-12, Shanti Niketan, Civil Lines, Jaipur',
    mobile_no: '9829012345',
    status: 'Active',
    balance: 0
  },
  {
    id: 'stu-102',
    registration_id: '20271002',
    roll_no: 2,
    full_name: 'Priya Verma',
    father_name: 'Anil Verma',
    mother_name: 'Rekha Verma',
    dob: '2010-08-22',
    gender: 'Female',
    blood_group: 'O+',
    aadhar_no: '5910 8219 3041',
    class_id: 'Class 10',
    section: 'A',
    admission_date: '2024-04-01',
    category: 'OBC',
    religion: 'Hindu',
    address: '45, Gopalpura Bypass, Jaipur',
    mobile_no: '9828054321',
    status: 'Active',
    balance: 4500
  },
  {
    id: 'stu-103',
    registration_id: '20271003',
    roll_no: 3,
    full_name: 'Mohammed Zaid',
    father_name: 'Imran Zaid',
    mother_name: 'Ayesha Zaid',
    dob: '2010-01-19',
    gender: 'Male',
    blood_group: 'A+',
    aadhar_no: '7102 3849 2018',
    class_id: 'Class 10',
    section: 'B',
    admission_date: '2024-04-05',
    category: 'General',
    religion: 'Islam',
    address: 'C-89, M.I. Road, Jaipur',
    mobile_no: '9414078901',
    status: 'Active',
    balance: 12000
  },
  {
    id: 'stu-104',
    registration_id: '20271004',
    roll_no: 4,
    full_name: 'Ananya Iyer',
    father_name: 'S. K. Iyer',
    mother_name: 'Padma Iyer',
    dob: '2008-11-05',
    gender: 'Female',
    blood_group: 'AB+',
    aadhar_no: '8210 3921 4902',
    class_id: 'Class 12',
    section: 'A',
    admission_date: '2023-04-01',
    category: 'General',
    religion: 'Hindu',
    address: '14, Raja Park, Jaipur',
    mobile_no: '9783011223',
    status: 'Active',
    balance: 0
  },
  {
    id: 'stu-105',
    registration_id: '20271005',
    roll_no: 5,
    full_name: 'Rahul Meena',
    father_name: 'Kailash Meena',
    mother_name: 'Kamla Meena',
    dob: '2008-03-30',
    gender: 'Male',
    blood_group: 'B-',
    aadhar_no: '9102 3849 5019',
    class_id: 'Class 12',
    section: 'B',
    admission_date: '2023-04-02',
    category: 'ST',
    religion: 'Hindu',
    address: 'Plot 3, Malviya Nagar, Jaipur',
    mobile_no: '9413245678',
    status: 'Active',
    balance: 6500
  }
];

// Every class from Nursery to Class 12, used across the ERP dropdowns.
export const CLASS_LEVELS = [
  'Nursery', 'LKG', 'UKG',
  'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6',
  'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12'
];

const FIRST_NAMES = [
  'Aarav', 'Vivaan', 'Aditya', 'Kabir', 'Reyansh', 'Vihaan', 'Krishna', 'Ayaan',
  'Ishaan', 'Shaurya', 'Atharv', 'Rudra', 'Yuvan', 'Dhruv', 'Advait', 'Pranav',
  'Ved', 'Aryan', 'Om', 'Rian', 'Veer', 'Kian', 'Samar', 'Neel', 'Dev',
  'Ananya', 'Diya', 'Ishita', 'Saanvi', 'Aadhya', 'Myra', 'Anika', 'Navya',
  'Riya', 'Pari', 'Kiara', 'Aarohi', 'Sara', 'Aditi', 'Avni', 'Zoya',
  'Nitara', 'Meera', 'Tara', 'Anvi', 'Aisha', 'Ira', 'Ruhi', 'Mishka', 'Nitya'
];

const LAST_NAMES = [
  'Sharma', 'Verma', 'Gupta', 'Singh', 'Mehta', 'Patel', 'Nair', 'Reddy',
  'Khan', 'Joshi', 'Rao', 'Iyer', 'Kapoor', 'Chauhan', 'Das', 'Bose',
  'Malhotra', 'Pillai', 'Bhatt', 'Menon', 'Desai', 'Saxena', 'Yadav', 'Trivedi', 'Mishra'
];

const MALE_NAMES = FIRST_NAMES.slice(0, 25);
const FEMALE_NAMES = FIRST_NAMES.slice(25);

const BLOOD_GROUPS = ['A+', 'B+', 'O+', 'AB+', 'A-', 'B-', 'O-', 'AB-'];
const CATEGORIES = ['General', 'OBC', 'SC', 'ST'];
const RELIGIONS = ['Hindu', 'Islam', 'Christian', 'Sikh', 'Jain'];
const ADDRESSES = [
  'Civil Lines, Jaipur', 'Raja Park, Jaipur', 'Malviya Nagar, Jaipur',
  'Vaishali Nagar, Jaipur', 'Mansarovar, Jaipur', 'C-Scheme, Jaipur',
  'Jagatpura, Jaipur', 'Tonk Road, Jaipur', 'Sodala, Jaipur', 'Bani Park, Jaipur',
];

const pad = (value, length) => String(value).padStart(length, '0');

// Deterministic pseudo-random generator so the data stays identical between reloads.
function createSeededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function createRandomStudents(count, seed = 20261017) {
  const random = createSeededRandom(seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const digits = (length) => pad(Math.floor(random() * 10 ** length), length);

  return Array.from({ length: count }, (_, index) => {
    const grade = CLASS_LEVELS[index % CLASS_LEVELS.length];
    const gradeIndex = CLASS_LEVELS.indexOf(grade);
    const fullName = `${FIRST_NAMES[index % FIRST_NAMES.length]} ${pick(LAST_NAMES)}`;
    const birthYear = 2026 - (gradeIndex + 4);
    const serial = 200 + index + 1;

    return {
      id: `stu-${serial}`,
      registration_id: `2027${pad(2000 + index + 1, 4)}`,
      roll_no: 200 + index + 1,
      full_name: fullName,
      father_name: `${pick(MALE_NAMES)} ${fullName.split(' ')[1]}`,
      mother_name: `${pick(FEMALE_NAMES)} ${fullName.split(' ')[1]}`,
      dob: `${birthYear}-${pad(1 + Math.floor(random() * 12), 2)}-${pad(1 + Math.floor(random() * 28), 2)}`,
      gender: index % 2 === 0 ? 'Male' : 'Female',
      blood_group: pick(BLOOD_GROUPS),
      aadhar_no: `${digits(4)} ${digits(4)} ${digits(4)}`,
      pen_number: `21${digits(9)}`,
      apaar_id: `${digits(4)} ${digits(4)} ${digits(4)}`,
      class_id: grade,
      section: index % 2 === 0 ? 'A' : 'B',
      admission_date: `2024-04-${pad(1 + (index % 9), 2)}`,
      category: CATEGORIES[index % CATEGORIES.length],
      religion: pick(RELIGIONS),
      address: pick(ADDRESSES),
      mobile_no: `9${digits(9)}`,
      status: 'Active',
      balance: [0, 4500, 12000, 6500, 3000][index % 5],
      photo: `https://picsum.photos/seed/edusphere-stu-${serial}/300/300.webp`,
    };
  });
}

const RAW_INITIAL_STUDENTS = [
  ...BASE_STUDENTS.map((s, idx) => ({
    pen_number: `2104859201${idx + 1}`,
    apaar_id: `${4829 + idx} 1029 384${idx + 1}`,
    ...s,
  })),
  ...createRandomStudents(50)
];

const classRollCounters = {};
export const INITIAL_STUDENTS = RAW_INITIAL_STUDENTS.map((stu) => {
  const cls = stu.class_id || 'Class 10';
  classRollCounters[cls] = (classRollCounters[cls] || 0) + 1;
  return {
    ...stu,
    roll_no: classRollCounters[cls],
  };
});

export const INITIAL_FEE_TRANSACTIONS = [
  {
    id: 'tx-1',
    student_id: 'stu-101',
    receipt_no: 'RCP-2026-901',
    fee_heads: [
      { fee_type: 'Tuition Fee', amount: 24000 },
      { fee_type: 'Computer Fee', amount: 4000 }
    ],
    month: 'January, February, March',
    amount_paid: 28000,
    payment_mode: 'UPI',
    date: '2026-10-02'
  }
];

export const INITIAL_EXPENSES = [
  { id: 'exp-1', title: 'Smartboard Maintenance', category: 'IT & Infrastructure', amount: 14500, date: '2026-10-01', description: 'Interactive panel repair & firmware update' },
  { id: 'exp-2', title: 'Diesel for School Buses (Bus 3)', category: 'Transport', amount: 24000, date: '2026-10-03', description: 'Fuel refill at HP Petrol Pump' },
  { id: 'exp-3', title: 'Science Lab Glassware', category: 'Academics', amount: 8900, date: '2026-10-05', description: 'Beakers, test tubes, and chemical indicators' }
];

export const INITIAL_NOTICES = [
  { id: 'not-1', title: 'Half Yearly Examination Schedule Released', message: 'All students and teachers are requested to download hall tickets from ERP portal. Exams start Nov 10.', target_audience: 'All', created_at: '2026-10-04' }
];

export const SUBJECTS_LIST = [
  { id: 'sub-ben', code: '101', name: 'BENGALI', maxTheory: 45, maxPractical: 5, maxTotal: 50, date: '2026-11-10', day: 'Tuesday', time: '09:30 AM - 12:30 PM', type: 'Theory' },
  { id: 'sub-eng', code: '102', name: 'ENGLISH', maxTheory: 45, maxPractical: 5, maxTotal: 50, date: '2026-11-11', day: 'Wednesday', time: '09:30 AM - 12:30 PM', type: 'Theory' },
  { id: 'sub-mat', code: '103', name: 'MATHEMATICS', maxTheory: 45, maxPractical: 5, maxTotal: 50, date: '2026-11-12', day: 'Thursday', time: '09:30 AM - 12:30 PM', type: 'Theory' },
  { id: 'sub-evs', code: '104', name: 'E.V.S', maxTheory: 45, maxPractical: 5, maxTotal: 50, date: '2026-11-13', day: 'Friday', time: '09:30 AM - 12:30 PM', type: 'Theory' },
  { id: 'sub-gk', code: '105', name: 'G.K.', maxTheory: 45, maxPractical: 5, maxTotal: 50, date: '2026-11-14', day: 'Saturday', time: '09:30 AM - 12:30 PM', type: 'Theory' },
  { id: 'sub-his', code: '106', name: 'HISTORY', maxTheory: 45, maxPractical: 5, maxTotal: 50, date: '2026-11-16', day: 'Monday', time: '09:30 AM - 12:30 PM', type: 'Theory' },
  { id: 'sub-geo', code: '107', name: 'GEOGRAPHY', maxTheory: 45, maxPractical: 5, maxTotal: 50, date: '2026-11-17', day: 'Tuesday', time: '09:30 AM - 12:30 PM', type: 'Theory' },
  { id: 'sub-sci', code: '108', name: 'SCIENCE', maxTheory: 45, maxPractical: 5, maxTotal: 50, date: '2026-11-18', day: 'Wednesday', time: '09:30 AM - 12:30 PM', type: 'Theory' },
  { id: 'sub-spk', code: '109', name: 'SPOKEN ENGLISH', maxTheory: 20, maxPractical: 5, maxTotal: 25, date: '2026-11-19', day: 'Thursday', time: '09:30 AM - 12:30 PM', type: 'Oral & Theory' },
  { id: 'sub-rea', code: '110', name: 'REASONING', maxTheory: 20, maxPractical: 5, maxTotal: 25, date: '2026-11-20', day: 'Friday', time: '09:30 AM - 12:30 PM', type: 'Theory' },
  { id: 'sub-com', code: '111', name: 'COMPUTER', maxTheory: 45, maxPractical: 5, maxTotal: 50, date: '2026-11-21', day: 'Saturday', time: '09:30 AM - 12:30 PM', type: 'Skill Lab' },
  { id: 'sub-art', code: '112', name: 'ART & CRAFTING', maxTheory: 45, maxPractical: 5, maxTotal: 50, date: '2026-11-23', day: 'Monday', time: '09:30 AM - 12:30 PM', type: 'Practical' },
  { id: 'sub-pe', code: '113', name: 'PHY. EDUCATION / YOGA', maxTheory: 20, maxPractical: 5, maxTotal: 25, date: '2026-11-24', day: 'Tuesday', time: '09:30 AM - 12:30 PM', type: 'Practical' },
  { id: 'sub-we', code: '114', name: 'WORK EDUCATION / SCIENCE PROJECT', maxTheory: 20, maxPractical: 5, maxTotal: 25, date: '2026-11-25', day: 'Wednesday', time: '09:30 AM - 12:30 PM', type: 'Practical' },
  { id: 'sub-hin', code: '115', name: 'HINDI / SANSKRIT', maxTheory: 45, maxPractical: 5, maxTotal: 50, date: '2026-11-26', day: 'Thursday', time: '09:30 AM - 12:30 PM', type: 'Theory' },
  { id: 'sub-hw', code: '116', name: 'HANDWRITING', maxTheory: 20, maxPractical: 5, maxTotal: 25, date: '2026-11-27', day: 'Friday', time: '09:30 AM - 12:30 PM', type: 'Practical' }
];

export const INITIAL_TEACHERS = [
  {
    id: 'tch-101',
    employee_id: 'TCH-202701',
    full_name: 'Animesh Mukherjee',
    designation: 'Senior Teacher (Mathematics)',
    subject: 'Mathematics',
    dob: '1988-01-15',
    gender: 'Male',
    blood_group: 'A+',
    mobile_no: '9830112233',
    guardian_name: 'B. K. Mukherjee',
    father_name: 'B. K. Mukherjee',
    address: 'Gazole, Malda, 732138',
    photo: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=300&h=300&fit=crop',
    joining_date: '2018-04-01'
  },
  {
    id: 'tch-102',
    employee_id: 'TCH-202702',
    full_name: 'Debolina Sen',
    designation: 'Assistant Teacher (English)',
    subject: 'English',
    dob: '1992-02-18',
    gender: 'Female',
    blood_group: 'B+',
    mobile_no: '9830223344',
    guardian_name: 'Subhas Sen',
    father_name: 'Subhas Sen',
    address: 'Malda Town, Malda, 732101',
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=300&fit=crop',
    joining_date: '2020-07-15'
  },
  {
    id: 'tch-103',
    employee_id: 'TCH-202703',
    full_name: 'Subrata Ghosh',
    designation: 'Head of Department (Science)',
    subject: 'Science',
    dob: '1985-03-24',
    gender: 'Male',
    blood_group: 'O+',
    mobile_no: '9830334455',
    guardian_name: 'Amal Ghosh',
    father_name: 'Amal Ghosh',
    address: 'Dohil, Gazole, 732138',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop',
    joining_date: '2017-06-01'
  },
  {
    id: 'tch-104',
    employee_id: 'TCH-202704',
    full_name: 'Moumita Banerjee',
    designation: 'Assistant Teacher (Bengali)',
    subject: 'Bengali',
    dob: '1990-04-10',
    gender: 'Female',
    blood_group: 'AB+',
    mobile_no: '9830445566',
    guardian_name: 'Pranab Banerjee',
    father_name: 'Pranab Banerjee',
    address: 'Karchadanga, Gazole, 732138',
    photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&h=300&fit=crop',
    joining_date: '2019-01-10'
  },
  {
    id: 'tch-105',
    employee_id: 'TCH-202705',
    full_name: 'Tanmoy Roy',
    designation: 'Faculty (History & Civics)',
    subject: 'History',
    dob: '1987-05-28',
    gender: 'Male',
    blood_group: 'A-',
    mobile_no: '9830556677',
    guardian_name: 'Nripendra Roy',
    father_name: 'Nripendra Roy',
    address: 'Station Road, Gazole, 732138',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop',
    joining_date: '2018-09-01'
  },
  {
    id: 'tch-106',
    employee_id: 'TCH-202706',
    full_name: 'Priyanka Das',
    designation: 'Faculty (Computer Science & IT)',
    subject: 'Computer',
    dob: '1993-06-14',
    gender: 'Female',
    blood_group: 'B-',
    mobile_no: '9830667788',
    guardian_name: 'Ranjit Das',
    father_name: 'Ranjit Das',
    address: 'Chanchal, Malda, 732123',
    photo: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=300&h=300&fit=crop',
    joining_date: '2021-03-01'
  },
  {
    id: 'tch-107',
    employee_id: 'TCH-202707',
    full_name: 'Somnath Majumdar',
    designation: 'Physical Education Trainer',
    subject: 'Physical Education',
    dob: '1989-07-21',
    gender: 'Male',
    blood_group: 'O-',
    mobile_no: '9830778899',
    guardian_name: 'Haripada Majumdar',
    father_name: 'Haripada Majumdar',
    address: 'Gazole College Para, 732138',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&h=300&fit=crop',
    joining_date: '2019-11-15'
  },
  {
    id: 'tch-108',
    employee_id: 'TCH-202708',
    full_name: 'Swati Chakraborty',
    designation: 'Faculty (Geography & EVS)',
    subject: 'Geography',
    dob: '1991-08-05',
    gender: 'Female',
    blood_group: 'A+',
    mobile_no: '9830889900',
    guardian_name: 'Alok Chakraborty',
    father_name: 'Alok Chakraborty',
    address: 'Mahananda Colony, Malda, 732101',
    photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&h=300&fit=crop',
    joining_date: '2020-02-01'
  },
  {
    id: 'tch-109',
    employee_id: 'TCH-202709',
    full_name: 'Partha Sarathi Mondal',
    designation: 'Faculty (Art & Craft / Fine Arts)',
    subject: 'Art & Craft',
    dob: '1986-09-19',
    gender: 'Male',
    blood_group: 'B+',
    mobile_no: '9830990011',
    guardian_name: 'Gouranga Mondal',
    father_name: 'Gouranga Mondal',
    address: 'Habibpur, Malda, 732122',
    photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&h=300&fit=crop',
    joining_date: '2018-01-10'
  },
  {
    id: 'tch-110',
    employee_id: 'TCH-202710',
    full_name: 'Kakoli Sarkar',
    designation: 'Primary Section Coordinator',
    subject: 'Primary Education',
    dob: '1984-10-12',
    gender: 'Female',
    blood_group: 'O+',
    mobile_no: '9830001122',
    guardian_name: 'Shyamal Sarkar',
    father_name: 'Shyamal Sarkar',
    address: 'Karchadanga, Gazole, 732138',
    photo: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=300&h=300&fit=crop',
    joining_date: '2017-06-01'
  },
  {
    id: 'tch-111',
    employee_id: 'TCH-202711',
    full_name: 'Arup Kumar Pal',
    designation: 'Assistant Teacher (Hindi/Sanskrit)',
    subject: 'Hindi',
    dob: '1994-11-25',
    gender: 'Male',
    blood_group: 'AB-',
    mobile_no: '9830113355',
    guardian_name: 'Santosh Pal',
    father_name: 'Santosh Pal',
    address: 'Old Malda, 732128',
    photo: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=300&h=300&fit=crop',
    joining_date: '2022-04-01'
  },
  {
    id: 'tch-112',
    employee_id: 'TCH-202712',
    full_name: 'Sutapa Bhattacharya',
    designation: 'Faculty (Life Science)',
    subject: 'Science',
    staff_type: 'Teaching',
    qualification: 'M.Sc (Zoology), B.Ed',
    dob: '1990-12-30',
    gender: 'Female',
    blood_group: 'A+',
    mobile_no: '9830224466',
    email: 'sutapa.b@kalachandacademy.edu.in',
    guardian_name: 'Tapan Bhattacharya',
    father_name: 'Tapan Bhattacharya',
    address: 'Gazole Hospital Road, 732138',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop',
    joining_date: '2020-08-01'
  },
  {
    id: 'stf-101',
    employee_id: 'STF-202701',
    full_name: 'Prabir Kumar Roy',
    designation: 'Head Clerk & Office Superintendent',
    subject: 'Administration',
    staff_type: 'Non-Teaching',
    qualification: 'M.Com, PGDCA',
    dob: '1982-05-14',
    gender: 'Male',
    blood_group: 'O+',
    mobile_no: '9830114477',
    email: 'prabir.roy@kalachandacademy.edu.in',
    guardian_name: 'Manoranjan Roy',
    father_name: 'Manoranjan Roy',
    address: 'Gazole Station Road, Malda, 732138',
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop',
    joining_date: '2017-04-10'
  },
  {
    id: 'stf-102',
    employee_id: 'STF-202702',
    full_name: 'Madhumita Saha',
    designation: 'Chief Accountant & Bursar',
    subject: 'Accounts & Finance',
    staff_type: 'Non-Teaching',
    qualification: 'B.Com (Hons), Tally Prime Certified',
    dob: '1987-08-22',
    gender: 'Female',
    blood_group: 'B+',
    mobile_no: '9830225588',
    email: 'accounts@kalachandacademy.edu.in',
    guardian_name: 'Dipak Saha',
    father_name: 'Dipak Saha',
    address: 'English Bazar, Malda, 732101',
    photo: 'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=300&h=300&fit=crop',
    joining_date: '2018-09-01'
  },
  {
    id: 'stf-103',
    employee_id: 'STF-202703',
    full_name: 'Tapas Kumar Das',
    designation: 'Head Librarian & Archivist',
    subject: 'Library & Archives',
    staff_type: 'Non-Teaching',
    qualification: 'M.Lib.I.Sc',
    dob: '1984-03-11',
    gender: 'Male',
    blood_group: 'A+',
    mobile_no: '9830336699',
    email: 'library@kalachandacademy.edu.in',
    guardian_name: 'Nabin Chandra Das',
    father_name: 'Nabin Chandra Das',
    address: 'Karchadanga, Gazole, 732138',
    photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&h=300&fit=crop',
    joining_date: '2019-03-15'
  },
  {
    id: 'stf-104',
    employee_id: 'STF-202704',
    full_name: 'Bikash Karmakar',
    designation: 'Senior Science & ICT Lab Assistant',
    subject: 'Science & ICT Labs',
    staff_type: 'Non-Teaching',
    qualification: 'B.Sc (Physics), Hardware Diploma',
    dob: '1993-09-08',
    gender: 'Male',
    blood_group: 'AB+',
    mobile_no: '9830447700',
    email: 'lab@kalachandacademy.edu.in',
    guardian_name: 'Ashok Karmakar',
    father_name: 'Ashok Karmakar',
    address: 'Alampur, Gazole, 732138',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop',
    joining_date: '2020-11-01'
  },
  {
    id: 'stf-105',
    employee_id: 'STF-202705',
    full_name: 'Niranjan Murmu',
    designation: 'Campus Caretaker & Transport Coordinator',
    subject: 'Logistics & Facilities',
    staff_type: 'Non-Teaching',
    qualification: 'Higher Secondary (H.S)',
    dob: '1986-11-17',
    gender: 'Male',
    blood_group: 'O+',
    mobile_no: '9830558811',
    email: 'transport@kalachandacademy.edu.in',
    guardian_name: 'Mongal Murmu',
    father_name: 'Mongal Murmu',
    address: 'Karchadanga, Gazole, 732138',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&h=300&fit=crop',
    joining_date: '2017-07-01'
  }
];
