import React from 'react';

export default function CourseEditorSidebar({
    isOpen,
    onClose,
    tabs,
    currentTab,
    onTabClick,
    onSave,
    isSaving,
}) {
    return (
        <>
            <div 
                className={`fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            ></div>

            {/* Sidebar */}
            <div className={`fixed top-0 right-0 h-full w-72 bg-white shadow-lg z-50 transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="p-4 border-b">
                    <h2 className="text-xl font-bold">إدارة الكورس</h2>
                </div>
                <nav className="flex-grow p-4">
                    <ul>
                        {tabs.map(tab => (
                            <li key={tab.key}>
                                <a
                                    href="#"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        onTabClick(tab.key);
                                        onClose();
                                    }}
                                    className={`block w-full text-right px-4 py-3 rounded-md text-lg ${currentTab === tab.key ? 'bg-blue-100 text-blue-700 font-bold' : 'hover:bg-gray-100'}`}
                                >
                                    {tab.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
                <div className="p-4 border-t">
                    <button 
                        onClick={onSave} 
                        disabled={isSaving}
                        className="w-full btn-primary bg-green-600 hover:bg-green-700"
                    >
                        {isSaving ? 'جاري الحفظ...' : 'حفظ كل التغييرات'}
                    </button>
                </div>
            </div>
        </>
    );
}