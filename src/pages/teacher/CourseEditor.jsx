import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { getCourseDetails, updateCourse, reorderContent, deleteContent, uploadContent } from '../../services/course.service.js';
import { DndContext, closestCenter } from '@dnd-kit/core';
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Header from '../../components/Header';
import ContentUploader from '../../components/ContentUploader';
import ExamBuilder from '../../components/ExamBuilder';
import { useModal } from '../../context/ModalContext';
import EmptyState from '../../components/EmptyState';
import MenuIcon from '../../components/MenuIcon';
import CourseEditorSidebar from '../../components/CourseEditorSidebar';

function EditContentForm({ item, onSave, onCancel }) {
    const [title, setTitle] = useState(item.title);
    const [description, setDescription] = useState(item.description);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(item.id, { title, description });
    };

    return (
        <form onSubmit={handleSubmit} className="mt-4 space-y-2">
            <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="العنوان "
                className="input-field"
                required
            />
            <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="الوصف (اختياري)"
                className="input-field h-16"
            />
            <div className="flex gap-2 justify-end">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-300 rounded-lg">إلغاء</button>
                <button type="submit" className="btn-primary">حفظ</button>
            </div>
        </form>
    );
}

function SortableItem({ id, title, handleRemoveItem, onEditItem }) {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };
    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners}
             className="border rounded-lg p-3 flex justify-between items-center bg-white shadow-sm cursor-grab active:cursor-grabbing">
            <p className="font-semibold">{title}</p>
            <div className="flex gap-2">
                <button onClick={() => onEditItem(id)} className="text-blue-500 hover:text-blue-700 font-medium">تعديل</button>
                <button onClick={() => handleRemoveItem(id)} className="text-red-500 hover:text-red-700 font-medium">حذف</button>
            </div>
        </div>
    );
}

