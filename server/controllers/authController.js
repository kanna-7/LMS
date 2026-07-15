import db from '../db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'smart_learn_super_secret_key';

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const user = await db.users.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Get specific profile info
    let profile = null;
    if (user.role === 'student') {
      profile = await db.students.findOne({ userId: user._id });
    } else if (user.role === 'faculty') {
      profile = await db.faculty.findOne({ userId: user._id });
    }

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        name: user.name
      },
      profile
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during login.' });
  }
}

export async function getProfile(req, res) {
  try {
    const user = await db.users.findOne({ _id: req.user.id });
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    let profile = null;
    if (user.role === 'student') {
      profile = await db.students.findOne({ userId: user._id });
    } else if (user.role === 'faculty') {
      profile = await db.faculty.findOne({ userId: user._id });
    }

    res.json({
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        name: user.name
      },
      profile
    });
  } catch (error) {
    res.status(500).json({ message: 'Error getting profile.' });
  }
}

export async function createUser(req, res) {
  // Only admin should be able to create users, but we can do a general check
  const { email, password, name, role, details } = req.body;
  if (!email || !password || !name || !role) {
    return res.status(400).json({ message: 'Missing fields.' });
  }

  try {
    const existing = await db.users.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'User already exists.' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const newUser = await db.users.insertOne({
      email,
      password: hashedPassword,
      role,
      name
    });

    if (role === 'student') {
      await db.students.insertOne({
        userId: newUser._id,
        name,
        email,
        rollNo: details?.rollNo || 'SL' + Math.floor(100000 + Math.random() * 900000),
        academicYear: details?.academicYear || '2025-2026',
        course: details?.course || 'B.Tech CSE',
        semester: Number(details?.semester) || 1,
        attendancePercentage: details?.attendancePercentage || 100,
        progress: {
          Python: { completed: 0, belt: 'White Belt' },
          Java: { completed: 0, belt: 'White Belt' },
          'C++': { completed: 0, belt: 'White Belt' }
        }
      });
    } else if (role === 'faculty') {
      await db.faculty.insertOne({
        userId: newUser._id,
        name,
        email,
        department: details?.department || 'Computer Science',
        designation: details?.designation || 'Lecturer'
      });
    }

    res.status(201).json({ message: `${role} created successfully.` });
  } catch (error) {
    res.status(500).json({ message: 'Error creating user.' });
  }
}

export async function resetPassword(req, res) {
  const { userId, newPassword } = req.body;
  if (!userId || !newPassword) {
    return res.status(400).json({ message: 'Missing fields.' });
  }

  try {
    const hashedPassword = bcrypt.hashSync(newPassword, 10);
    const result = await db.users.updateOne({ _id: userId }, { password: hashedPassword });
    if (result.modifiedCount === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json({ message: 'Password reset successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error resetting password.' });
  }
}
