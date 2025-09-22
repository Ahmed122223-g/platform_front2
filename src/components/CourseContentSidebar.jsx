import React from 'react';

export default function CourseContentSidebar({
    isOpen,
    onClose,
    tabs,
    currentTab,
    onTabClick,
}) {
    const renderTabButton = (tab) => (
        <li key={tab.key}>
            <a
                href="#"
                onClick={(e) => {
                    e.preventDefault();
                    if (!tab.disabled) {
                        onTabClick(tab.key);
                        if (isOpen) onClose();
                    }
                }}
                className={`block w-full text-right px-4 py-3 rounded-md text-lg transition-colors ${tab.disabled ? 'text-gray-400 cursor-not-allowed' : 'hover:bg-gray-100'} ${currentTab === tab.key ? 'bg-blue-100 text-blue-700 font-bold' : ''}`}
            >
                {tab.label} {tab.disabled ? '🔒' : ''}
            </a>
        </li>
    );

    return (
        <>
            {/* Overlay for mobile (hidden on desktop) */}
            <div 
                className={`fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300 md:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            ></div>

            {/* Sidebar content - unified for both mobile and desktop */}
            <aside className={`
                fixed top-0 right-0 h-full w-72 bg-white shadow-lg z-50 transform transition-transform duration-300 
                md:relative md:translate-x-0 md:h-auto md:w-1/4 md:p-4 md:border md:rounded-lg md:bg-white md:shadow-sm md:block
                ${isOpen ? 'translate-x-0' : 'translate-x-full'}
            `}>
                <div className="p-4 border-b md:hidden">
                    <h2 className="text-xl font-bold">أقسام الكورس</h2>
                </div>
                <div className="p-4 md:p-0">
                    <nav>
                        <ul>{tabs.map(renderTabButton)}</ul>
                    </nav>
                </div>
            </aside>
        </>
    );
}