export default function CourseEditor() {
    const { courseId } = useParams();
    const { showModal } = useModal();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [itemsToDelete, setItemsToDelete] = useState([]);
    const [currentTab, setCurrentTab] = useState('details');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    const fetchCourse = useCallback(() => {
        setLoading(true);
        getCourseDetails(courseId)
            .then(setCourse)
            .catch(err => showModal({ type: 'error', title: 'خطأ', message: 'فشل في تحميل بيانات الكورس.' }))
            .finally(() => setLoading(false));
    }, [courseId, showModal]);

    useEffect(() => {
        fetchCourse();
    }, [fetchCourse]);

    const handleAddItem = (newItem) => {
        setCourse(prev => ({ ...prev, [currentTab]: [...(prev[currentTab] || []), newItem] }));
    };

    const handleRemoveItem = (itemId) => {
        showModal({
            type: 'confirm',
            title: 'تأكيد الحذف',
            message: 'هل أنت متأكد من حذف هذا العنصر؟ سيتم حذفه نهائيًا عند الحفظ.',
            onConfirm: () => {
                const item = course[currentTab].find(i => i.id === itemId);
                if (item && !item.isNew) {
                    setItemsToDelete(prev => [...prev, itemId]);
                }
                const updatedList = course[currentTab].filter(i => i.id !== itemId);
                setCourse(prev => ({ ...prev, [currentTab]: updatedList }));
            }
        });
    };

    const handleEditItem = (itemId) => {
        const item = course[currentTab].find(i => i.id === itemId);
        if (item) {
            setEditingItem(item);
        }
    };
    
    const handleSaveEdit = async (itemId, updatedData) => {
        try {
            await updateContent(itemId, updatedData);
            setCourse(prev => {
                const updatedList = prev[currentTab].map(item => item.id === itemId ? { ...item, ...updatedData } : item);
                return { ...prev, [currentTab]: updatedList };
            });
            showModal({ type: 'success', title: 'نجاح', message: 'تم تحديث العنصر بنجاح!' });
        } catch (error) {
            showModal({ type: 'error', title: 'خطأ', message: error.message });
        } finally {
            setEditingItem(null);
        }
    };
    
    const handleDragEnd = (event) => {
        const { active, over } = event;
        if (active.id && over && active.id !== over.id) {
            const items = course[currentTab];
            const oldIndex = items.findIndex(item => item.id === active.id);
            const newIndex = items.findIndex(item => item.id === over.id);
            const reorderedItems = arrayMove(items, oldIndex, newIndex);
            setCourse(prev => ({ ...prev, [currentTab]: reorderedItems }));
        }
    };
    
    const handleSaveAllChanges = async () => {
        setIsSaving(true);
        showModal({ type: 'info', title: 'جاري الحفظ', message: 'يتم حفظ كل التغييرات، يرجى الانتظار...' });

        try {
            if (itemsToDelete.length > 0) {
                await Promise.all(itemsToDelete.map(id => deleteContent(id)));
                setItemsToDelete([]);
            }

            const allContentTypes = ['videos', 'files', 'assignments'];
            let finalContentList = [];

            for (const type of allContentTypes) {
                const items = course[type] || [];
                
                const newItems = items.filter(item => item.isNew);
                const existingItems = items.filter(item => !item.isNew);

                const uploadPromises = newItems.map(item => 
                    uploadContent(courseId, type, item.title, item.description, item.file)
                );
                const uploadedItems = await Promise.all(uploadPromises);
                
                finalContentList.push(...existingItems, ...uploadedItems);
            }

            const orderedIds = finalContentList.map(item => item.id);
            if (orderedIds.length > 0) {
                await reorderContent(orderedIds);
            }

            showModal({ type: 'success', title: 'نجاح', message: 'تم حفظ كل التغييرات بنجاح!' });
        } catch (error) {
            showModal({ type: 'error', title: 'فشل الحفظ', message: error.message });
        } finally {
            setIsSaving(false);
            fetchCourse(); 
        }
    };
    
    const handleDetailChange = (e) => {
        setCourse(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const confirmAndSaveChanges = async () => {
       try {
            await updateCourse(courseId, {
                title: course.title,
                description: course.description,
                price: parseFloat(course.price),
                grade: course.grade,
            });
            showModal({ type: 'success', title: 'نجاح', message: 'تم حفظ التعديلات بنجاح!' });
        } catch (error) {
            showModal({ type: 'error', title: 'خطأ في الحفظ', message: `فشل الحفظ: ${error.message}` });
        }
    };

    const renderContent = () => {
        const contentType = currentTab;
        const contentItems = course ? course[contentType] || [] : [];
        
        if (editingItem) {
            return <EditContentForm item={editingItem} onSave={handleSaveEdit} onCancel={() => setEditingItem(null)} />;
        }

        if (['videos', 'files', 'assignments'].includes(contentType)) {
            return (
                <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <ContentUploader 
                        contentType={contentType} 
                        onAddItem={handleAddItem}
                    />
                    <h4 className="font-bold mb-2 mt-8 border-t pt-4">المحتوى المضاف ({contentItems.length})</h4>
                    <p className="text-sm text-gray-500 mb-4">اسحب وأفلت العناصر لإعادة ترتيبها.</p>
                    
                    {contentItems.length > 0 ? (
                        <SortableContext items={contentItems} strategy={verticalListSortingStrategy}>
                            <div className="space-y-2">
                                {contentItems.map(item => (
                                    <SortableItem 
                                        key={item.id} 
                                        id={item.id} 
                                        title={item.title}
                                        handleRemoveItem={() => handleRemoveItem(item.id)}
                                        onEditItem={handleEditItem}
                                    />
                                ))}
                            </div>
                        </SortableContext>
                    ) : (
                        <EmptyState 
                            icon="content" 
                            title="لا يوجد محتوى بعد" 
                            message="استخدم النموذج أعلاه لإضافة أول عنصر لهذا القسم."
                        />
                    )}
                </DndContext>
            );
        }
        
        if (currentTab === 'exams') {
            return <ExamBuilder course={course} setCourse={setCourse} />;
        }
        
        if (currentTab === 'details') {
            return (
                <div className="space-y-4">
                    <h3 className="text-xl font-bold">تفاصيل الكورس الأساسية</h3>
                    <div>
                        <label className="font-semibold">عنوان الكورس</label>
                        <input name="title" value={course.title} onChange={handleDetailChange} className="input-field mt-1" />
                    </div>
                    <div>
                        <label className="font-semibold">وصف الكورس</label>
                        <textarea name="description" value={course.description} onChange={handleDetailChange} className="input-field h-24 mt-1" />
                    </div>
                    <div>
                        <label className="font-semibold">السعر</label>
                        <input name="price" type="number" value={course.price} onChange={handleDetailChange} className="input-field mt-1" />
                    </div>
                    <div className="text-right">
                        <button onClick={confirmAndSaveChanges} className="btn-primary">
                            حفظ التعديلات
                        </button>
                    </div>
                </div>
            );
        }
        
        return null;
    };

    if (loading) return <div>جاري التحميل...</div>;
    if (!course) return <div>لم يتم العثور على الكورس.</div>;
    
    const tabs = [
        { key: 'details', label: 'تفاصيل الكورس' },
        { key: 'videos', label: 'الفيديوهات' },
        { key: 'files', label: 'الملفات' },
        { key: 'assignments', label: 'الواجبات' },
        { key: 'exams', label: 'الامتحانات' }
    ];

    return (
        <div>
            <Header showBackButton title={`تعديل: ${course.title}`} />

            <CourseEditorSidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
                tabs={tabs}
                currentTab={currentTab}
                onTabClick={setCurrentTab}
                onSave={handleSaveAllChanges}
                isSaving={isSaving}
            />
            
            <main className="container mx-auto p-4">
                <div className="flex justify-end mb-4 md:hidden">
                    <MenuIcon onClick={() => setIsSidebarOpen(true)} />
                </div>
                
                <div className="flex gap-6">
                    <aside className="hidden md:block w-1/4">
                        <nav>
                            <ul>
                                {tabs.map(tab => (
                                    <li key={tab.key}>
                                        <a href="#" onClick={(e) => { e.preventDefault(); setCurrentTab(tab.key); }}
                                            className={`block w-full text-right px-4 py-3 rounded-md ${currentTab === tab.key ? 'bg-blue-100 text-blue-700 font-bold' : 'hover:bg-gray-100'}`}
                                        >
                                            {tab.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                            <button 
                                onClick={handleSaveAllChanges} 
                                disabled={isSaving}
                                className="w-full mt-6 btn-primary bg-green-600 hover:bg-green-700"
                            >
                                {isSaving ? 'جاري الحفظ...' : 'حفظ كل التغييرات'}
                            </button>
                        </nav>
                    </aside>

                    <div className="flex-1 card">
                        {renderContent()}
                    </div>
                </div>
            </main>
        </div>
    );
}