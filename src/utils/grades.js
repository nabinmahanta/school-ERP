export function calculateGrade(total) {
  if (total >= 91) return { grade: 'A1', gp: 10, color: 'bg-emerald-100 text-emerald-800' };
  if (total >= 81) return { grade: 'A2', gp: 9, color: 'bg-emerald-50 text-emerald-700' };
  if (total >= 71) return { grade: 'B1', gp: 8, color: 'bg-blue-100 text-blue-800' };
  if (total >= 61) return { grade: 'B2', gp: 7, color: 'bg-blue-50 text-blue-700' };
  if (total >= 51) return { grade: 'C1', gp: 6, color: 'bg-amber-100 text-amber-800' };
  if (total >= 41) return { grade: 'C2', gp: 5, color: 'bg-amber-50 text-amber-700' };
  if (total >= 33) return { grade: 'D', gp: 4, color: 'bg-orange-50 text-orange-700' };
  return { grade: 'E (Comp)', gp: 0, color: 'bg-rose-100 text-rose-700' };
}
