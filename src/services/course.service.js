import { apiCall } from './api.js';

export async function getAllCourses(grade = null) {
    let endpoint = '/courses/';
    if (grade) {
        endpoint += `?grade=${encodeURIComponent(grade)}`;
    }
    return apiCall(endpoint);
}

export async function reorderContent(orderedIds) {
    return apiCall('/content/reorder', 'POST', { ordered_ids: orderedIds });
}

export async function getCourseDetails(courseId) {
    return apiCall(`/courses/${courseId}/details`);
}

export async function createCourse(courseData) {
    return apiCall('/courses/', 'POST', courseData);
}

export async function updateCourse(courseId, updatedData) {
    return apiCall(`/courses/${courseId}`, 'PUT', updatedData);
}

export async function updateContent(contentId, updatedData) {
    return apiCall(`/content/${contentId}`, 'PUT', updatedData);
}

export async function deleteCourse(courseId) {
    return apiCall(`/courses/${courseId}`, 'DELETE');
}

// --- دوال محتوى الكورس ---
export async function uploadContent(courseId, contentType, title, description, file) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('content_type', contentType);
    formData.append('title', title);
    if (description) {
        formData.append('description', description);
    }
    return apiCall(`/courses/${courseId}/content/upload`, 'POST', formData);
}

export async function deleteContent(contentId) {
    return apiCall(`/content/${contentId}`, 'DELETE');
}

// --- دوال الامتحانات (للمعلم) ---
export async function createExam(courseId, examData) {
    return apiCall(`/courses/${courseId}/exams`, 'POST', examData);
}

export async function updateExam(examId, examData) {
    return apiCall(`/exams/${examId}`, 'PUT', examData);
}