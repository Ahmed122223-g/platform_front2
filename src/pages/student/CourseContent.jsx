import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCourseDetails } from '../../services/course.service';
import { saveWatchedVideo, getWatchedVideosByCourse } from '../../services/student.service';
import { getMySubmissionsInCourse, submitAssignment } from '../../services/assignment.service';
import { useModal } from '../../context/ModalContext';
import Header from '../../components/Header';
import VideoPlayer from '../../components/VideoPlayer';
import EmptyState from '../../components/EmptyState';
import MenuIcon from '../../components/MenuIcon';
import CourseContentSidebar from '../../components/CourseContentSidebar';
import { apiCall } from '../../services/api';
import { Browser } from '@capacitor/browser';

const AssignmentUploader = ({ assignmentId, onSubmitted, existingSubmission, submissionFeedback }) => {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const { showModal } = useModal();

    const handleSubmit = async () => {
        if (!file) return showModal({ type: 'error', title: 'خطأ', message: 'يرجى اختيار ملف أولاً.' });
        setLoading(true);
        try {
            await submitAssignment(assignmentId, file);
            showModal({ type: 'success', title: 'نجاح', message: 'تم تسليم واجبك بنجاح.' });
            onSubmitted();
        } catch (error) {
            showModal({ type: 'error', title: 'خطأ', message: error.message });
        } finally {
            setLoading(false);
        }
    };
    
    if (existingSubmission) {
        return (
            <div className="mt-2 p-3 bg-gray-50 rounded border">
                <p className="font-semibold">ملاحظات المعلم:</p>
                <p className="text-gray-600 whitespace-pre-wrap">{submissionFeedback || "لا توجد ملاحظات بعد."}</p>
            </div>
        );
    }
    
    return (
        <div className="mt-3 border-t pt-3 flex flex-col sm:flex-row gap-2 items-center">
            <input type="file" onChange={(e) => setFile(e.target.files[0])} className="input-field flex-grow text-sm" />
            <button onClick={handleSubmit} disabled={loading || !file} className="btn-primary w-full sm:w-auto">
                {loading ? 'جاري الرفع...' : 'تأكيد التسليم'}
            </button>
        </div>
    );
};


const LockedVideoOverlay = () => (
    <div className="absolute inset-0 bg-black bg-opacity-70 flex flex-col justify-center items-center text-white p-4 rounded-lg z-10">
        <span className="text-5xl mb-4" role="img" aria-label="lock">🔒</span>
        <h3 className="text-xl font-bold">محتوى مقفل</h3>
        <p className="text-center">يجب عليك مشاهدة الفيديو السابق أولاً لفتح هذا المحتوى.</p>
    </div>
);

