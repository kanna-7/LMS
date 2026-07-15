import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// MongoDB setup
const MONGODB_URI = process.env.MONGODB_URI;
let mongoClient = null;
let mongoDb = null;

if (MONGODB_URI) {
  try {
    console.log("Connecting to MongoDB Cluster...");
    mongoClient = new MongoClient(MONGODB_URI);
    await mongoClient.connect();
    mongoDb = mongoClient.db();
    console.log("Successfully connected to MongoDB database:", mongoDb.databaseName);
  } catch (err) {
    console.error("MongoDB Connection Failed. Falling back to JSON Storage:", err.message);
    mongoDb = null;
  }
}

// Custom JSON Collection (Fallback)
class JSONCollection {
  constructor(name) {
    this.name = name;
    this.filePath = path.join(DATA_DIR, `${name}.json`);
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2));
    }
  }

  async read() {
    try {
      const data = await fs.promises.readFile(this.filePath, 'utf8');
      return JSON.parse(data);
    } catch (e) {
      return [];
    }
  }

  async write(data) {
    await fs.promises.writeFile(this.filePath, JSON.stringify(data, null, 2), 'utf8');
  }

  async find(query = {}) {
    const items = await this.read();
    return items.filter(item => {
      for (const key in query) {
        if (item[key] !== query[key]) {
          return false;
        }
      }
      return true;
    });
  }

  async findOne(query = {}) {
    const items = await this.read();
    return items.find(item => {
      for (const key in query) {
        if (item[key] !== query[key]) {
          return false;
        }
      }
      return true;
    }) || null;
  }

  async insertOne(doc) {
    const items = await this.read();
    const newDoc = {
      _id: Math.random().toString(36).substring(2, 11),
      createdAt: new Date().toISOString(),
      ...doc
    };
    items.push(newDoc);
    await this.write(items);
    return newDoc;
  }

  async updateOne(query, update) {
    const items = await this.read();
    const index = items.findIndex(item => {
      for (const key in query) {
        if (item[key] !== query[key]) {
          return false;
        }
      }
      return true;
    });

    if (index === -1) return { matchedCount: 0, modifiedCount: 0 };

    const original = items[index];
    const updated = {
      ...original,
      ...update,
      updatedAt: new Date().toISOString()
    };
    items[index] = updated;
    await this.write(items);
    return { matchedCount: 1, modifiedCount: 1, upsertedId: null };
  }

  async deleteOne(query) {
    const items = await this.read();
    const index = items.findIndex(item => {
      for (const key in query) {
        if (item[key] !== query[key]) {
          return false;
        }
      }
      return true;
    });

    if (index === -1) return { deletedCount: 0 };

    items.splice(index, 1);
    await this.write(items);
    return { deletedCount: 1 };
  }
}

// MongoDB Wrapper Collection
class MongoCollection {
  constructor(name) {
    this.name = name;
    this.collection = mongoDb.collection(name);
  }

  async find(query = {}) {
    return await this.collection.find(query).toArray();
  }

  async findOne(query = {}) {
    return await this.collection.findOne(query);
  }

  async insertOne(doc) {
    const newDoc = {
      _id: Math.random().toString(36).substring(2, 11),
      createdAt: new Date().toISOString(),
      ...doc
    };
    await this.collection.insertOne(newDoc);
    return newDoc;
  }

  async updateOne(query, update) {
    // If the update object contains mongo operators like $set, use it directly,
    // otherwise wrap it under $set for simple updates
    const hasOperators = Object.keys(update).some(k => k.startsWith('$'));
    const finalUpdate = hasOperators ? update : { $set: { ...update, updatedAt: new Date().toISOString() } };
    
    const result = await this.collection.updateOne(query, finalUpdate);
    return {
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount
    };
  }

  async deleteOne(query) {
    const result = await this.collection.deleteOne(query);
    return {
      deletedCount: result.deletedCount
    };
  }
}

// Database instance selector
const collectionNames = [
  'users', 'students', 'faculty', 'departments', 'courses', 'subjects',
  'academicYears', 'timetables', 'attendance', 'leaves', 'books',
  'codingProblems', 'codingSubmissions', 'exams', 'examQuestions', 'results',
  'notifications'
];

const db = {};

for (const name of collectionNames) {
  db[name] = mongoDb ? new MongoCollection(name) : new JSONCollection(name);
}

