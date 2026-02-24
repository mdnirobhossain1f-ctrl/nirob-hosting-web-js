const express = require('express');
const fileUpload = require('express-fileupload');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const unzipper = require('unzipper');

const app = express();

// কনফিগারেশন
const SECRET_PASS = "NIROB";
const UPLOAD_FOLDER = path.join(__dirname, 'projects');
const activeNodes = {};

// প্রজেক্ট ফোল্ডার তৈরি
if (!fs.existsSync(UPLOAD_FOLDER)) {
    fs.mkdirSync(UPLOAD_FOLDER, { recursive: true });
}

app.use(fileUpload());
app.use(express.urlencoded({ extended: true }));

// --- ১. আপনার দেওয়া ডিজাইন (HTML & CSS) ---
app.get('/', (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>NIROB-HOSTING | OFFICIAL SYSTEM</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/particles.js/2.0.0/particles.min.js"></script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@900&family=Rajdhani:wght@700&display=swap');
        :root { --neon: #00f2fe; --neon-pink: #ff0055; --bg: #000; }
        body { background: var(--bg); color: var(--neon); font-family: 'Rajdhani', sans-serif; margin: 0; overflow: hidden; }
        #particles-js { position: fixed; width: 100%; height: 100%; top: 0; left: 0; z-index: -1; }
        .energetic-card { border: 2px solid var(--neon); box-shadow: 0 0 25px rgba(0, 242, 254, 0.2); border-radius: 20px; background: rgba(5, 5, 5, 0.9); backdrop-filter: blur(15px); transition: 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); animation: slideIn 0.8s ease-out; }
        @keyframes slideIn { from { opacity: 0; transform: translateX(-100px) skewX(10deg); } to { opacity: 1; transform: translateX(0) skewX(0); } }
        .energetic-card:hover { border-color: var(--neon-pink); box-shadow: 0 0 50px var(--neon-pink); transform: scale(1.02) rotate(-1deg); }
        .neon-text { font-family: 'Orbitron', sans-serif; text-shadow: 0 0 10px var(--neon), 0 0 20px var(--neon); animation: pulse 1.5s infinite; }
        .btn-power { background: var(--neon); color: #000; font-weight: 900; clip-path: polygon(10% 0%, 100% 0%, 90% 100%, 0% 100%); transition: 0.3s; cursor: pointer; }
        .btn-power:hover { background: var(--neon-pink); color: white; letter-spacing: 3px; box-shadow: 0 0 40px var(--neon-pink); }
        input { background: transparent !important; border-bottom: 2px solid var(--neon) !important; color: white !important; text-align: center; outline: none; }
    </style>
</head>
<body class="flex items-center justify-center min-h-screen">
    <div id="particles-js"></div>
    <div id="login-box" class="text-center z-10">
        <div class="energetic-card p-12 w-96">
            <h1 class="text-xs tracking-[5px] mb-10 uppercase font-black neon-text">Login To System</h1>
            <input type="password" id="passkey" placeholder="ENTER PIN" class="w-full mb-10 text-2xl tracking-[10px]">
            <button onclick="checkPass()" class="w-full btn-power py-4 rounded-lg uppercase">Authorize</button>
        </div>
    </div>

    <div id="dashboard" class="w-full max-w-6xl p-6 hidden z-10">
        <div class="flex justify-between items-center mb-10 border-b-4 border-[var(--neon)] pb-5">
            <h2 class="text-3xl font-black italic tracking-tighter neon-text">NIROB-HOSTING</h2>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div class="energetic-card p-10 text-center">
                <input type="text" id="botName" placeholder="MAIN FILE NAME (e.g. bot.py)" class="w-full p-2 uppercase mb-5">
                <input type="file" id="zipFile" accept=".zip" class="mb-5">
                <button id="deployBtn" onclick="startDeploy()" class="w-full btn-power py-5 uppercase">Execute Launch →</button>
            </div>
            <div id="status-list" class="space-y-4">
                <div class="py-20 opacity-20 border-2 border-dashed border-gray-800 rounded-3xl text-center">No Nodes Online</div>
            </div>
        </div>
    </div>

    <script>
        particlesJS("particles-js", { "particles": { "number": { "value": 80 }, "color": { "value": "#00f2fe" }, "shape": { "type": "circle" }, "line_linked": { "enable": true, "color": "#00f2fe" }, "move": { "enable": true, "speed": 3 } } });

        function checkPass() {
            if (document.getElementById('passkey').value.toUpperCase() === "${SECRET_PASS}") {
                document.getElementById('login-box').classList.add('hidden');
                document.getElementById('dashboard').classList.remove('hidden');
            } else { alert("WRONG PIN!"); }
        }

        async function startDeploy() {
            const name = document.getElementById('botName').value;
            const fileInput = document.getElementById('zipFile');
            if(!name || !fileInput.files[0]) return alert("Fill all fields!");

            const btn = document.getElementById('deployBtn');
            btn.innerText = "DEPLOYING...";

            const formData = new FormData();
            formData.append('zipFile', fileInput.files[0]);
            formData.append('p_name', name);

            const res = await fetch('/deploy', { method: 'POST', body: formData });
            if(res.ok) {
                document.getElementById('status-list').innerHTML = \`
                    <div class="energetic-card p-8 flex justify-between items-center border-l-8 border-[var(--neon)]">
                        <div>
                            <p class="font-black text-2xl italic uppercase neon-text"># \${name}</p>
                            <p class="text-[10px] mt-2 text-green-400">STATUS: ONLINE & RUNNING</p>
                        </div>
                        <div class="w-5 h-5 bg-green-500 rounded-full animate-ping"></div>
                    </div>\`;
                btn.innerText = "Execute Launch →";
            }
        }
    </script>
</body>
</html>
    `);
});

// --- ২. ফাইল আপলোড এবং রান করার লজিক (Back-end) ---
app.post('/deploy', async (req, res) => {
    try {
        if (!req.files || !req.files.zipFile) return res.status(400).send('No file.');

        const zipFile = req.files.zipFile;
        const mainFileName = req.body.p_name.toLowerCase(); // ছোট হাতের অক্ষরে প্রসেস হবে
        const projectDir = path.join(UPLOAD_FOLDER, Date.now().toString());

        fs.mkdirSync(projectDir);
        const zipPath = path.join(projectDir, 'source.zip');

        await zipFile.mv(zipPath);

        // আনজিপ করা
        fs.createReadStream(zipPath)
            .pipe(unzipper.Extract({ path: projectDir }))
            .on('close', () => {
                let cmd = '';
                let args = [];

                // ফাইলের ধরন অনুযায়ী রান করার লজিক
                if (mainFileName.endsWith('.py')) {
                    cmd = 'python3';
                    args = [mainFileName];
                } else if (mainFileName.endsWith('.html')) {
                    cmd = 'python3';
                    args = ['-m', 'http.server', '8081'];
                } else {
                    cmd = 'node';
                    args = [mainFileName];
                }

                const child = spawn(cmd, args, { cwd: projectDir, detached: true });
                activeNodes[mainFileName] = { pid: child.pid };

                // ২ ঘণ্টা পর অটো-কিল (৭২০০০০০ মিলি-সেকেন্ড)
                setTimeout(() => {
                    try { process.kill(-child.pid); } catch (e) {}
                }, 7200000);

                res.send('Deployed');
            });
    } catch (e) { res.status(500).send(e.message); }
});

app.listen(8030, () => console.log('Server running on http://localhost:8030'));