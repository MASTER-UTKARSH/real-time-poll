const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

// In-memory poll storage
let polls = {};
// userVotes[clientId] = { [pollId]: optionIndex }
let userVotes = {};

function createPoll(question, options, category = 'General') {
  const id = 'poll_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  polls[id] = {
    id,
    question,
    options: options.map(text => ({ text, votes: 0 })),
    totalVotes: 0,
    category,
    createdAt: Date.now()
  };
  return polls[id];
}

// Seed engaging, modern demo polls
createPoll('What is your absolute favorite programming language for backend dev?', [
  'JavaScript/TypeScript (Node.js)', 'Python (FastAPI/Django)', 'Go (Golang)', 'Rust (Axum/Actix)', 'Java/Kotlin (Spring Boot)'
], 'Technology');

createPoll('Which CSS approach do you prefer for modern web applications?', [
  'Vanilla CSS / CSS Modules', 'Tailwind CSS', 'Sass / SCSS', 'CSS-in-JS (Styled Components)'
], 'Design');

createPoll('How often do you write unit tests for your projects?', [
  'Always (TDD or high coverage)', 'Sometimes (critical paths only)', 'Rarely (only when required)', 'Never (I test in production)'
], 'Development');

io.on('connection', (socket) => {
  console.log('A client connected. Socket ID:', socket.id);

  // Send all active polls on connection
  socket.emit('polls:update', Object.values(polls));

  // Client registration / identification
  socket.on('client:register', (clientId) => {
    if (!clientId) return;
    const clientVotes = userVotes[clientId] || {};
    socket.emit('client:votes', clientVotes);
  });

  // Create new poll
  socket.on('poll:create', ({ question, options, category }) => {
    if (!question || !options || options.length < 2) return;
    const cat = category || 'General';
    const poll = createPoll(question, options, cat);
    io.emit('polls:update', Object.values(polls));
    io.emit('poll:created', poll);
  });

  // Vote on a poll
  socket.on('poll:vote', ({ pollId, optionIndex, clientId }) => {
    if (!clientId) return;
    const poll = polls[pollId];
    if (!poll || optionIndex < 0 || optionIndex >= poll.options.length) return;

    if (!userVotes[clientId]) {
      userVotes[clientId] = {};
    }

    const previousVote = userVotes[clientId][pollId];

    if (previousVote === optionIndex) {
      // Toggle vote off (retract vote)
      poll.options[optionIndex].votes = Math.max(0, poll.options[optionIndex].votes - 1);
      poll.totalVotes = Math.max(0, poll.totalVotes - 1);
      delete userVotes[clientId][pollId];
    } else {
      // If user had voted for something else, decrement previous option
      if (previousVote !== undefined) {
        poll.options[previousVote].votes = Math.max(0, poll.options[previousVote].votes - 1);
        poll.totalVotes = Math.max(0, poll.totalVotes - 1);
      }
      // Increment new option
      poll.options[optionIndex].votes++;
      poll.totalVotes++;
      userVotes[clientId][pollId] = optionIndex;
    }

    io.emit('polls:update', Object.values(polls));
    
    // Send updated votes to the specific client that voted
    socket.emit('client:votes', userVotes[clientId]);
  });

  // Delete a poll
  socket.on('poll:delete', ({ pollId, clientId }) => {
    if (!pollId) return;
    delete polls[pollId];
    
    // Clean up user votes for this poll
    for (const cId in userVotes) {
      if (userVotes[cId] && userVotes[cId][pollId] !== undefined) {
        delete userVotes[cId][pollId];
      }
    }
    
    io.emit('polls:update', Object.values(polls));
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Poll server running on http://localhost:${PORT}`);
});
