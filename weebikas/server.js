// server.js
const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

app.use(express.static('public'));

io.on('connection', socket => {
  socket.on('join', room => {
    socket.join(room);
    socket.to(room).emit('ready');
  });

  socket.on('offer', payload =>
    socket.to(payload.room).emit('offer', payload)
  );
  socket.on('answer', payload =>
    socket.to(payload.room).emit('answer', payload)
  );
  socket.on('ice-candidate', payload =>
    socket.to(payload.room).emit('ice-candidate', payload.candidate)
  );
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => console.log(`Server ready on port ${PORT}`));
