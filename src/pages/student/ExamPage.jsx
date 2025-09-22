import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCourseDetails } from '../../services/course.service';
import { submitExamResult } from '../../services/student.service';
import Header from '../../components/Header';
import { useModal } from '../../context/ModalContext';

const ExamReview = ({ exam, result, courseId }) => {
    const navigate = useNavigate();
    return (
        <div>
            <Header showBackButton title="مراجعة الامتحان" />
            <div className="text-center card max-w-2xl mx-auto mt-10">
                <h1 className="text-2xl font-bold mb-4">نتيجتك النهائية</h1>
                <p className={`text-5xl font-bold my-4 ${result.score >= 50 ? 'text-green-500' : 'text-red-500'}`}>
                    {result.score}%
                </p>
                {result.score < 50 && <p className="text-gray-600 mb-6">يمكنك إعادة المحاولة لتحسين نتيجتك.</p>}
                <button onClick={() => navigate(`/course/${courseId}/content`)} className="btn-primary mb-10">
                    العودة للكورس
                </button>
                {exam.questions.map((q, index) => {
                    const studentAnswerIndex = result.student_answers[index];
                    const correctAnswerIndex = q.correctAnswer;
                    const isCorrect = studentAnswerIndex === correctAnswerIndex;

                    return (
                        <div key={index} className={`text-right border-t pt-4 mt-4 ${isCorrect ? 'border-green-200' : 'border-red-200'}`}>
                            <p className="font-bold text-lg mb-2">{index + 1}. {q.question}</p>
                            <p className={`p-2 rounded ${isCorrect ? 'bg-green-100' : 'bg-red-100'}`}>
                                إجابتك: {q.options[studentAnswerIndex]} {isCorrect ? '✅' : '❌'}
                            </p>
                            {!isCorrect && (
                                <p className="p-2 rounded bg-green-100 mt-2">
                                    الإجابة الصحيحة: {q.options[correctAnswerIndex]}
                                </p>
                            )}
                            {q.explanation && (
                                <p className="mt-2 text-sm text-gray-500 bg-gray-100 p-2 rounded">
                                    <strong>التوضيح:</strong> {q.explanation}
                                </p>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default function ExamPage() {
    const { courseId } = useParams();
    const { showModal } = useModal();
    const [exam, setExam] = useState(null);
    const [answers, setAnswers] = useState({});
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [timeLeft, setTimeLeft] = useState(null); 

    const handleSubmit = useCallback(async () => {
        if (!exam || result) return; 

        const finalAnswers = { ...answers };
        exam.questions.forEach((_, index) => {
            if (finalAnswers[index] === undefined) {
                finalAnswers[index] = -1; 
            }
        });
        
        try {
            const finalResult = await submitExamResult(exam.id, finalAnswers);
            setResult(finalResult);
        } catch (error) {
            showModal({
                type: 'error',
                title: 'خطأ',
                message: error.message || 'حدث خطأ أثناء تسليم النتيجة.'
            });
        }
    }, [exam, answers, result, showModal]);

    useEffect(() => {
        getCourseDetails(courseId)
            .then(data => {
                if (data.exams && data.exams.length > 0) {
                    const examData = data.exams[0];
                    setExam(examData);
                    setTimeLeft(examData.duration || 3600);
                }
            })
            .finally(() => setLoading(false));
    }, [courseId]);
    
    useEffect(() => {
        if (timeLeft === 0) {
            handleSubmit();
        }
        if (!timeLeft || result) return;

        const intervalId = setInterval(() => {
            setTimeLeft(prevTime => prevTime - 1);
        }, 1000);

        return () => clearInterval(intervalId);
    }, [timeLeft, result, handleSubmit]);

    useEffect(() => {
        const handleBeforeUnload = () => handleSubmit();
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [handleSubmit]);

    const handleAnswerChange = (qIndex, oIndex) => setAnswers(prev => ({ ...prev, [qIndex]: oIndex }));
    
    const confirmSubmit = () => {
        if (Object.keys(answers).length !== exam.questions.length) {
            showModal({
                type: 'confirm',
                title: 'أسئلة ناقصة',
                message: 'لم تقم بالإجابة على كل الأسئلة. هل تريد التسليم على أي حال؟',
                onConfirm: handleSubmit
            });
        } else {
            handleSubmit();
        }
    };
    
    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    if (loading) return <div>جاري تحميل الامتحان...</div>;
    if (!exam) return <div>لا يوجد امتحان متاح.</div>;
    if (result) return <ExamReview exam={exam} result={result} courseId={courseId} />;

    return (
        <div>
            {/* تم جعل الترويسة متجاوبة */}
            <Header showBackButton title={exam.title} />
            {timeLeft !== null && (
                <div className="sticky top-0 z-10 bg-blue-600 text-white text-center py-2 font-bold text-base sm:text-lg shadow-md">
                    الوقت المتبقي: {formatTime(timeLeft)}
                </div>
            )}
            <main className="container mx-auto p-4 sm:p-6 card">
                 {exam.questions.map((q, qIndex) => (
                    <div key={qIndex} className="mb-6 sm:mb-8 border-b pb-6">
                        <p className="font-bold text-base sm:text-lg mb-4">{qIndex + 1}. {q.question}</p>
                        <div className="space-y-3">
                            {q.options.map((option, oIndex) => (
                                <label key={oIndex} className={`block p-3 rounded-lg border-2 cursor-pointer ${answers[qIndex] === oIndex ? 'bg-blue-100 border-blue-500' : 'bg-gray-50 border-gray-200'}`}>
                                    <input type="radio" name={`question_${qIndex}`} className="hidden" onChange={() => handleAnswerChange(qIndex, oIndex)} />
                                    {option}
                                </label>
                            ))}
                        </div>
                    </div>
                ))}
                <button onClick={confirmSubmit} className="btn-primary w-full mt-6">تسليم الامتحان</button>
            </main>
        </div>
    );
}
