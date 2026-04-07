const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// ให้ Express เสิร์ฟไฟล์ HTML จากโฟลเดอร์ public
app.use(express.static('public'));

let defaultTime = 300; // ค่าเริ่มต้น 5 นาที (300 วินาที)
let timeLeft = defaultTime;
let isRunning = false;
let timerInterval = null;

io.on('connection', (socket) => {
    console.log('Connected:', socket.id);

    // ทันทีที่มีคนเปิดหน้าเว็บ ให้ส่งสถานะปัจจุบันไปให้ก่อนเลย
    socket.emit('update', { timeLeft, isRunning });

    socket.on('start', () => {
        if (!isRunning && timeLeft > 0) {
            isRunning = true;
            timerInterval = setInterval(() => {
                timeLeft--;
                io.emit('update', { timeLeft, isRunning });

                if (timeLeft <= 0) {
                    clearInterval(timerInterval);
                    isRunning = false;
                    io.emit('update', { timeLeft, isRunning });
                }
            }, 1000);
            io.emit('update', { timeLeft, isRunning });
        }
    });

    socket.on('pause', () => {
        isRunning = false;
        clearInterval(timerInterval);
        io.emit('update', { timeLeft, isRunning });
    });

    socket.on('reset', () => {
        isRunning = false;
        clearInterval(timerInterval);
        timeLeft = defaultTime;
        io.emit('update', { timeLeft, isRunning });
    });

    socket.on('set_time', (seconds) => {
        isRunning = false;
        clearInterval(timerInterval);
        defaultTime = seconds;
        timeLeft = seconds;
        io.emit('update', { timeLeft, isRunning });
    });
});

server.listen(3000, () => {
    console.log('Server is running on http://localhost:3000');
    console.log('Viewer URL: http://localhost:3000/viewer.html');
    console.log('Controller URL: http://localhost:3000/controller.html');
});