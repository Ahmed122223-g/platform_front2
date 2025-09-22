import React, { useState } from 'react';
import { createExam, updateExam } from '../services/course.service';
import { useModal } from '../context/ModalContext';

export default function ExamBuilder({ course, setCourse }) {
    const { showModal } = useModal();
    const existingExam = course.exams && course.exams.length > 0 ? course.exams[0] : null;
    const [title, setTitle] = useState(existingExam ? existingExam.title : `امتحان ${course.title}`);
    const [questions, setQuestions] = useState(existingExam ? existingExam.questions : []);
    const [currentQuestion, setCurrentQuestion] = useState({ question: '', options: ['', '', '', ''], correctAnswer: 0, explanation: '' });
    const [editingIndex, setEditingIndex] = useState(null);
    const [loading, setLoading] = useState(false);
    const [duration, setDuration] = useState(existingExam ? existingExam.duration / 60 : 60);

    const handleQuestionInputChange = (e) => {
        setCurrentQuestion({ ...currentQuestion, [e.target.name]: e.target.value });
    };

    const handleOptionChange = (index, value) => {
        const newOptions = [...currentQuestion.options];
        newOptions[index] = value;
        setCurrentQuestion({ ...currentQuestion, options: newOptions });
    };

    const handleAddOrUpdateQuestion = () => {
        if (!currentQuestion.question || currentQuestion.options.some(opt => !opt)) {
            showModal({
                type: 'error',
                title: 'بيانات غير مكتملة',
                message: 'يرجى ملء نص السؤال وكل الخيارات الأربعة.',
            });
            return;
        }
        const updatedQuestions = editingIndex !== null ? questions.map((q, i) => i === editingIndex ? currentQuestion : q) : [...questions, currentQuestion];
        setQuestions(updatedQuestions);
        resetForm();
    };

    const handleEditQuestion = (index) => {
        setEditingIndex(index);
        setCurrentQuestion(questions[index]);
    };

    const handleRemoveQuestion = (index) => {
        showModal({
            type: 'confirm',
            title: 'تأكيد الحذف',
            message: 'هل أنت متأكد من حذف هذا السؤال؟',
            onConfirm: () => {
                setQuestions(questions.filter((_, i) => i !== index));
            }
        });
    };
    
    const resetForm = () => {
        setCurrentQuestion({ question: '', options: ['', '', '', ''], correctAnswer: 0, explanation: '' });
        setEditingIndex(null);
    };

    const handleSaveExam = async () => {
        if (questions.length === 0) {
            showModal({
                type: 'error',
                title: 'لا توجد أسئلة',
                message: 'يجب إضافة سؤال واحد على الأقل قبل حفظ الامتحان.',
            });
            return;
        }

        setLoading(true);
        try {
            const examData = { title, questions, duration: duration * 60 }; 
            const savedExam = existingExam ? await updateExam(existingExam.id, examData) : await createExam(course.id, examData);
            setCourse({ ...course, exams: [savedExam] });
            showModal({
                type: 'success',
                title: 'نجاح',
                message: 'تم حفظ الامتحان بنجاح!',
            });
        } catch (error) {
            showModal({
                type: 'error',
                title: 'خطأ في الحفظ',
                message: error.message,
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h3 className="text-xl font-bold mb-4">بناء الامتحان</h3>
            <div className="space-y-4 mb-6 p-4 border rounded-lg bg-gray-50">
                <h4 className="font-bold">{editingIndex !== null ? `تعديل السؤال رقم ${editingIndex + 1}` : 'إضافة سؤال جديد'}</h4>
                
                <textarea 
                    name="question" 
                    placeholder="نص السؤال" 
                    value={currentQuestion.question} 
                    onChange={handleQuestionInputChange} 
                    className="input-field h-20" 
                />
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {currentQuestion.options.map((opt, i) => (
                        <input 
                            key={i} 
                            type="text" 
                            placeholder={`الخيار ${i + 1}`} 
                            value={opt} 
                            onChange={(e) => handleOptionChange(i, e.target.value)} 
                            className="input-field" 
                        />
                    ))}
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="flex items-center gap-2">
                        <label>الإجابة الصحيحة:</label>
                        <select 
                            name="correctAnswer" 
                            value={currentQuestion.correctAnswer} 
                            onChange={handleQuestionInputChange} 
                            className="input-field w-auto"
                        >
                            {currentQuestion.options.map((_, i) => (
                                <option key={i} value={i}>الخيار {i + 1}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-center gap-2">
                        <label>المدة (بالدقائق):</label>
                        <input 
                            type="number" 
                            value={duration} 
                            onChange={(e) => setDuration(e.target.value)} 
                            className="input-field w-24" 
                        />
                    </div>
                </div>
                
                <textarea 
                    name="explanation" 
                    placeholder="شرح الإجابة (اختياري)" 
                    value={currentQuestion.explanation} 
                    onChange={handleQuestionInputChange} 
                    className="input-field h-20" 
                />

                <div className="flex gap-2">
                    <button onClick={handleAddOrUpdateQuestion} className="btn-primary">{editingIndex !== null ? 'تحديث السؤال' : 'إضافة السؤال'}</button>
                    {editingIndex !== null && <button onClick={resetForm} className="px-4 py-2 bg-gray-300 rounded-lg">إلغاء التعديل</button>}
                </div>
            </div>
            
            <h4 className="font-bold mb-2">الأسئلة المضافة ({questions.length})</h4>
            <div className="space-y-2 mb-6">
                {questions.map((q, index) => (
                    <div key={index} className="border rounded-lg p-3 flex justify-between items-center bg-white">
                        <p className="flex-1">{index + 1}. {q.question}</p>
                        <div className="flex gap-2">
                            <button onClick={() => handleEditQuestion(index)} className="text-sm text-blue-500 hover:underline">تعديل</button>
                            <button onClick={() => handleRemoveQuestion(index)} className="text-sm text-red-500 hover:underline">حذف</button>
                        </div>
                    </div>
                ))}
                {questions.length === 0 && <p className="text-gray-500">لم يتم إضافة أسئلة بعد.</p>}
            </div>
            <div className="text-center border-t pt-6">
                <button onClick={handleSaveExam} className="btn-primary text-lg" disabled={loading || questions.length === 0}>{loading ? 'جاري الحفظ...' : 'حفظ الامتحان النهائي'}</button>
            </div>
        </div>
    );
}