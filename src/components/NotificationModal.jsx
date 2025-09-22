// src/components/NotificationModal.jsx
import React from 'react';
import { CheckCircleIcon, XCircleIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

const ICONS = {
    success: <CheckCircleIcon className="h-6 w-6 text-white" />,
    error: <XCircleIcon className="h-6 w-6 text-white" />,
    confirm: <InformationCircleIcon className="h-6 w-6 text-white" />,
    info: <InformationCircleIcon className="h-6 w-6 text-white" />,
};

const COLORS = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    confirm: 'bg-blue-500',
    info: 'bg-gray-500',
};

export default function NotificationModal({ isOpen, title, message, type, onClose, onConfirm }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-sm text-center shadow-xl">
                <div className={`mx-auto flex items-center justify-center h-12 w-12 rounded-full ${COLORS[type]}`}>
                    {ICONS[type]}
                </div>
                <h3 className="text-xl font-bold mt-4 mb-2">{title}</h3>
                <p className="text-[var(--text-secondary)] mb-6">{message}</p>
                
                <div className="flex gap-4 justify-center">
                    {type === 'confirm' ? (
                        <>
                            <button onClick={onClose} className="px-6 py-2 bg-gray-300 rounded-lg hover:bg-gray-400">
                                إلغاء
                            </button>
                            <button onClick={onConfirm} className={`px-6 py-2 text-white rounded-lg ${COLORS[type]}`}>
                                تأكيد
                            </button>
                        </>
                    ) : (
                        <button onClick={onClose} className={`w-full px-6 py-2 text-white rounded-lg ${COLORS[type]}`}>
                            حسنًا
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}