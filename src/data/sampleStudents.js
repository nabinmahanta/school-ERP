const NAMES = [
  'Aarav Sharma', 'Priya Verma', 'Vivaan Gupta', 'Ananya Singh', 'Aditya Mehta',
  'Diya Patel', 'Arjun Nair', 'Ishita Reddy', 'Kabir Khan', 'Saanvi Joshi',
  'Reyansh Rao', 'Aadhya Iyer', 'Vihaan Kapoor', 'Myra Chauhan', 'Krishna Das',
  'Anika Bose', 'Ayaan Malhotra', 'Navya Pillai', 'Ishaan Bhatt', 'Riya Menon',
  'Shaurya Desai', 'Pari Saxena', 'Atharv Yadav', 'Kiara Trivedi', 'Rudra Mishra',
  'Aarohi Pandey', 'Yuvan Agarwal', 'Sara Fernandes', 'Dhruv Kulkarni', 'Aditi Ghosh',
  'Advait Sinha', 'Avni Bansal', 'Pranav Hegde', 'Zoya Ansari', 'Ved Chopra',
  'Nitara Solanki', 'Aryan Rathore', 'Meera Shetty', 'Om Prakash', 'Tara Kaul',
  'Rian Dutta', 'Anvi Kohli', 'Veer Prasad', 'Aisha Lal', 'Kian Sood',
  'Ira Ganguly', 'Samar Bedi', 'Ruhi Mahajan', 'Neel Varma', 'Mishka Rana',
  'Dev Ahuja', 'Nitya Sengupta', 'Rehan Qureshi', 'Lavanya Naidu', 'Viraj Thakur',
  'Aadya Balan', 'Hriday Menon',
];

export const SAMPLE_STUDENTS = NAMES.map((name, index) => ({
  id: index + 1,
  name,
  // picsum serves optimized WebP images at the requested size (300x300).
  image: `https://picsum.photos/seed/edusphere-${index + 1}/300/300.webp`,
}));
