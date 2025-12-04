const express = require('express');
const bodyParser = require('body-parser');
const {Server} = require('socket.io');
const e = require('express');

const io = new Server({
    cors: {
        origin: '*',
    }
})
const app = express();

app.use(bodyParser.json());


const emailToSocketMap = new Map();
const SocketToEmailMap = new Map();

io.on('connection',socket => {
    console.log('New client connected', socket.id);

    socket.on('join-room', data => {
        const {roomId, emailId} = data;
        console.log(`Room ID: ${roomId}, Email ID: ${emailId}`);
        emailToSocketMap.set(emailId,socket.id);
        SocketToEmailMap.set(socket.id,emailId);
        socket.join(roomId);
        socket.emit('joined-room',{roomId});
        socket.broadcast.to(roomId).emit('user-joinec',{emailId});
        
    })

})

io.on('call-user', data => {
    const {offer, emailId} = data;
    const fromEmailId = SocketToEmailMap.get(socket.id);
    const targetSocketId = emailToSocketMap.get(emailId);
    if (targetSocketId) {
        io.to(targetSocketId).emit('incoming-call', {fromEmailId,offer});
    }
})

io.on('answer-call', data => {
    const {answer, emailId} = data;
    const targetSocketId = emailToSocketMap.get(emailId);
    if (targetSocketId) {
        io.to(targetSocketId).emit('call-answered', {answer});
    }
})

app.listen(8000, () => {
    console.log('Server is running on port 8000');
})

io.listen(8001);