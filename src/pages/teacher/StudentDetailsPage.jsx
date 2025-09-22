import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getStudentDetails } from '../../services/teacher.service';
import Header from '../../components/Header';

export default function StudentDetailsPage() {
    const { studentId } = useParams();
    const [studentData, setStudentData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getStudentDetails(studentId)
            .then(setStudentData)
            .finally(() => setLoading(false));
    }, [studentId]);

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
    if (!studentData) return <div>لم يتم العثور على بيانات الطالب.</div>;

    return (
        <div>
            <Header showBackButton title={`تقرير: ${studentData.first_name}`} />
            <main className="container mx-auto p-4 sm:p-6">
                <div className="card mb-6">
                    <h2 className="text-xl font-bold">معلومات أساسية</h2>
                    <p><strong>البريد الإلكتروني:</strong> {studentData.email}</p>
                    <p><strong>الفصل الدراسي:</strong> {studentData.grade}</p>
                </div>

                {studentData.reports.map(report => (
                    <div key={report.course_id} className="card mb-6">
                        <h3 className="text-lg font-bold border-b pb-2 mb-3">تقرير كورس: {report.course_title}</h3>
                        
                        <div className="flex flex-col md:flex-row gap-6">
                            <div className="flex-1">
                                <h4 className="font-semibold mb-2">تقدم مشاهدة الفيديوهات</h4>
                                <ul className="list-disc pr-5">
                                    {report.video_progress.map(video => (
                                        <li key={video.title} className={video.watched ? 'text-green-600' : 'text-red-600'}>
                                            {video.watched ? '✓' : '✗'} {video.title}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="flex-1">
                                <h4 className="font-semibold mb-2">نتائج الامتحانات</h4>
                                {report.exam_results.length > 0 ? (
                                    <table className="w-full text-sm">
                                        <thead><tr className="bg-gray-100">
                                            <th className="p-2 text-right">الامتحان</th>
                                            <th className="p-2">النتيجة</th>
                                        </tr></thead>
                                        <tbody>
                                            {report.exam_results.map(result => (
                                                <tr key={result.exam_title}>
                                                    <td className="p-2">{result.exam_title}</td>
                                                    <td className={`p-2 text-center font-bold ${result.score >= 50 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {result.score}%
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : <p className="text-gray-500">لم يؤدِ الطالب أي امتحانات في هذا الكورس بعد.</p>}
                            </div>
                        </div>
                    </div>
                ))}
            </main>
        </div>
    );
}