// src/components/CourseDetailsModal.jsx
import React from 'react';

export default function CourseDetailsModal({ course, onClose, onPayment }) {
  if (!course) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 max-w-lg w-full">
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h2 className="text-2xl font-bold">{course.title}</h2>
          <button onClick={onClose} className="text-2xl font-bold">&times;</button>
        </div>
        
        <p className="text-gray-600 mb-6">{course.description}</p>

        <div className="grid grid-cols-2 gap-4 text-center mb-6">
          <div className="bg-gray-100 p-3 rounded-lg">
            <p className="font-bold text-xl">{course.videos?.length || 0}</p>
            <p className="text-sm text-gray-500">فيديو</p>
          </div>
          <div className="bg-gray-100 p-3 rounded-lg">
            <p className="font-bold text-xl">{course.files?.length || 0}</p>
            <p className="text-sm text-gray-500">ملف</p>
          </div>
          <div className="bg-gray-100 p-3 rounded-lg">
            <p className="font-bold text-xl">{course.assignments?.length || 0}</p>
            <p className="text-sm text-gray-500">واجب</p>
          </div>
          <div className="bg-gray-100 p-3 rounded-lg">
            <p className="font-bold text-xl">{course.exams?.length || 0}</p>
            <p className="text-sm text-gray-500">امتحان</p>
          </div>
        </div>

        <div className="border-t pt-4 mt-4">
            <p className="text-center text-lg mb-4">اختر طريقة الدفع للاشتراك</p>
            <div className="flex flex-col sm:flex-row gap-4">
                <button onClick={() => onPayment(course.id, 'paypal')} className="flex-1 btn-primary">
                    الدفع عبر PayPal
                </button>
            </div>
        </div>
      </div>
    </div>
  );
}
