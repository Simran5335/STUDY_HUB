const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/studyhub', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connected successfully'))
.catch(err => console.log('❌ MongoDB connection error:', err));

let mockDoubts = [
  {
    _id: '1',
    question: 'How to solve quadratic equations using Python?',
    description: 'I need help writing a Python function that can solve quadratic equations of the form ax² + bx + c = 0',
    author: { _id: 'user1', name: 'John Doe', avatar: '👨‍💻' },
    tags: ['python', 'math'],
    answers: [
      {
        _id: 'a1',
        text: 'You can use the quadratic formula. Here\'s a simple implementation:\n\n```python\nimport math\n\ndef solve_quadratic(a, b, c):\n    discriminant = b**2 - 4*a*c\n    if discriminant < 0:\n        return None  # No real solutions\n    elif discriminant == 0:\n        return [-b/(2*a)]\n    else:\n        root1 = (-b + math.sqrt(discriminant)) / (2*a)\n        root2 = (-b - math.sqrt(discriminant)) / (2*a)\n        return [root1, root2]\n```',
        author: { _id: 'user2', name: 'Jane Smith', avatar: '👩‍🔬' },
        createdAt: new Date('2024-01-15T10:30:00')
      }
    ],
    createdAt: new Date('2024-01-15T09:00:00'),
    updatedAt: new Date('2024-01-15T10:30:00'),
    isResolved: false
  },
  {
    _id: '2',
    question: 'What\'s the difference between let and var in JavaScript?',
    description: 'I\'m confused about when to use let vs var in JavaScript. Can someone explain the key differences and when to use each?',
    author: { _id: 'user3', name: 'Mike Johnson', avatar: '👨‍🎓' },
    tags: ['javascript'],
    answers: [
      {
        _id: 'a2',
        text: 'The main difference is scoping. `var` is function-scoped while `let` is block-scoped. This means `var` variables are accessible throughout the function, while `let` variables are only accessible within the block they are defined in.',
        author: { _id: 'user4', name: 'Sarah Wilson', avatar: '👩‍💼' },
        createdAt: new Date('2024-01-14T14:20:00')
      },
      {
        _id: 'a3',
        text: 'Also, `let` doesn\'t allow redeclaration in the same scope unlike `var`. This helps prevent accidental variable redeclaration bugs.',
        author: { _id: 'user5', name: 'Alex Chen', avatar: '👨‍🔧' },
        createdAt: new Date('2024-01-14T15:45:00')
      }
    ],
    createdAt: new Date('2024-01-14T13:00:00'),
    updatedAt: new Date('2024-01-14T15:45:00'),
    isResolved: true
  },
  {
    _id: '3',
    question: 'How to center a div using CSS?',
    description: 'I\'m having trouble centering a div both horizontally and vertically. What are the modern best practices for centering elements in CSS?',
    author: { _id: 'user6', name: 'Emily Davis', avatar: '👩‍🎨' },
    tags: ['css', 'web-development'],
    answers: [
      {
        _id: 'a4',
        text: 'For modern browsers, you can use Flexbox:\n\n```css\n.container {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  height: 100vh;\n}\n```\n\nThis will center the child div both horizontally and vertically.',
        author: { _id: 'user7', name: 'David Brown', avatar: '👨‍💻' },
        createdAt: new Date('2024-01-13T11:20:00')
      }
    ],
    createdAt: new Date('2024-01-13T10:00:00'),
    updatedAt: new Date('2024-01-13T11:20:00'),
    isResolved: false
  }
];

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK',
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    timestamp: new Date().toISOString()
  });
});

app.get('/api', (req, res) => {
  res.json({ 
    message: 'StudyHub Backend API is running!',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: [
      'GET /api/health',
      'GET /api/doubts',
      'POST /api/doubts',
      'POST /api/doubts/:id/answers',
      'PUT /api/doubts/:id/resolve',
      'GET /api/notes',
      'GET /api/timetable'
    ]
  });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  
  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Name, email and password are required'
    });
  }

  res.json({
    success: true,
    message: 'Registration successful!',
    token: 'dev-token-' + Date.now(),
    user: {
      id: 'dev-user-id',
      name: name,
      email: email,
      avatar: '👤',
      role: 'student'
    }
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required'
    });
  }

  res.json({
    success: true,
    message: 'Login successful!',
    token: 'dev-token-' + Date.now(),
    user: {
      id: 'dev-user-id',
      name: 'Test User',
      email: email,
      avatar: '👤',
      role: 'student'
    }
  });
});

app.get('/api/auth/me', (req, res) => {
  res.json({
    success: true,
    user: {
      id: 'dev-user-id',
      name: 'Test User',
      email: 'test@example.com',
      avatar: '👤',
      role: 'student'
    }
  });
});

app.get('/api/doubts', (req, res) => {
  try {
    const sortedDoubts = mockDoubts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json({
      success: true,
      doubts: sortedDoubts,
      total: sortedDoubts.length,
      resolved: sortedDoubts.filter(d => d.isResolved).length,
      unresolved: sortedDoubts.filter(d => !d.isResolved).length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching doubts',
      error: error.message
    });
  }
});

