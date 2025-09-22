import { apiCall } from './api.js';

export async function getStudentDetails(studentId) {
    return apiCall(`/teacher/student/${studentId}/details`);
}