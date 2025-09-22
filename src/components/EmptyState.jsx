// src/components/EmptyState.jsx
import React from 'react';

const ICONS = {
    courses: '📚',
    content: '📄',
    default: '🤷‍♂️'
};

export default function EmptyState({ icon, title, message, actionText, onAction }) {
    const displayIcon = ICONS[icon] || ICONS.default;

    return (
        <div className="text-center py-16 px-6 bg-gray-50 rounded-lg border-2 border-dashed">
            <div className="text-6xl mb-4">{displayIcon}</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">{title}</h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">{message}</p>
            
            {actionText && onAction && (
                <button onClick={onAction} className="btn-primary">
                    {actionText}
                </button>
            )}
        </div>
    );
}