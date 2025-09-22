// src/services/assignment.service.js
import { apiCall } from './api.js';

export function submitAssignment(assignmentId, file) {
    const formData = new FormData();
    formData.append('file', file);
    return apiCall(`/assignments/${assignmentId}/submit`, 'POST', formData);
}

export function getSubmissionsForCourse(courseId) {
    return apiCall(`/teacher/course/${courseId}/submissions`);
}

export function giveFeedback(submissionId, notes) {
    return apiCall(`/teacher/submission/${submissionId}/feedback`, 'PUT', { teacher_notes: notes });
}

// --- الدالة المضافة للطالب ---
export function getMySubmissionsInCourse(courseId) {
    return apiCall(`/student/course/${courseId}/submissions`);
}

// --- الدالة المضافة للحصول على رابط الملف ---
export function getSubmissionUrl(submissionId) {
    return apiCall(`/submission/${submissionId}/url`);
}