// Seed function to initialize basic data if empty
export async function seedDatabase() {
  const users = await db.users.find({});
  if (users.length === 0) {
    console.log("Seeding default data into database...");

    // Create seed users
    const adminPassword = bcrypt.hashSync('admin123', 10);
    const facultyPassword = bcrypt.hashSync('faculty123', 10);
    const studentPassword = bcrypt.hashSync('student123', 10);

    const adminUser = await db.users.insertOne({
      email: 'admin@smartlearn.com',
      password: adminPassword,
      role: 'admin',
      name: 'Smart Learn Admin'
    });

    const facultyUser = await db.users.insertOne({
      email: 'rahul@smartlearn.com',
      password: facultyPassword,
      role: 'faculty',
      name: 'Mr Rahul'
    });

    const studentUser = await db.users.insertOne({
      email: 'praveen@smartlearn.com',
      password: studentPassword,
      role: 'student',
      name: 'Praveen'
    });

    // Seed student details
    await db.students.insertOne({
      userId: studentUser._id,
      name: 'Praveen',
      email: 'praveen@smartlearn.com',
      rollNo: 'SL2025001',
      academicYear: '2025-2026',
      course: 'B.Tech CSE',
      semester: 3,
      attendancePercentage: 92,
      progress: {
        Python: { completed: 0, belt: 'White Belt' },
        Java: { completed: 0, belt: 'White Belt' },
        'C++': { completed: 0, belt: 'White Belt' },
        JavaScript: { completed: 0, belt: 'White Belt' }
      }
    });

    // Seed faculty details
    await db.faculty.insertOne({
      userId: facultyUser._id,
      name: 'Mr Rahul',
      email: 'rahul@smartlearn.com',
      department: 'Computer Science',
      designation: 'Assistant Professor'
    });

    // Seed academic years, departments, courses, subjects
    await db.academicYears.insertOne({ year: '2025-2026', status: 'Active' });
    await db.departments.insertOne({ name: 'Computer Science & Engineering', code: 'CSE' });
    await db.courses.insertOne({ name: 'B.Tech CSE', durationYears: 4, department: 'CSE' });

    await db.subjects.insertOne({ name: 'Java Programming', code: 'CSE-301', course: 'B.Tech CSE', semester: 3 });
    await db.subjects.insertOne({ name: 'Python Programming', code: 'CSE-302', course: 'B.Tech CSE', semester: 3 });
    await db.subjects.insertOne({ name: 'Data Structures & Algorithms', code: 'CSE-303', course: 'B.Tech CSE', semester: 3 });

    // Seed timetables
    await db.timetables.insertOne({
      course: 'B.Tech CSE',
      semester: 3,
      day: 'Monday',
      slots: [
        { time: '9:00 AM - 10:00 AM', subject: 'Java Programming', faculty: 'Mr Rahul', room: 'Lab-4' },
        { time: '10:00 AM - 11:00 AM', subject: 'Python Programming', faculty: 'Mr Rahul', room: 'Lab-2' },
        { time: '11:00 AM - 12:00 PM', subject: 'Data Structures & Algorithms', faculty: 'Mr Rahul', room: 'Classroom-102' }
      ]
    });

    // Seed library books
    const defaultBooks = [
      { title: 'Java Programming', author: 'Herbert Schildt', category: 'Programming', status: 'Available', fileUrl: '#' },
      { title: 'Python Programming', author: 'Reema Thareja', category: 'Programming', status: 'Available', fileUrl: '#' },
      { title: 'Database Management Systems', author: 'Raghu Ramakrishnan', category: 'DBMS', status: 'Available', fileUrl: '#' },
      { title: 'Operating System Concepts', author: 'Silberschatz', category: 'OS', status: 'Available', fileUrl: '#' },
      { title: 'C++ How to Program', author: 'Deitel', category: 'Programming', status: 'Available', fileUrl: '#' },
      { title: 'Computer Networks', author: 'Andrew S. Tanenbaum', category: 'CN', status: 'Available', fileUrl: '#' }
    ];
    for (const book of defaultBooks) {
      await db.books.insertOne(book);
    }

    // Seed coding problems for Dojo
    const defaultProblems = [
      {
        challengeNo: 1,
        title: 'Hello World',
        description: 'Write a program that prints "Hello, World!" to the console.',
        inputFormat: 'No input.',
        outputFormat: 'Print "Hello, World!" precisely.',
        constraints: 'None.',
        examples: [
          { input: '', output: 'Hello, World!', explanation: 'Prints the greeting.' }
        ],
        codeTemplates: {
          Java: 'public class Solution {\n    public static void main(String[] args) {\n        // Your logic here\n    }\n}',
          Python: '# Your logic here\n',
          'C++': '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Your logic here\n    return 0;\n}',
          JavaScript: '// Your logic here\nconsole.log("");'
        }
      },
      {
        challengeNo: 2,
        title: 'Add Two Numbers',
        description: 'Write a program that takes two integers from input and prints their sum.',
        inputFormat: 'Two space-separated integers on a single line.',
        outputFormat: 'The integer sum.',
        constraints: '-10^6 <= a, b <= 10^6',
        examples: [
          { input: '5 7', output: '12', explanation: '5 + 7 = 12' }
        ],
        codeTemplates: {
          Java: 'import java.util.*;\n\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        // Your logic here\n    }\n}',
          Python: '# Read space-separated integers\na, b = map(int, input().split())\n# Your logic here\n',
          'C++': '#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b;\n    cin >> a >> b;\n    // Your logic here\n    return 0;\n}',
          JavaScript: '// Function input\nfunction addNumbers(a, b) {\n    // Your logic here\n}'
        }
      },
      {
        challengeNo: 3,
        title: 'Even or Odd',
        description: 'Write a program that takes an integer N and prints "Even" if it is even, or "Odd" if it is odd.',
        inputFormat: 'A single integer N.',
        outputFormat: 'Print either "Even" or "Odd".',
        constraints: '-10^9 <= N <= 10^9',
        examples: [
          { input: '4', output: 'Even', explanation: '4 is divisible by 2.' },
          { input: '7', output: 'Odd', explanation: '7 is not divisible by 2.' }
        ],
        codeTemplates: {
          Java: 'import java.util.*;\n\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        // Your logic here\n    }\n}',
          Python: 'n = int(input())\n# Your logic here\n',
          'C++': '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    // Your logic here\n    return 0;\n}',
          JavaScript: 'function checkEvenOdd(n) {\n    // Your logic here\n}'
        }
      },
      {
        challengeNo: 4,
        title: 'Factorial',
        description: 'Write a program that takes an integer N and prints its factorial (N!).',
        inputFormat: 'A single integer N.',
        outputFormat: 'The factorial output.',
        constraints: '0 <= N <= 12',
        examples: [
          { input: '5', output: '120', explanation: '5 * 4 * 3 * 2 * 1 = 120' }
        ],
        codeTemplates: {
          Java: 'import java.util.*;\n\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        // Your logic here\n    }\n}',
          Python: 'n = int(input())\n# Your logic here\n',
          'C++': '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    // Your logic here\n    return 0;\n}',
          JavaScript: 'function factorial(n) {\n    // Your logic here\n}'
        }
      },
      {
        challengeNo: 5,
        title: 'Check Permutation',
        description: 'Given two strings s1 and s2, return true if s2 contains a permutation of s1 or false otherwise. In other words, return true if one of s1\'s permutations is the substring of s2.',
        inputFormat: '1. The first line contains string s1.\n2. The second line contains string s2.',
        outputFormat: 'Return true or false.',
        constraints: '1 <= s1.length, s2.length <= 10^4',
        examples: [
          { input: 'ab\neidbaooo', output: 'true', explanation: 's2 contains "ba" which is a permutation of s1.' }
        ],
        codeTemplates: {
          Java: 'import java.util.*;\n\npublic class Solution {\n    public static boolean checkInclusion(String s1, String s2) {\n        // Your logic here\n        return false;\n    }\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s1 = sc.next();\n        String s2 = sc.next();\n        System.out.println(checkInclusion(s1, s2));\n    }\n}',
          Python: 'def checkInclusion(s1, s2):\n    # Your logic here\n    return False\n\nif __name__ == "__main__":\n    s1 = input()\n    s2 = input()\n    print(str(checkInclusion(s1, s2)).lower())\n',
          'C++': '#include <iostream>\n#include <string>\nusing namespace std;\n\nbool checkInclusion(string s1, string s2) {\n    // Your logic here\n    return false;\n}\nint main() {\n    string s1, s2;\n    cin >> s1 >> s2;\n    cout << (checkInclusion(s1, s2) ? "true" : "false");\n    return 0;\n}',
          JavaScript: 'function checkInclusion(s1, s2) {\n    // Your logic here\n    return false;\n}'
        }
      }
    ];
    for (const problem of defaultProblems) {
      await db.codingProblems.insertOne(problem);
    }

    // Seed exams and questions
    const exam = await db.exams.insertOne({
      title: 'Object Oriented Programming | CA-2',
      durationMinutes: 60,
      subject: 'Java Programming',
      date: '2026-07-15',
      status: 'Scheduled',
      totalQuestions: 3
    });

    const defaultExamQuestions = [
      {
        examId: exam._id,
        questionNo: 1,
        question: 'Which of the following is not a core principle of OOP?',
        options: ['Encapsulation', 'Polymorphism', 'Compilation', 'Inheritance'],
        correctAnswer: 2
      },
      {
        examId: exam._id,
        questionNo: 2,
        question: 'Which keyword is used to inherit a class in Java?',
        options: ['implements', 'extends', 'inherits', 'super'],
        correctAnswer: 1
      },
      {
        examId: exam._id,
        questionNo: 3,
        question: 'What is the size of the boolean data type in Java?',
        options: ['1 bit', '1 byte', '4 bytes', '8 bytes'],
        correctAnswer: 0
      }
    ];

    for (const question of defaultExamQuestions) {
      await db.examQuestions.insertOne(question);
    }

    console.log("Database seeding completed successfully.");
  }
}

export default db;
