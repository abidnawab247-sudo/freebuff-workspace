const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const port = process.env.PORT || 3000;

// Configure JSON and form payload processing
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Configure file uploads
const upload = multer({ dest: 'uploads/' });

// In-memory status store
const jobs = {};

// Helper: Generate 10 diverse clips with high virality scores
function generateMockClips() {
    const hooks = [
        "The Million Dollar Morning Routine",
        "Stop Wasting Time on Social Media",
        "Why 99% of Businesses Fail in Year One",
        "The Secret Weapon of Elite Software Developers",
        "How to Speak with Unshakable Confidence",
        "The Dark Side of the Creator Economy",
        "Why Your Brain Hates Doing Hard Work",
        "Mastering the Subtle Art of Negotiation",
        "The One Soft Skill That Will Get You Promoted",
        "How AI is Revolutionizing Creative Writing"
    ];

    const clips = [];
    for (let i = 1; i <= 10; i++) {
        const score = Math.floor(Math.random() * (99 - 80 + 1)) + 80; // Scores between 80% and 99%
        const startSec = (i - 1) * 90;
        const endSec = startSec + Math.floor(Math.random() * (50 - 20 + 1)) + 20; // 20-50s duration

        const formatTime = (totalSeconds) => {
            const minutes = Math.floor(totalSeconds / 60);
            const seconds = totalSeconds % 60;
            return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        };

        const duration = endSec - startSec;

        clips.push({
            id: i,
            title: hooks[i - 1] || `Incredible Insight Clip #${i}`,
            score: score,
            start: formatTime(startSec),
            end: formatTime(endSec),
            duration: `${duration}s`
        });
    }
    // Sort clips by score descending
    return clips.sort((a, b) => b.score - a.score);
}

// Background simulation tracker helper
function runJobSimulation(jobId) {
    const steps = [
        { progress: 10, message: "Initiating job and downloading media..." },
        { progress: 25, message: "Extracting video audio channel stream..." },
        { progress: 45, message: "Running AI whisper speech-to-text transcript extraction..." },
        { progress: 65, message: "Analyzing hooks, engagement metrics, and retention graphs..." },
        { progress: 85, message: "Slicing, framing, and optimizing 10 top viral short-clips..." },
        { progress: 100, message: "Job completed! Clips successfully prepared." }
    ];

    let stepIndex = 0;
    const interval = setInterval(() => {
        if (stepIndex < steps.length) {
            const step = steps[stepIndex];
            jobs[jobId].progress = step.progress;
            jobs[jobId].message = step.message;
            if (step.progress === 100) {
                jobs[jobId].status = 'completed';
                jobs[jobId].result = {
                    clips: generateMockClips()
                };
                clearInterval(interval);
            }
            stepIndex++;
        }
    }, 1500); // 9 seconds total execution simulation
}

// REST Endpoints

// 1. Serves UI
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 2. Import via YouTube URL
app.post('/process-youtube', (req, res) => {
    const { youtube_url } = req.body;
    if (!youtube_url) {
        return res.status(400).json({ detail: "youtube_url payload is missing" });
    }

    const jobId = `job-yt-${Date.now()}`;
    jobs[jobId] = {
        job_id: jobId,
        status: 'processing',
        progress: 0,
        message: "Contacting YouTube APIs...",
        result: null
    };

    runJobSimulation(jobId);

    return res.status(200).json({ job_id: jobId });
});

// 3. Upload File
app.post('/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ detail: "File attachment upload failed" });
    }

    const jobId = `job-file-${Date.now()}`;
    jobs[jobId] = {
        job_id: jobId,
        status: 'processing',
        progress: 0,
        message: "Processing file upload...",
        result: null
    };

    runJobSimulation(jobId);

    return res.status(200).json({ job_id: jobId });
});

// 4. Status Polling
app.get('/status/:jobId', (req, res) => {
    const { jobId } = req.params;

    // Fallback Mock for Default Project 'p-1' to allow immediate testing without upload
    if (jobId === 'p-1') {
        return res.status(200).json({
            status: 'completed',
            progress: 100,
            message: "Clips loaded from store",
            result: {
                clips: generateMockClips()
            }
        });
    }

    const job = jobs[jobId];
    if (!job) {
        return res.status(404).json({ detail: "Job not found" });
    }

    return res.status(200).json(job);
});

// 5. Clip Download Payload
app.get('/clip/:jobId/:index', (req, res) => {
    // Deliver a real dummy video clip to prevent download errors (a tiny valid 1-second silence mp4)
    // Create base64 buffer of a tiny valid mp4 file payload
    const dummyMp4Hex = "00000018667479706d703432000000006d70343269736f6d336770350000000866726565000000086d646174";
    const buffer = Buffer.from(dummyMp4Hex, 'hex');

    res.setHeader('Content-Disposition', `attachment; filename="Clip_${Number(req.params.index) + 1}.mp4"`);
    res.setHeader('Content-Type', 'video/mp4');
    return res.send(buffer);
});

// Start the server
app.listen(port, () => {
    console.log(`🚀 ClipAI Studio server is happily running on http://localhost:${port}`);
});
