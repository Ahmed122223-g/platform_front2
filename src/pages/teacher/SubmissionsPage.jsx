import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getSubmissionsForCourse, giveFeedback, getSubmissionUrl } from '../../services/assignment.service';
import Header from '../../components/Header';
import { useModal } from '../../context/ModalContext';

export default function SubmissionsPage() {
    const { courseId } = useParams();
    const { showModal } = useModal();
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [notes, setNotes] = useState({}); 

    const fetchSubmissions = () => {
        getSubmissionsForCourse(courseId)
            .then(setSubmissions)
            .finally(() => setLoading(false));
    };

    useEffect(fetchSubmissions, [courseId]);

    const handleViewFile = async (submissionId) => {
        try {
            const response = await getSubmissionUrl(submissionId);
            window.open(response.url, '_blank');
        } catch (error) {
            showModal({ type: 'error', title: 'خطأ', message: 'فشل في الحصول على رابط الملف.' });
        }
    };

    const handleFeedback = async (submissionId) => {
        const feedbackNotes = notes[submissionId];
        if (!feedbackNotes) return;
        try {
            await giveFeedback(submissionId, feedbackNotes);
            showModal({ type: 'success', title: 'نجاح', message: 'تم إرسال الملاحظات.' });
            fetchSubmissions(); 
        } catch (error) {
            showModal({ type: 'error', title: 'خطأ', message: error.message });
        }
    };

    if (loading) return <div>جاري تحميل الواجبات المسلمة...</div>;

    return (
        <div>
            <Header showBackButton title="مراجعة الواجبات" />
            <main className="container mx-auto p-4 sm:p-6">
                {submissions.length > 0 ? submissions.map(sub => (
                    <div key={sub.id} className="card mb-4">
                        <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-2">
                            <p className="font-bold text-lg">{sub.student.first_name} {sub.student.last_name}</p>
                            <p className="text-sm text-gray-500">
                                سلم بتاريخ: {new Date(sub.submitted_at).toLocaleDateString('ar-EG')}
                            </p>
                        </div>
                        <button onClick={() => handleViewFile(sub.id)} className="text-blue-600 hover:underline mb-3 text-right w-full">
                            عرض الملف المسلم
                        </button>
                        <div>
                            <textarea 
                                placeholder="اكتب ملاحظاتك هنا..."
                                className="input-field h-24"
                                defaultValue={sub.teacher_notes || ''}
                                onChange={(e) => setNotes({...notes, [sub.id]: e.target.value})}
                            ></textarea>
                            <button onClick={() => handleFeedback(sub.id)} className="btn-primary mt-2 w-full sm:w-auto">
                                إرسال الملاحظات
                            </button>
                        </div>
                    </div>
                )) : (
                    <div className="card text-center py-12">
                        <p className="text-gray-500">لا توجد واجبات مسلمة في هذا الكورس بعد.</p>
                    </div>
                )}
            </main>
        </div>
    );
}
