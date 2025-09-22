import { apiCall } from './api.js';

// --- دوال الاشتراكات ---
export async function getMyEnrollments() {
    return apiCall('/enrollments/me');
}

export async function enrollInCourse(courseId) {
    return apiCall('/enrollments/', 'POST', { course_id: courseId });
}

export async function checkEnrollment(courseId) {
    const response = await apiCall(`/enrollments/${courseId}/is_enrolled`);
    return response.is_enrolled;
}

// --- دوال تتبع التقدم ---
export async function saveWatchedVideo(videoId) {
    return apiCall('/videos/watched', 'POST', { video_id: videoId });
}

export async function getWatchedVideosByCourse(courseId) {
    return apiCall(`/students/watched_videos/${courseId}`);
}

// --- دوال نتائج الامتحانات ---
export async function submitExamResult(examId, answers) { 
    return apiCall('/exams/submit', 'POST', { exam_id: examId, answers: answers }); 
}

export async function getLastExamResult(courseId) {
    return apiCall(`/students/last_exam_result/${courseId}`);
}

// --- دوال الإحصائيات (للمعلم) ---
export async function getCourseStats(courseId) {
    return apiCall(`/courses/${courseId}/stats`);
}
