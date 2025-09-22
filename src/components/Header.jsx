import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Header({ showBackButton = false, title = "منصة التميز" }) {
  const navigate = useNavigate();

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
          {showBackButton && (
            <button
              onClick={() => navigate(-1)}
              className="text-blue-600 hover:opacity-70 text-sm sm:text-base flex-shrink-0"
            >
              رجوع
            </button>
          )}
          <h1 className="text-base sm:text-xl md:text-2xl font-bold text-blue-600 truncate">
            {title}
          </h1>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-sm sm:text-lg font-semibold text-gray-800 hidden sm:block">الكيمياء</span>
        </div>
      </div>
    </header>
  );
}