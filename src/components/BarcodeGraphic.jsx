import React from 'react';

// ISO/IEC 15417 Code 128 barcode patterns (widths of alternating bars and spaces)
const CODE128_PATTERNS = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
  '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
  '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
  '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
  '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
  '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
  '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
  '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
  '114131', '311141', '411131', '211412', '211214', '211232', '2331112'
];

/**
 * Encodes text into Code 128.
 * For numeric IDs (like registration numbers), it uses Code 128 Set C which compresses
 * 2 digits per character symbol. This drastically reduces the number of lines/bars (by ~40%),
 * making the barcode much cleaner, bolder, and easier to scan.
 */
function encodeCode128(rawText) {
  const text = String(rawText || '').trim();
  if (!text) return null;

  const isAllDigits = /^\d+$/.test(text);

  let startCode;
  const codes = [];

  if (isAllDigits) {
    // Code 128 Set C: 2 digits per symbol (minimizes number of bars)
    startCode = 105;
    let digits = text;
    if (digits.length % 2 !== 0) {
      digits = '0' + digits; // Ensure even number of digits
    }
    for (let i = 0; i < digits.length; i += 2) {
      codes.push(parseInt(digits.slice(i, i + 2), 10));
    }
  } else {
    // Code 128 Set B for alphanumeric strings
    startCode = 104;
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i) - 32;
      if (code >= 0 && code <= 95) {
        codes.push(code);
      }
    }
  }

  if (!codes.length) return null;

  // Calculate standard checksum: (startCode + sum(code_i * position)) % 103
  let sum = startCode;
  for (let i = 0; i < codes.length; i++) {
    sum += codes[i] * (i + 1);
  }
  const check = sum % 103;

  // Construct pattern sequence
  const fullPattern =
    CODE128_PATTERNS[startCode] +
    codes.map((c) => CODE128_PATTERNS[c]).join('') +
    CODE128_PATTERNS[check] +
    CODE128_PATTERNS[106];

  const quietModules = 10;
  let currentX = quietModules;
  const bars = [];

  for (let i = 0; i < fullPattern.length; i++) {
    const width = Number(fullPattern[i]);
    const isBar = i % 2 === 0;
    if (isBar) {
      bars.push({ x: currentX, w: width });
    }
    currentX += width;
  }

  const totalWidth = currentX + quietModules;
  return { bars, totalWidth };
}

export default function BarcodeGraphic({ value, height = 28, showText = true }) {
  const displayValue = String(value || '').trim();

  // ইউজার রিকুয়েস্ট অনুযায়ী: যেহেতু সব রেজিস্ট্রেশন নাম্বারে '2027' কমন,
  // বারকোডে শুধুমাত্র ইউনিক ৪ ডিজিট (যেমন: 1001) এনকোড করা হচ্ছে।
  // এতে দাগের সংখ্যা কমে মাত্র ১৬টি পরিচ্ছন্ন দাগে নেমে আসে, কিন্তু নিচে পুরো আইডি প্রিন্ট থাকে।
  const barcodeValue = (displayValue.startsWith('2027') && displayValue.length === 8)
    ? displayValue.slice(4)
    : displayValue;

  const encoded = encodeCode128(barcodeValue);

  if (!encoded) {
    return (
      <div className="flex flex-col items-center justify-center font-mono text-[9px] text-slate-400">
        No Barcode
      </div>
    );
  }

  const { bars, totalWidth } = encoded;

  return (
    <div className="flex flex-col items-center select-none font-mono bg-white px-1.5 py-0.5 rounded">
      <svg
        viewBox={`0 0 ${totalWidth} ${height}`}
        className="w-full h-auto max-h-7"
        style={{ minWidth: '60px', maxWidth: '95px' }}
        shapeRendering="crispEdges"
      >
        <rect width={totalWidth} height={height} fill="#ffffff" />
        {bars.map((bar, idx) => (
          <rect
            key={idx}
            x={bar.x}
            y={0}
            width={bar.w}
            height={height}
            fill="#000000"
          />
        ))}
      </svg>
      {showText && (
        <span className="text-[7.5px] font-bold text-slate-800 tracking-wider mt-0.5 font-mono">
          {displayValue}
        </span>
      )}
    </div>
  );
}
