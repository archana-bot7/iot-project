const express = require("express");
const cors = require("cors");
require("dotenv").config();

const personnelRoutes = require("./routes/personnelRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/personnel", personnelRoutes);
app.use("/api/attendance", attendanceRoutes);

app.get("/", (req, res) => {
  const { admin } = require("./config/firebase");
  const isFirebaseConnected = admin.apps.length > 0;

  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Capstone Backend | Status</title>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600&display=swap" rel="stylesheet">
        <style>
            :root {
                --primary: #6366f1;
                --bg: #0f172a;
                --card-bg: #1e293b;
                --text: #f1f5f9;
                --success: #22c55e;
            }
            body { 
                font-family: 'Outfit', sans-serif; 
                background: var(--bg); 
                color: var(--text); 
                margin: 0; 
                display: flex; 
                justify-content: center; 
                align-items: center; 
                height: 100vh;
                overflow: hidden;
            }
            .container {
                background: var(--card-bg);
                padding: 3rem;
                border-radius: 24px;
                box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5);
                text-align: center;
                max-width: 500px;
                width: 90%;
                border: 1px solid rgba(255,255,255,0.1);
                animation: fadeIn 0.8s ease-out;
            }
            @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
            h1 { margin: 0; font-size: 2.5rem; font-weight: 600; letter-spacing: -0.025em; }
            p { color: #94a3b8; margin-top: 0.5rem; font-size: 1.1rem; }
            .status-badge {
                display: inline-flex;
                align-items: center;
                gap: 0.5rem;
                background: rgba(34, 197, 94, 0.1);
                color: var(--success);
                padding: 0.5rem 1.25rem;
                border-radius: 100px;
                font-weight: 500;
                margin: 2rem 0;
                border: 1px solid rgba(34, 197, 94, 0.2);
            }
            .pulse {
                width: 8px;
                height: 8px;
                background: var(--success);
                border-radius: 50%;
                box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7);
                animation: pulse 2s infinite;
            }
            @keyframes pulse {
                0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7); }
                70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(34, 197, 94, 0); }
                100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
            }
            .footer { margin-top: 2rem; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 1.5rem; font-size: 0.875rem; color: #64748b; }
            .url { color: var(--primary); font-family: monospace; font-weight: 600; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🚀 Backend Online</h1>
            <p>Your Capstone API is running smoothly.</p>
            <div class="status-badge">
                <div class="pulse"></div>
                ${isFirebaseConnected ? 'Firebase Connected' : 'Firebase Disconnected'}
            </div>
            <div class="footer">
                Access your API at <span class="url">http://localhost:5000/api</span>
            </div>
        </div>
    </body>
    </html>
  `);
});

module.exports = app;