app.post('/api/doubts', (req, res) => {
  try {
    const { question, description, tags } = req.body;
    
    if (!question) {
      return res.status(400).json({
        success: false,
        message: 'Question is required'
      });
    }

    const newDoubt = {
      _id: Date.now().toString(),
      question,
      description: description || '',
      author: {
        _id: 'current-user',
        name: 'Current User',
        avatar: '👤'
      },
      tags: tags || [],
      answers: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      isResolved: false
    };

    mockDoubts.unshift(newDoubt);
    
    res.json({
      success: true,
      message: 'Doubt posted successfully!',
      doubt: newDoubt
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating doubt',
      error: error.message
    });
  }
});

app.post('/api/doubts/:id/answers', (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;
    
    if (!text) {
      return res.status(400).json({
        success: false,
        message: 'Answer text is required'
      });
    }

    const doubt = mockDoubts.find(d => d._id === id);
    if (!doubt) {
      return res.status(404).json({
        success: false,
        message: 'Doubt not found'
      });
    }

    const newAnswer = {
      _id: `a${Date.now()}`,
      text,
      author: {
        _id: 'current-user',
        name: 'Current User',
        avatar: '👤'
      },
      createdAt: new Date()
    };

    doubt.answers.push(newAnswer);
    doubt.updatedAt = new Date();
    
    res.json({
      success: true,
      message: 'Answer posted successfully!',
      answer: newAnswer
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error posting answer',
      error: error.message
    });
  }
});

app.put('/api/doubts/:id/resolve', (req, res) => {
  try {
    const { id } = req.params;
    
    const doubt = mockDoubts.find(d => d._id === id);
    if (!doubt) {
      return res.status(404).json({
        success: false,
        message: 'Doubt not found'
      });
    }

    doubt.isResolved = true;
    doubt.updatedAt = new Date();
    
    res.json({
      success: true,
      message: 'Doubt marked as resolved!',
      doubt
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error resolving doubt',
      error: error.message
    });
  }
});


app.get('/api/notes', (req, res) => {
  res.json({
    success: true,
    notes: [
      {
        _id: '1',
        title: 'Welcome to StudyHub Notes',
        content: 'This is your first note. Start organizing your studies!\n\nYou can use **bold** text, *italic* text, and <u>underlined</u> text.\n\n• Make lists\n• Organize your thoughts\n• Save important information',
        author: 'dev-user-id',
        tags: ['welcome'],
        createdAt: new Date('2024-01-01T10:00:00'),
        updatedAt: new Date('2024-01-01T10:00:00')
      },
      {
        _id: '2',
        title: 'Python Study Notes',
        content: '**Python Data Types:**\n• Strings\n• Integers\n• Lists\n• Dictionaries\n\n*Remember: Python uses dynamic typing!*',
        author: 'dev-user-id',
        tags: ['python', 'programming'],
        createdAt: new Date('2024-01-02T14:30:00'),
        updatedAt: new Date('2024-01-02T14:30:00')
      }
    ]
  });
});

app.post('/api/notes', (req, res) => {
  const { title, content, tags } = req.body;
  
  if (!title || !content) {
    return res.status(400).json({
      success: false,
      message: 'Title and content are required'
    });
  }

  const newNote = {
    _id: Date.now().toString(),
    title,
    content,
    tags: tags || [],
    author: 'dev-user-id',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  res.json({
    success: true,
    message: 'Note created successfully!',
    note: newNote
  });
});

app.put('/api/notes/:id', (req, res) => {
  const { id } = req.params;
  const { title, content, tags } = req.body;
  
  if (!title || !content) {
    return res.status(400).json({
      success: false,
      message: 'Title and content are required'
    });
  }

  const updatedNote = {
    _id: id,
    title,
    content,
    tags: tags || [],
    author: 'dev-user-id',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  res.json({
    success: true,
    message: 'Note updated successfully!',
    note: updatedNote
  });
});

app.delete('/api/notes/:id', (req, res) => {
  const { id } = req.params;
  
  res.json({
    success: true,
    message: 'Note deleted successfully!'
  });
});

app.get('/api/timetable', (req, res) => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  
  res.json({
    success: true,
    timetable: {
      _id: 'dev-timetable',
      author: 'dev-user-id',
      schedule: days.map(day => ({
        day,
        slots: []
      })),
      createdAt: new Date(),
      updatedAt: new Date()
    }
  });
});

app.post('/api/timetable', (req, res) => {
  const { schedule } = req.body;
  
  res.json({
    success: true,
    message: 'Timetable saved successfully!',
    timetable: {
      _id: 'dev-timetable',
      author: 'dev-user-id',
      schedule: schedule || [],
      createdAt: new Date(),
      updatedAt: new Date()
    }
  });
});

app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({ 
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📚 StudyHub API: http://localhost:${PORT}/api`);
  console.log(`❤️  Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔧 Running in DEVELOPMENT MODE`);
  console.log(`💡 Frontend: http://localhost:3000`);
  console.log(`\n📊 Available Endpoints:`);
  console.log(`   GET  /api/health`);
  console.log(`   GET  /api`);
  console.log(`   POST /api/auth/register`);
  console.log(`   POST /api/auth/login`);
  console.log(`   GET  /api/auth/me`);
  console.log(`   GET  /api/doubts`);
  console.log(`   POST /api/doubts`);
  console.log(`   POST /api/doubts/:id/answers`);
  console.log(`   PUT  /api/doubts/:id/resolve`);
  console.log(`   GET  /api/notes`);
  console.log(`   POST /api/notes`);
  console.log(`   PUT  /api/notes/:id`);
  console.log(`   DEL  /api/notes/:id`);
  console.log(`   GET  /api/timetable`);
  console.log(`   POST /api/timetable`);
});