export default function CourseContent() {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const { showModal } = useModal();
    const [course, setCourse] = useState(null);
    const [watchedVideos, setWatchedVideos] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentTab, setCurrentTab] = useState('videos');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const fetchData = useCallback(async () => {
        try {
            const [courseData, watchedData, submissionsData] = await Promise.all([
                getCourseDetails(courseId),
                getWatchedVideosByCourse(courseId),
                getMySubmissionsInCourse(courseId)
            ]);
            setCourse(courseData);
            setWatchedVideos(watchedData.map(v => v.video_id));
            setSubmissions(submissionsData);
        } catch (error) {
            console.error("Error fetching course content:", error);
            showModal({ type: 'error', title: 'خطأ', message: 'فشل في تحميل محتوى الكورس.' });
        } finally {
            setLoading(false);
        }
    }, [courseId, showModal]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleVideoEnd = useCallback((videoId) => {
        if (!watchedVideos.includes(videoId)) {
            saveWatchedVideo(videoId).catch(err => console.error("Failed to save watched video:", err));
            setWatchedVideos(prevWatchedVideos => [...prevWatchedVideos, videoId]);
        }
    }, [watchedVideos]);

    const handleFilePress = async (fileId) => {
        try {
            const response = await apiCall(`/content/${fileId}`);
            if (response && response.url) {
                await Browser.open({ url: response.url });
            } else {
                showModal({ type: 'error', title: 'خطأ', message: 'لم يتم استلام رابط صالح.' });
            }
        } catch (error) {
            showModal({ type: 'error', title: 'خطأ', message: `فشل في فتح الملف: ${error.message}` });
        }
    };
    
    if (loading) return <div>جاري التحميل...</div>;
    if (!course) return <div>لم يتم العثور على الكورس.</div>;

    const allVideosWatched = course.videos && course.videos.length > 0 && watchedVideos.length >= course.videos.length;

    const tabs = [
        { key: 'videos', label: 'الفيديوهات' },
        { key: 'files', label: 'الملفات' },
        { key: 'assignments', label: 'الواجبات' },
        { key: 'exams', label: 'الامتحان', disabled: !allVideosWatched }
    ];

    const renderContent = () => {
        switch (currentTab) {
            case 'videos':
                return course.videos.length > 0 ? (
                    course.videos.map((video, index) => {
                        const isUnlocked = index === 0 || watchedVideos.includes(course.videos[index - 1].id);
                        return (
                            <div key={video.id} className="mb-6">
                                <h3 className="font-bold text-xl mb-2 flex items-center gap-2">
                                    {video.title} 
                                    {watchedVideos.includes(video.id) && <span className="text-green-500 text-lg">✓</span>}
                                </h3>
                                <div className="relative">
                                    {isUnlocked ? (
                                        <VideoPlayer video={video} onVideoEnd={() => handleVideoEnd(video.id)} />
                                    ) : (
                                        <>
                                            <LockedVideoOverlay />
                                            <div className="w-full h-48 sm:h-72 md:h-96 bg-gray-200 rounded-lg flex items-center justify-center">
                                                <p className="text-gray-500">الفيديو التالي</p>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })
                ) : <EmptyState icon="content" title="لا توجد فيديوهات بعد" message="سيقوم المعلم بإضافة فيديوهات شرح قريباً." />;
            
            case 'files':
                return course.files.length > 0 ? (
                    course.files.map(file => (
                        <button key={file.id} onClick={() => handleFilePress(file.id)} className="block card mb-2 hover:bg-gray-50 transition-colors text-right w-full">
                            {file.title}
                        </button>
                    ))
                ) : <EmptyState icon="content" title="لا توجد ملفات بعد" message="سيقوم المعلم بإضافة ملفات ومذكرات قريباً." />;

            case 'assignments':
                return course.assignments.length > 0 ? (
                    course.assignments.map(assignment => {
                        const submission = submissions.find(s => s.assignment_id === assignment.id);
                        return (
                            <div key={assignment.id} className="card mb-3">
                                <div className="flex justify-between items-center">
                                    <button onClick={() => handleFilePress(assignment.id)} className="font-bold text-lg hover:text-blue-600 text-right">
                                        {assignment.title}
                                    </button>
                                    {submission && <span className="text-sm font-bold text-green-600">تم التسليم ✓</span>}
                                </div>
                                
                                {submission ? (
                                    <div className="mt-2 p-3 bg-gray-50 rounded border">
                                        <p className="font-semibold">ملاحظات المعلم:</p>
                                        <p className="text-gray-600 whitespace-pre-wrap">{submission.teacher_notes || "لا توجد ملاحظات بعد."}</p>
                                    </div>
                                ) : (
                                    <AssignmentUploader assignmentId={assignment.id} onSubmitted={fetchData} />
                                )}
                            </div>
                        );
                    })
                ) : <EmptyState icon="content" title="لا توجد واجبات حاليًا" message="تابع هذه الصفحة لمعرفة الواجبات الجديدة." />;            
            
            case 'exams':
                return allVideosWatched && course.exams.length > 0 ? (
                    <div className="text-center p-6">
                        <p className="mb-4 text-lg">أحسنت! لقد شاهدت كل الفيديوهات وأنت الآن جاهز لأداء الامتحان.</p>
                        <button onClick={() => navigate(`/course/${courseId}/exam`)} className="btn-primary text-lg px-8 py-3">
                            بدء الامتحان
                        </button>
                    </div>
                ) : <EmptyState icon="content" title="الامتحان غير متاح" message="يجب عليك مشاهدة كل فيديوهات الكورس أولاً لتتمكن من أداء الامتحان." />;
            default:
                return null;
        }
    };

    return (
        <div>
            <Header showBackButton title={course.title} />
            
            <main className="container mx-auto p-4">
                <div className="flex justify-end mb-4 md:hidden">
                    <MenuIcon onClick={() => setIsSidebarOpen(true)} />
                </div>
                
                <div className="flex flex-col md:flex-row gap-6">
                    <CourseContentSidebar
                        tabs={tabs}
                        currentTab={currentTab}
                        onTabClick={setCurrentTab}
                        isOpen={isSidebarOpen}
                        onClose={() => setIsSidebarOpen(false)}
                    />

                    <div className="flex-1 card">
                        {renderContent()}
                    </div>
                </div>
            </main>
        </div>
    );
}