import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Upload } from 'lucide-react';
import LazyImage from './LazyImage.jsx';
import { SAMPLE_STUDENTS } from '../data/sampleStudents.js';
import { optimizeImageToWebP, formatBytes } from '../utils/imageOptimizer.js';

const PAGE_SIZE_OPTIONS = [20, 50];

export default function StudentGallery({ students = SAMPLE_STUDENTS, initialPageSize = 20 }) {
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [page, setPage] = useState(1);
  const [uploaded, setUploaded] = useState(null);
  const [status, setStatus] = useState('');
  const listTopRef = useRef(null);

  const totalPages = Math.max(1, Math.ceil(students.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  const visibleStudents = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return students.slice(start, start + pageSize);
  }, [students, currentPage, pageSize]);

  const rangeStart = (currentPage - 1) * pageSize + 1;
  const rangeEnd = Math.min(currentPage * pageSize, students.length);

  useEffect(() => {
    setPage(1);
  }, [pageSize]);

  const goToPage = (next) => {
    setPage(Math.min(Math.max(1, next), totalPages));
    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setStatus('Optimizing image…');
    try {
      const result = await optimizeImageToWebP(file, { maxDimension: 512, maxBytes: 100 * 1024 });
      setUploaded(result);
      setStatus(
        `${result.width}×${result.height}px · ${formatBytes(result.sizeBytes)} · ${result.isWebP ? 'WebP' : 'JPEG'} @ q${result.quality}`,
      );
    } catch (error) {
      setStatus(error.message || 'Upload failed.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {uploaded ? (
            <img
              src={uploaded.dataUrl}
              alt="Optimized upload preview"
              className="h-16 w-16 rounded-xl border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-[10px] font-bold text-slate-400">
              No photo
            </div>
          )}
          <div>
            <label className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100">
              <Upload className="h-3.5 w-3.5" /> Upload &amp; Optimize
              <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
            </label>
            <p className="mt-1 text-[10px] text-slate-400">
              Auto-converted to WebP, capped at 100&nbsp;KB. {status}
            </p>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-bold text-slate-600">
          Per page
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div ref={listTopRef} />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {visibleStudents.map((student) => (
          <div
            key={student.id}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <LazyImage src={student.image} alt={student.name} className="w-full" />
            <div className="p-3">
              <p className="truncate text-sm font-bold text-slate-900" title={student.name}>
                {student.name}
              </p>
              <p className="text-[11px] text-slate-400">ID #{String(student.id).padStart(4, '0')}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs font-bold text-slate-600 sm:flex-row">
        <span>
          Showing {rangeStart}–{rangeEnd} of {students.length} students
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" /> Prev
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
            <button
              key={pageNumber}
              type="button"
              onClick={() => goToPage(pageNumber)}
              className={`h-9 w-9 rounded-xl border text-xs font-bold transition ${
                pageNumber === currentPage
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              {pageNumber}
            </button>
          ))}

          <button
            type="button"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
