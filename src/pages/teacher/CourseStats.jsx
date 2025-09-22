import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getCourseStats } from '../../services/student.service.js';
import { getCourseDetails } from '../../services/course.service.js';
import Header from '../../components/Header.jsx';
import StatCard from '../../components/StatCard.jsx';
import { Link } from 'react-router-dom';

export default function CourseStats() {
  const { courseId } = useParams();
  const [stats, setStats] = useState(null);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [courseData, statsData] = await Promise.all([
          getCourseDetails(courseId),
          getCourseStats(courseId)
        ]);
        setCourse(courseData);
        setStats(statsData);
      } catch (err) {
        console.error("Failed to fetch course stats:", err);
        setError("فشل في تحميل الإحصائيات. تأكد من أن خادم الباك إند يعمل.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [courseId]);

  if (loading) {
    return (
      <>
        <Header showBackButton={true} title="جاري تحميل الإحصائيات..." />
        <div className="text-center p-10">جاري التحميل...</div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header showBackButton={true} title="خطأ" />
        <div className="text-center p-10 text-red-600 bg-red-50 rounded-lg m-4">{error}</div>
      </>
    );
  }

  if (!stats || !course) {
    return (
      <>
        <Header showBackButton={true} title="لا توجد بيانات" />
        <div className="text-center p-10">لم يتم العثور على بيانات لهذا الكورس.</div>
      </>
    );
  }

  return (
    <div className="min-h-screen">
      <Header showBackButton={true} title={`إحصائيات: ${course.title}`} />
      <main className="container mx-auto p-4 sm:p-6">
        {/* بطاقات الإحصائيات - متجاوبة */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-8">
          <StatCard title="إجمالي الطلاب" value={stats.total_students} />
          <StatCard title="متوسط التقدم" value={`${stats.average_progress}%`} />
          <StatCard title="متوسط الدرجات" value={`${stats.average_score}%`} />
        </div>
        <div className="card">
          <h3 className="text-xl font-bold mb-4">تفاصيل أداء الطلاب</h3>
          <div className="hidden md:block">
            <table className="w-full text-right">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-3 text-sm font-semibold tracking-wide">اسم الطالب</th>
                  <th className="p-3 text-sm font-semibold tracking-wide">تقدم مشاهدة الفيديوهات</th>
                  <th className="p-3 text-sm font-semibold tracking-wide">آخر درجة امتحان</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats.enrollments.map((enrollment) => (
                  <tr key={enrollment.student_id}>
                    <td className="p-3">
                      <Link to={`/teacher/student/${enrollment.student_id}`} className="text-blue-600 hover:underline font-semibold">
                        {enrollment.student_name}
                      </Link>
                    </td>
                    <td className="p-3">
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div 
                          className="bg-blue-600 h-2.5 rounded-full" 
                          style={{ width: `${enrollment.progress}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-500">{enrollment.progress}%</span>
                    </td>
                    <td className="p-3 font-semibold">
                        {enrollment.exam_scores && enrollment.exam_scores.length > 0 
                        ? enrollment.exam_scores.join('%, ') + '%'
                        : 'لم يؤدِ الامتحان'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="block md:hidden">
            {stats.enrollments.map((enrollment) => (
              <div key={enrollment.student_id} className="border rounded-lg p-4 mb-3">
                <Link to={`/teacher/student/${enrollment.student_id}`} className="text-blue-600 font-semibold text-lg">
                  {enrollment.student_name}
                </Link>
                <div className="mt-2 pt-2 border-t">
                  <p><strong>التقدم:</strong> {enrollment.progress}%</p>
                  <p><strong>الدرجات:</strong> {enrollment.exam_scores.length > 0 ? enrollment.exam_scores.join('%, ') + '%' : 'لم يؤدِ الامتحان'}</p>
                </div>
              </div>
            ))}
          </div>

          {stats.enrollments.length === 0 && (
              <p className="text-center text-gray-500 py-8">لا يوجد طلاب مشتركين في هذا الكورس حتى الآن.</p>
            )}
        </div>
      </main>
    </div>
  );
}