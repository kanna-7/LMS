import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRouter from './routes/api.js';
import { seedDatabase } from './db.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',') 
  : [
      'http://localhost:5173', 'http://127.0.0.1:5173',
      'http://localhost:5137', 'http://127.0.0.1:5137',
      'https://praveenlms.vercel.app'
    ];

// Configure CORS to allow our local React dev server and Vercel production site
app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

app.use(express.json());

// Seed database on startup
seedDatabase().catch(err => console.error("Database seeding failed:", err));

// Mount API routes
app.use('/api', apiRouter);

// Basic health check
app.get('/', (req, res) => {
  res.json({ message: 'Smart Learn LMS API is running.' });
});

// Socket.io for real-time live classes, attendance triggers, and student-faculty chat
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
    credentials: true
  }
});

io.on('connection', (socket) => {
  console.log('Socket client connected:', socket.id);

  // User registers their details/room
  socket.on('join', (data) => {
    socket.join(data.role); // e.g. join 'student' or 'faculty' or 'admin'
    console.log(`Socket ${socket.id} joined room: ${data.role}`);
  });

  // Faculty triggers attendance window
  socket.on('startAttendance', (data) => {
    // data = { subject: 'Java Programming', durationMinutes: 5, room: 'Lab-4' }
    console.log('Starting attendance window:', data);
    io.to('student').emit('attendanceTriggered', {
      ...data,
      endTime: Date.now() + (data.durationMinutes || 5) * 60000
    });
  });

  // Faculty starts a live class
  socket.on('startLiveClass', (data) => {
    // data = { subject: 'Java Programming', room: 'Lab-4', meetLink: 'https://meet.google.com/...' }
    console.log('Live class started:', data);
    io.to('student').emit('liveClassStarted', data);
  });

  // Student-Faculty Chat messages
  socket.on('chatMessage', (message) => {
    // message = { sender: 'Praveen', senderRole: 'student', recipientId: '...', content: '...', timestamp: '...' }
    console.log('Chat message received:', message);
    // Broadcast to everyone for simplicity in this demo, or direct room messaging
    io.emit('chatMessage', message);
  });

  socket.on('disconnect', () => {
    console.log('Socket client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
