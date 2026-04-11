import React from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const Pagination = ({ page, pages, onPageChange }) => {
  if (pages <= 1) return null;

  const getPageNumbers = () => {
    const nums = [];
    const delta = 2;
    for (let i = Math.max(1, page - delta); i <= Math.min(pages, page + delta); i++) {
      nums.push(i);
    }
    return nums;
  };

  return (
    <div className="flex items-center justify-center gap-2 mt-10">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className="w-9 h-9 flex items-center justify-center rounded-full border border-gray-200 hover:border-rose-300 hover:text-rose-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <FiChevronLeft size={16} />
      </button>

      {page > 3 && (
        <>
          <button onClick={() => onPageChange(1)} className="w-9 h-9 flex items-center justify-center rounded-full text-sm hover:bg-rose-50 hover:text-rose-500">1</button>
          <span className="text-gray-400">…</span>
        </>
      )}

      {getPageNumbers().map(num => (
        <button
          key={num}
          onClick={() => onPageChange(num)}
          className={`w-9 h-9 flex items-center justify-center rounded-full text-sm font-medium transition-colors ${
            num === page
              ? 'bg-rose-500 text-white shadow-md shadow-rose-200'
              : 'hover:bg-rose-50 hover:text-rose-500 text-gray-600'
          }`}
        >
          {num}
        </button>
      ))}

      {page < pages - 2 && (
        <>
          <span className="text-gray-400">…</span>
          <button onClick={() => onPageChange(pages)} className="w-9 h-9 flex items-center justify-center rounded-full text-sm hover:bg-rose-50 hover:text-rose-500">{pages}</button>
        </>
      )}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === pages}
        className="w-9 h-9 flex items-center justify-center rounded-full border border-gray-200 hover:border-rose-300 hover:text-rose-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <FiChevronRight size={16} />
      </button>
    </div>
  );
};

export default Pagination;
