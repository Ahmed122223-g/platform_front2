import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { getAllCourses, getCourseDetails } from '../../services/course.service.js'; 
import { getMyEnrollments } from '../../services/student.service.js';
import CourseDetailsModal from '../../components/CourseDetailsModal.jsx';
import Header from '../../components/Header.jsx';
import StudentNavigation from '../../components/StudentNavigation.jsx';
import CourseCard from '../../components/CourseCard.jsx';
import { useModal } from '../../context/ModalContext.jsx'; 
import CourseCardSkeleton from '../../components/CourseCardSkeleton';

export default function StudentDashboard() {
  const { showModal } = useModal(); 
  const navigate = useNavigate();
  const { user: currentUser, logout } = useAuthStore();
  const [currentView, setCurrentView] = useState('all-courses');
  const [allCourses, setAllCourses] = useState([]);
  const [myEnrollments, setMyEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState(''); 

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    
    const fetchData = async () => {
      try {
        setLoading(true);
        const [coursesData, enrollmentsData] = await Promise.all([
          getAllCourses(currentUser.grade),
          getMyEnrollments()
        ]);
        
        setAllCourses(coursesData);
        setMyEnrollments(enrollmentsData);

      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
        setError("فشل في تحميل البيانات. يرجى إعادة تحميل الصفحة.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [currentUser, navigate]);

  const handleShowDetails = async (courseId) => {
    setShowDetailsModal(true);
    setDetailsLoading(true);
    try {
      const courseDetails = await getCourseDetails(courseId);
      setSelectedCourse(courseDetails);
    } catch (err) {
      console.error(err);
      showModal({
        type: 'error',
        title: 'خطأ',
        message: 'فشل في جلب تفاصيل الكورس.',
      });
      setShowDetailsModal(false); 
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCloseDetails = () => {
    setShowDetailsModal(false);
    setSelectedCourse(null);
  };
  
  const handlePaymentNavigation = (courseId) => {
    navigate(`/payment/${courseId}`);
  };

  const handleLogout = () => {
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
  
  const enrolledCourseIds = myEnrollments.map(e => e.course_id);
  
  const filteredAllCourses = allCourses.filter(course =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredMyCourses = allCourses.filter(course =>
      enrolledCourseIds.includes(course.id) &&
      course.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderContent = () => {
    if (loading) {
      return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div className="h-8 bg-gray-300 rounded w-1/4 animate-pulse"></div>
                <div className="h-10 bg-gray-300 rounded w-1/3 animate-pulse"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6).keys()].map(i => <CourseCardSkeleton key={i} />)}
            </div>
        </div>
      );
    }
    if (error) return <div className="text-center p-10 text-red-600">{error}</div>;

    switch (currentView) {
      case 'all-courses':
        return (
          <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">كورسات {currentUser.grade}</h2>
                <input 
                    type="text"
                    placeholder="ابحث عن كورس بالاسم..."
                    className="input-field w-full max-w-xs"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            {filteredAllCourses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAllCourses.map((course) => (
                  <CourseCard 
                    key={course.id} 
                    course={course} 
                    isEnrolled={enrolledCourseIds.includes(course.id)}
                    onShowDetails={handleShowDetails}
                  />
                ))}
              </div>
            ) : <p>لا توجد كورسات تطابق بحثك.</p>}
          </div>
        );
      case 'my-courses':
        return (
          <div>
             <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">كورساتي</h2>
                <input 
                    type="text"
                    placeholder="ابحث في كورساتك..."
                    className="input-field w-full max-w-xs"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            {filteredMyCourses.length > 0 ? (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMyCourses.map((course) => (
                  <CourseCard 
                    key={course.id} 
                    course={course} 
                    isEnrolled={true} 
                  />
                ))}
              </div>
            ) : <p>لم تشترك في أي كورس يطابق بحثك.</p>}
          </div>
        );
      case 'profile':
        return (
            <div className="card max-w-md">
                <h2 className="text-2xl font-bold mb-6">الملف الشخصي</h2>
                <p><strong>الاسم:</strong> {currentUser.first_name} {currentUser.last_name}</p>
                <p><strong>البريد الإلكتروني:</strong> {currentUser.email}</p>
                <p><strong>الفصل الدراسي:</strong> {currentUser.grade}</p>
            </div>
        );
      default:
        return null;
    }
  };

  if (!currentUser) {
      return null;
  }

  return (
    <div className="min-h-screen">
      <Header title={`مرحباً ${currentUser.first_name}`} />
      <main className="container mx-auto p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
          <StudentNavigation currentView={currentView} onViewChange={setCurrentView} />
          <button onClick={handleLogout} className="w-full sm:w-auto btn-primary bg-red-600 hover:bg-red-700">
            تسجيل الخروج
          </button>

        </div>
        {renderContent()}
      </main>

      {showDetailsModal && (
        <CourseDetailsModal 
          course={detailsLoading ? { title: "جاري التحميل..." } : selectedCourse}
          onClose={handleCloseDetails}
          onPayment={handlePaymentNavigation}
        />
      )}
    </div>
  );
}