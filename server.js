const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// --- CANVA & IFRAMELY EMBED FIXES ---

// 1. Set headers to allow Canva to iframe your site
app.use((req, res, next) => {
    res.setHeader(
        "Content-Security-Policy",
        "frame-ancestors 'self' https://www.canva.com https://canva.com"
    );
    res.removeHeader("X-Frame-Options");
    next();
});

// 2. Create the oEmbed endpoint
app.get('/oembed', (req, res) => {
    // IMPORTANT: Replace 'YOUR_PUBLIC_URL' with your actual public URL later
    const publicUrl = "YOUR_PUBLIC_URL";

    res.json({
        version: "1.0",
        type: "rich",
        title: "Live Countdown Timer",
        provider_name: "My App",
        html: `<iframe src="${publicUrl}/viewer.html" width="800" height="600" frameborder="0" allowfullscreen></iframe>`,
        width: 800,
        height: 600
    });
});
// ------------------------------------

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