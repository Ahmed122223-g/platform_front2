import React, { useState } from 'react';
import { createCourse } from '../services/course.service';
import { useModal } from '../context/ModalContext'; 

export default function CourseForm({ onCourseCreated, onCancel }) {
  const { showModal } = useModal(); 
  const [formData, setFormData] = useState({ title: '', description: '', price: '', grade: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const newCourse = await createCourse(formData);
      onCourseCreated(newCourse);
    } catch (error) {
      showModal({
        type: 'error',
        title: 'خطأ في إنشاء الكورس',
        message: error.message || 'حدث خطأ غير متوقع، يرجى المحاولة مرة أخرى.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full">
        <h2 className="text-xl sm:text-2xl font-bold mb-6">إضافة كورس جديد</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input name="title" placeholder="عنوان الكورس" onChange={handleInputChange} className="input-field" required />
          <textarea name="description" placeholder="وصف الكورس" onChange={handleInputChange} className="input-field h-24" required />
          <input name="price" type="number" placeholder="السعر" onChange={handleInputChange} className="input-field" required />
          <select name="grade" defaultValue="" onChange={handleInputChange} className="input-field" required>
            <option value="" disabled>اختر الفصل</option>
            <option value="الصف العاشر">الصف العاشر</option>
            <option value="الصف الحادي عشر">الصف الحادي عشر</option>
            <option value="الصف الثاني عشر">الصف الثاني عشر</option>
          </select>
          <div className="flex gap-4 justify-end">
            <button type="button" onClick={onCancel} className="px-6 py-2 bg-gray-300 rounded-lg">إلغاء</button>
            <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'جاري الإنشاء...' : 'إنشاء الكورس'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}