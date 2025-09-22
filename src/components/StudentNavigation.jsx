// src/components/StudentNavigation.jsx
import React from 'react';

export default function StudentNavigation({ currentView, onViewChange }) {
  const navItems = [
    { id: 'all-courses', label: 'جميع الكورسات' },
    { id: 'my-courses', label: 'كورساتي' },
    { id: 'profile', label: 'الملف الشخصي' }
  ];

  return (
    <nav className="flex gap-4">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => onViewChange(item.id)}
          className={`px-4 py-2 rounded-lg ${currentView === item.id ? 'bg-[var(--primary-color)] text-white' : 'bg-white'}`}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
