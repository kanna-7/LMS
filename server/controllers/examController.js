import db from '../db.js';

export async function getExams(req, res) {
  try {
    const list = await db.exams.find({});
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching exams.' });
  }
}

export async function createExam(req, res) {
  const { title, durationMinutes, subject, date, questions } = req.body;
  try {
    const exam = await db.exams.insertOne({
      title,
      durationMinutes: Number(durationMinutes),
      subject,
      date,
      status: 'Scheduled',
      totalQuestions: questions?.length || 0
    });

    if (questions && Array.isArray(questions)) {
      for (let i = 0; i < questions.length; i++) {
        await db.examQuestions.insertOne({
          examId: exam._id,
          questionNo: i + 1,
          question: questions[i].question,
          options: questions[i].options,
          correctAnswer: Number(questions[i].correctAnswer) // 0-indexed option
        });
      }
    }

    res.status(201).json(exam);
  } catch (error) {
    res.status(500).json({ message: 'Error creating exam.' });
  }
}

export async function getExamQuestions(req, res) {
  const { examId } = req.params;
  try {
    const exam = await db.exams.findOne({ _id: examId });
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found.' });
    }

    const questions = await db.examQuestions.find({ examId });
    // Remove correct answers when returning to student
    const sanitizedQuestions = questions.map(q => ({
      _id: q._id,
      examId: q.examId,
      questionNo: q.questionNo,
      question: q.question,
      options: q.options
    }));

    res.json({
      exam,
      questions: sanitizedQuestions
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching exam questions.' });
  }
}

export async function submitExam(req, res) {
  const { examId, answers } = req.body; // answers is an object like { questionNo: selectedOptionIndex }
  try {
    const exam = await db.exams.findOne({ _id: examId });
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found.' });
    }

    const questions = await db.examQuestions.find({ examId });
    let score = 0;
    const totalQuestions = questions.length;

    const details = questions.map(q => {
      const studentAnswer = answers[q.questionNo];
      const isCorrect = studentAnswer !== undefined && Number(studentAnswer) === q.correctAnswer;
      if (isCorrect) score++;

      return {
        questionNo: q.questionNo,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        studentAnswer,
        isCorrect
      };
    });

    const result = await db.results.insertOne({
      userId: req.user.id,
      name: req.user.name,
      examId,
      examTitle: exam.title,
      score,
      totalQuestions,
      percentage: Math.round((score / totalQuestions) * 100),
      submittedAt: new Date().toISOString(),
      details
    });

    res.json({
      success: true,
      score,
      totalQuestions,
      percentage: result.percentage,
      resultId: result._id
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error submitting exam.' });
  }
}

export async function getResults(req, res) {
  try {
    let query = {};
    if (req.user.role === 'student') {
      query.userId = req.user.id;
    }
    const results = await db.results.find(query);
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching results.' });
  }
}
