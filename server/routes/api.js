import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import * as authController from '../controllers/authController.js';
import * as lmsController from '../controllers/lmsController.js';
import * as dojoController from '../controllers/dojoController.js';
import * as examController from '../controllers/examController.js';

const router = express.Router();

// --- Auth Routes ---
router.post('/auth/login', authController.login);
router.get('/auth/profile', authMiddleware, authController.getProfile);
router.post('/auth/create-user', authMiddleware, authController.createUser);
router.post('/auth/reset-password', authMiddleware, authController.resetPassword);

// --- Timetable ---
router.get('/timetable', authMiddleware, lmsController.getTimetable);
router.post('/timetable', authMiddleware, lmsController.createTimetable);

// --- Leaves ---
router.post('/leaves/apply', authMiddleware, lmsController.applyLeave);
router.get('/leaves', authMiddleware, lmsController.getLeaves);
router.post('/leaves/status', authMiddleware, lmsController.updateLeaveStatus);

// --- Books ---
router.get('/books', authMiddleware, lmsController.getBooks);
router.post('/books', authMiddleware, lmsController.createBook);

// --- Attendance ---
router.get('/attendance', authMiddleware, lmsController.getAttendance);
router.post('/attendance/mark', authMiddleware, lmsController.markAttendance);

// --- Dojo ---
router.get('/dojo/problems', authMiddleware, dojoController.getCodingProblems);
router.post('/dojo/problems', authMiddleware, dojoController.createCodingProblem);
router.post('/dojo/run', authMiddleware, dojoController.runCode);
router.post('/dojo/submit', authMiddleware, dojoController.submitWorkout);
router.get('/dojo/leaderboard', authMiddleware, dojoController.getLeaderboard);

// --- Exams ---
router.get('/exams', authMiddleware, examController.getExams);
router.post('/exams', authMiddleware, examController.createExam);
router.get('/exams/:examId/questions', authMiddleware, examController.getExamQuestions);
router.post('/exams/submit', authMiddleware, examController.submitExam);
router.get('/exams/results', authMiddleware, examController.getResults);

// --- Admin CRUD & Dashboard listings ---
router.get('/admin/students', authMiddleware, lmsController.getStudents);
router.get('/admin/faculty', authMiddleware, lmsController.getFaculty);
router.get('/admin/departments', authMiddleware, lmsController.getDepartments);
router.post('/admin/departments', authMiddleware, lmsController.createDepartment);
router.get('/admin/courses', authMiddleware, lmsController.getCourses);
router.post('/admin/courses', authMiddleware, lmsController.createCourse);
router.get('/admin/academic-years', authMiddleware, lmsController.getAcademicYears);
router.post('/admin/academic-years', authMiddleware, lmsController.createAcademicYear);
router.get('/admin/subjects', authMiddleware, lmsController.getSubjects);
router.post('/admin/subjects', authMiddleware, lmsController.createSubject);

export default router;
