import React, { useState } from 'react';
import { useModal } from '../context/ModalContext';
import { v4 as uuidv4 } from 'uuid'; 

export default function ContentUploader({ contentType, onAddItem }) {
    const { showModal } = useModal();
    const [newItem, setNewItem] = useState({ title: '', description: '', file: null });

    const config = {
        videos: { title: "الفيديوهات", buttonText: "إضافة الفيديو للقائمة", fileAccept: "video/*" },
        files: { title: "الملفات", buttonText: "إضافة الملف للقائمة", fileAccept: ".pdf,.doc,.docx" },
        assignments: { title: "الواجبات", buttonText: "إضافة الواجب للقائمة", fileAccept: ".pdf,.doc,.docx" }
    }[contentType];
    
    const handleAddItem = () => {
        if (!newItem.title || !newItem.file) {
            showModal({ type: 'error', title: 'بيانات ناقصة', message: 'يرجى ملء العنوان واختيار الملف.' });
            return;
        }

        const newContentItem = {
            id: `temp-${uuidv4()}`,
            title: newItem.title,
            description: newItem.description,
            file: newItem.file, 
            isNew: true, 
        };

        onAddItem(newContentItem); 
        setNewItem({ title: '', description: '', file: null });
    };

    return (
        <div>
            <h3 className="text-xl font-bold mb-4">إدارة {config.title}</h3>
            <div className="space-y-4 mb-6 border-b pb-6">
                <input 
                    type="text" 
                    placeholder={`العنوان ${config.title.slice(0, 0)}`} 
                    value={newItem.title} 
                    onChange={(e) => setNewItem({ ...newItem, title: e.target.value })} 
                    className="input-field"
                />
                <textarea 
                    placeholder="الوصف (اختياري)" 
                    value={newItem.description} 
                    onChange={(e) => setNewItem({ ...newItem, description: e.target.value })} 
                    className="input-field h-20"
                />
                <input 
                    type="file" 
                    key={newItem.file ? 'file-selected' : 'file-input'} 
                    accept={config.fileAccept} 
                    onChange={(e) => setNewItem({ ...newItem, file: e.target.files[0] })} 
                    className="input-field"
                />
                {newItem.file && <p className="mt-2 text-green-600">تم اختيار: {newItem.file.name}</p>}
                <button onClick={handleAddItem} className="btn-primary">
                    {config.buttonText}
                </button>
            </div>
        </div>
    );
}