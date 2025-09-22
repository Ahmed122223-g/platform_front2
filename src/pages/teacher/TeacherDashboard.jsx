import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { getAllCourses, deleteCourse } from '../../services/course.service.js';
import Header from '../../components/Header.jsx';
import CourseForm from '../../components/CourseForm.jsx';
import { useModal } from '../../context/ModalContext.jsx';
import EmptyState from '../../components/EmptyState';

export default function TeacherDashboard() {
  const { showModal } = useModal();
  const navigate = useNavigate();
  const { user: currentUser, logout } = useAuthStore();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchCourses = useCallback(async (teacherId) => {
    try {
      setLoading(true);
      setError(null);
      
      const gradeParam = selectedGrade === 'all' ? null : selectedGrade;
      const allCourses = await getAllCourses(gradeParam);
      
      const teacherCourses = allCourses.filter(c => c.teacher_id === teacherId);

      const filteredCourses = teacherCourses.filter(course =>
        searchTerm === '' || course.title.toLowerCase().includes(searchTerm.toLowerCase())
      );

      setCourses(filteredCourses);
    } catch (err) {
      console.error("Failed to fetch courses:", err);
      setError("فشل في تحميل الكورسات.");
    } finally {
      setLoading(false);
    }
  }, [selectedGrade, searchTerm]);

  useEffect(() => {
    if (currentUser && currentUser.user_type === 'teacher') {
      fetchCourses(currentUser.id);
    } else if (currentUser && currentUser.user_type !== 'teacher') {
      navigate('/login');
    }
  }, [currentUser, navigate, fetchCourses]);

  const confirmLogout = () => {
    showModal({
      type: 'confirm',
      title: 'تأكيد تسجيل الخروج',
      message: 'هل أنت متأكد من رغبتك في تسجيل الخروج؟',
      onConfirm: () => {
        logout();
        navigate('/login');
      }
    });
  };

  const handleCourseCreated = (newCourse) => {
    setCourses(prevCourses => [...prevCourses, newCourse]);
    setShowCourseForm(false);
  };

  const handleDelete = (courseId, courseTitle) => {
    showModal({
      type: 'confirm',
      title: 'تأكيد الحذف',
      message: `هل أنت متأكد من حذف كورس "${courseTitle}"؟ سيتم حذفه نهائيًا.`,
      onConfirm: async () => {
        try {
          await deleteCourse(courseId);
          setCourses(courses.filter(c => c.id !== courseId));
          showModal({
            type: 'success',
            title: 'نجاح',
            message: 'تم حذف الكورس بنجاح.',
          });
        } catch (err) {
          showModal({
            type: 'error',
            title: 'خطأ في الحذف',
            message: `فشل حذف الكورس: ${err.message}`,
          });
        }
      }
    });
  };

  const renderContent = () => {
    if (loading) {
      return <div className="text-center p-10">جاري تحميل بيانات المعلم...</div>;
    }
    if (error) {
      return <div className="text-center p-10 text-red-600 bg-red-50 rounded-lg">{error}</div>;
    }
    if (courses.length === 0) {
      return (
        <EmptyState
            icon="courses"
            title="لا توجد كورسات حتى الآن"
            message="يبدو أنك لم تقم بإضافة أي كورس بعد. ابدأ الآن بإضافة أول كورس لطلابك."
            actionText="إضافة أول كورس"
            onAction={() => setShowCourseForm(true)}
        />
      );
    }
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <div key={course.id} className="card flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-bold mb-2">{course.title}</h3>
              <p className="text-gray-600 text-sm mb-4">{course.description}</p>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => navigate(`/teacher/course/${course.id}/edit`)} 
                      className="flex-1 py-2 px-3 bg-blue-500 text-white rounded text-sm hover:bg-blue-600">
                تعديل المحتوى
              </button>
              <button onClick={() => navigate(`/teacher/course/${course.id}/submissions`)} className="flex-1 py-2 px-3 bg-yellow-500 text-white rounded text-sm hover:bg-yellow-600">
                مراجعة الواجبات
              </button>
              <button onClick={() => navigate(`/teacher/course/${course.id}/stats`)} className="flex-1 py-2 px-3 bg-green-500 text-white rounded text-sm hover:bg-green-600">إحصائيات</button>
              <button onClick={() => handleDelete(course.id, course.title)} className="flex-1 py-2 px-3 bg-red-500 text-white rounded text-sm hover:bg-red-600">حذف</button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (!currentUser) {
      return null;
  }

  return (
    <div className="min-h-screen">
      <Header title={`لوحة تحكم المعلم: ${currentUser.first_name}`} />
      <main className="container mx-auto p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
          <div className="flex flex-col gap-4 w-full">
            <div className="flex gap-2">
                <button 
                  onClick={() => setSelectedGrade('all')}
                  className={`py-2 px-4 rounded-lg ${selectedGrade === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                >
                    كل الكورسات
                </button>
                <button 
                  onClick={() => setSelectedGrade('الصف العاشر')}
                  className={`py-2 px-4 rounded-lg ${selectedGrade === 'الصف العاشر' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                >
                    الصف العاشر
                </button>
                <button 
                  onClick={() => setSelectedGrade('الصف الحادي عشر')}
                  className={`py-2 px-4 rounded-lg ${selectedGrade === 'الصف الحادي عشر' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                >
                    الصف الحادي عشر
                </button>
                <button 
                  onClick={() => setSelectedGrade('الصف الثاني عشر')}
                  className={`py-2 px-4 rounded-lg ${selectedGrade === 'الصف الثاني عشر' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                >
                    الصف الثاني عشر
                </button>
            </div>
            <input 
              type="text"
              placeholder="ابحث عن كورس بالاسم..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field w-full"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <button onClick={() => setShowCourseForm(true)} className="btn-primary ml-4">إضافة كورس</button>
            <button onClick={confirmLogout} className="py-2 px-4 bg-gray-200 text-gray-700 rounded hover:bg-gray-300">تسجيل الخروج</button>
          </div>
        </div>
        
        {renderContent()}

      </main>
      {showCourseForm && (
        <CourseForm
          onCourseCreated={handleCourseCreated}
          onCancel={() => setShowCourseForm(false)}
        />
      )}
    </div>
  );
}