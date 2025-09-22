// src/components/ProtectionModal.jsx
import React from 'react';

export default function ProtectionModal({ title, message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 text-center">
        <h3 className="text-xl font-bold mb-2">{title}</h3>
        <p className="text-[var(--text-secondary)] mb-6">{message}</p>
        <div className="flex gap-4 justify-center">
          <button onClick={onCancel} className="px-6 py-2 bg-gray-300 rounded-lg">إلغاء</button>
          <button onClick={onConfirm} className="px-6 py-2 bg-red-500 text-white rounded-lg">تأكيد</button>
        </div>
      </div>
    </div>
  );
}

