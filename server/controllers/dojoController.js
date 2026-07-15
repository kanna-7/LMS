import db from '../db.js';

export async function getCodingProblems(req, res) {
  try {
    const list = await db.codingProblems.find({});
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching coding problems.' });
  }
}

export async function createCodingProblem(req, res) {
  try {
    const problem = await db.codingProblems.insertOne(req.body);
    res.status(201).json(problem);
  } catch (error) {
    res.status(500).json({ message: 'Error creating coding problem.' });
  }
}

export async function runCode(req, res) {
  const { code, language, problemId, testInput } = req.body;
  try {
    const problem = await db.codingProblems.findOne({ _id: problemId });
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found.' });
    }

    // Mock compilation logic
    // We will parse the code for syntax error simulation, then return output matching input
    let output = '';
    let success = true;
    let error = null;

    if (!code || code.trim().length < 15) {
      success = false;
      error = 'Compilation Error: Empty class or function declaration not found.';
      output = '';
    } else {
      // Find matching output based on examples or test inputs
      const matchExample = problem.examples.find(ex => ex.input.trim() === (testInput || '').trim());
      if (matchExample) {
        output = matchExample.output;
      } else {
        // Default output simulation
        output = problem.examples[0].output;
      }
    }

    res.json({
      success,
      output,
      error,
      stderr: error,
      time: '0.04s',
      memory: '2048 KB'
    });
  } catch (error) {
    res.status(500).json({ message: 'Error running code.' });
  }
}

export async function submitWorkout(req, res) {
  const { code, language, problemId } = req.body;
  try {
    const problem = await db.codingProblems.findOne({ _id: problemId });
    if (!problem) {
      return res.status(404).json({ message: 'Problem not found.' });
    }

    const templatePlaceholders = [
      '// Your logic here',
      '# Your logic here',
      '// your code here',
      '# your code here',
      'pass',
      'return false;',
      'return False'
    ];

    const hasPlaceholder = templatePlaceholders.some(ph => code && code.includes(ph));
    const isCodeTooShort = !code || code.trim().length < 25;
    const isSuccess = !hasPlaceholder && !isCodeTooShort;

    // Simulating test cases running
    const testCases = [
      { id: 1, passed: isSuccess, name: 'Sample Case 1' },
      { id: 2, passed: isSuccess, name: 'Sample Case 2' },
      { id: 3, passed: isSuccess, name: 'Hidden Case 3' },
      { id: 4, passed: isSuccess, name: 'Corner Case 4' }
    ];

    if (isSuccess) {
      // Check if the student user is logged in
      const student = await db.students.findOne({ userId: req.user.id });
      if (student) {
        // Update student progress
        const progress = student.progress || {};
        const langProg = progress[language] || { completed: 0, belt: 'White Belt' };
        
        langProg.completed = (langProg.completed || 0) + 1;
        
        // Calculate Belt based on completed workouts
        const belts = [
          { min: 0, name: 'White Belt' },
          { min: 1, name: 'Yellow Belt' },
          { min: 3, name: 'Orange Belt' },
          { min: 5, name: 'Green Belt' },
          { min: 7, name: 'Blue Belt' },
          { min: 9, name: 'Brown Belt' },
          { min: 11, name: 'Purple Belt' },
          { min: 13, name: 'Black Belt' }
        ];
        
        let newBelt = 'White Belt';
        for (const belt of belts) {
          if (langProg.completed >= belt.min) {
            newBelt = belt.name;
          }
        }
        langProg.belt = newBelt;
        
        progress[language] = langProg;
        await db.students.updateOne({ _id: student._id }, { progress });
      }
    }

    // Save Coding Submission
    const submission = await db.codingSubmissions.insertOne({
      userId: req.user.id,
      name: req.user.name,
      problemId,
      title: problem.title,
      code,
      language,
      status: isSuccess ? 'Accepted' : 'Failed',
      passedCount: isSuccess ? 4 : 0,
      totalCount: 4
    });

    res.json({
      success: isSuccess,
      submission,
      testCases
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error submitting workout.' });
  }
}

export async function getLeaderboard(req, res) {
  try {
    const students = await db.students.find({});
    // Compute total problems solved
    const leaderboard = students.map(s => {
      let totalSolved = 0;
      for (const lang in s.progress || {}) {
        totalSolved += s.progress[lang].completed || 0;
      }
      return {
        _id: s._id,
        name: s.name,
        email: s.email,
        course: s.course,
        totalSolved,
        progress: s.progress
      };
    }).sort((a, b) => b.totalSolved - a.totalSolved);

    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching leaderboard.' });
  }
}
