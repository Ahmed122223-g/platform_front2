import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCourseDetails } from '../../services/course.service';
import Header from '../../components/Header';

export default function CourseDetails() {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const courseData = await getCourseDetails(courseId);
                setCourse(courseData);
            } catch (error) {
                console.error("Error fetching course details:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [courseId]);

    if (loading) return <div>جاري التحميل...</div>;
    if (!course) return <div>لم يتم العثور على الكورس.</div>;

    const handleAction = () => {
        if (course.is_enrolled) {
            navigate(`/course/${courseId}/content`);
        } else {
            navigate(`/payment/${courseId}`);
        }
    };

    return (
        <div>
            <Header showBackButton title="تفاصيل الكورس" />
            <main className="container mx-auto p-4 card">
                <h1 className="text-2xl sm:text-3xl font-bold mb-4">{course.title}</h1>
                <p className="text-gray-600 mb-4">{course.description}</p>
                <p className="text-xl sm:text-2xl font-bold mb-4">{course.price} ريال</p>
                <button onClick={handleAction} className="btn-primary w-full">
                    {course.is_enrolled ? 'دخول الكورس' : 'الاشتراك الآن'}
                </button>
            </main>
        </div>
    );
}