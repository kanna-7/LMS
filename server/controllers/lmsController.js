import db from '../db.js';

// Timetable
export async function getTimetable(req, res) {
  const { course, semester } = req.query;
  try {
    let query = {};
    if (course) query.course = course;
    if (semester) query.semester = Number(semester);

    const timetable = await db.timetables.find(query);
    res.json(timetable);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching timetable.' });
  }
}

export async function createTimetable(req, res) {
  try {
    const entry = await db.timetables.insertOne(req.body);
    res.status(201).json(entry);
  } catch (error) {
    res.status(500).json({ message: 'Error creating timetable.' });
  }
}

// Leaves
export async function applyLeave(req, res) {
  const { leaveType, reason, fromDate, toDate, attachment } = req.body;
  try {
    const leave = await db.leaves.insertOne({
      userId: req.user.id,
      name: req.user.name,
      leaveType,
      reason,
      fromDate,
      toDate,
      attachment: attachment || '',
      status: 'Pending'
    });
    res.status(201).json(leave);
  } catch (error) {
    res.status(500).json({ message: 'Error applying leave.' });
  }
}

export async function getLeaves(req, res) {
  try {
    let query = {};
    if (req.user.role === 'student') {
      query.userId = req.user.id;
    }
    const leaves = await db.leaves.find(query);
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching leaves.' });
  }
}

export async function updateLeaveStatus(req, res) {
  const { leaveId, status } = req.body; // Approved, Rejected
  try {
    const result = await db.leaves.updateOne({ _id: leaveId }, { status });
    if (result.modifiedCount === 0) {
      return res.status(404).json({ message: 'Leave request not found.' });
    }
    res.json({ message: `Leave status updated to ${status}.` });
  } catch (error) {
    res.status(500).json({ message: 'Error updating leave status.' });
  }
}

// Books
export async function getBooks(req, res) {
  try {
    const books = await db.books.find({});
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching books.' });
  }
}

export async function createBook(req, res) {
  try {
    const book = await db.books.insertOne(req.body);
    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ message: 'Error uploading book.' });
  }
}

// Admin / Faculty Panels listing details
export async function getStudents(req, res) {
  try {
    const students = await db.students.find({});
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students.' });
  }
}

export async function getFaculty(req, res) {
  try {
    const faculty = await db.faculty.find({});
    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching faculty.' });
  }
}

export async function getDepartments(req, res) {
  try {
    const depts = await db.departments.find({});
    res.json(depts);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching departments.' });
  }
}

export async function createDepartment(req, res) {
  try {
    const dept = await db.departments.insertOne(req.body);
    res.status(201).json(dept);
  } catch (error) {
    res.status(500).json({ message: 'Error creating department.' });
  }
}

export async function getCourses(req, res) {
  try {
    const courses = await db.courses.find({});
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching courses.' });
  }
}

export async function createCourse(req, res) {
  try {
    const course = await db.courses.insertOne(req.body);
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: 'Error creating course.' });
  }
}

export async function getAcademicYears(req, res) {
  try {
    const years = await db.academicYears.find({});
    res.json(years);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching academic years.' });
  }
}

export async function createAcademicYear(req, res) {
  try {
    const year = await db.academicYears.insertOne(req.body);
    res.status(201).json(year);
  } catch (error) {
    res.status(500).json({ message: 'Error creating academic year.' });
  }
}

export async function getSubjects(req, res) {
  try {
    const subjects = await db.subjects.find({});
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching subjects.' });
  }
}

export async function createSubject(req, res) {
  try {
    const subject = await db.subjects.insertOne(req.body);
    res.status(201).json(subject);
  } catch (error) {
    res.status(500).json({ message: 'Error creating subject.' });
  }
}

// Attendance
export async function getAttendance(req, res) {
  try {
    const list = await db.attendance.find({});
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching attendance records.' });
  }
}

export async function markAttendance(req, res) {
  const { subject, date, status } = req.body;
  try {
    const record = await db.attendance.insertOne({
      userId: req.user.id,
      name: req.user.name,
      subject,
      date: date || new Date().toISOString().split('T')[0],
      status: status || 'Present'
    });
    res.status(201).json(record);
  } catch (error) {
    res.status(500).json({ message: 'Error marking attendance.' });
  }
}
