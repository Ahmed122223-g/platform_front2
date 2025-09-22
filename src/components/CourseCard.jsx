// src/components/CourseCard.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function CourseCard({ course, isEnrolled, onShowDetails }) {
  const navigate = useNavigate();

  const handleDetailsClick = (e) => {
    e.stopPropagation();
    onShowDetails(course.id);
  };

  const handleEnrollClick = (e) => {
    e.stopPropagation();
    onShowDetails(course.id);
  };
    
  if (isEnrolled) {
    return (
      <div className="card flex flex-col justify-between p-4 sm:p-6 cursor-pointer hover:shadow-xl transition-shadow" onClick={() => navigate(`/course/${course.id}/content`)}>
        <div>
          <h3 className="text-lg sm:text-xl font-bold mb-2">{course.title}</h3>
          <p className="text-gray-600 text-sm mb-4 line-clamp-3">{course.description}</p>
        </div>
        <button 
          className="w-full btn-primary mt-4"
        >
          دخول الكورس
        </button>
      </div>
    );
  }

  return (
    <div className="card p-4 sm:p-6 cursor-pointer hover:shadow-xl transition-shadow">
      <h3 className="text-lg sm:text-xl font-bold mb-2">{course.title}</h3>
      <p className="text-gray-600 text-sm mb-4 line-clamp-3">{course.description}</p>
      <div className="flex justify-between items-center text-sm text-gray-500 mb-4">
        <span>{course.grade}</span>
        <span className="font-bold text-base sm:text-lg text-blue-600">{course.price}$</span>
      </div>
      <div className="flex gap-2">
        <button onClick={handleDetailsClick} className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg text-sm sm:text-base">تفاصيل</button>
        <button onClick={handleEnrollClick} className="flex-1 btn-primary text-sm sm:text-base">اشتراك</button>
      </div>
    </div>
  );
}