const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// --- 1. Middleware ---
app.use(cors()); 

// 🛑 ඉතා වැදගත්: PDF සහ අනෙකුත් විශාල දත්ත (Base64) Backend එකට ලබා ගැනීමට 
// ශරීරයේ දත්ත සීමාව (Body Limit) වැඩි කිරීම මෙහිදී සිදු කෙරේ.
app.use(express.json({ limit: '50mb' })); 
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// --- 2. Static Folder ---
// 'uploads' folder එකෙහි ඇති පින්තූර සහ ලිපිගොනු පද්ධතියට හඳුන්වා දීම
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- 3. Routes ---
// ඔයාගේ පවතින සියලුම API සම්බන්ධතා මෙහි ඇතුළත් කර ඇත
app.use('/api/auth', require('./routes/auth')); 
app.use('/api/users', require('./routes/userRoutes')); // AI User Verification සඳහා
app.use('/api/certificates', require('./routes/certificateRoutes')); // Certificates සහ Email සඳහා

// ✅ Member 3: ග්‍රාමීය වත්කම් කළමනාකරණය සඳහා අලුතින් එක් කළ Route එක
app.use('/api/assets', require('./routes/assets')); 

// ✅ Member 4: සහනාධාර හා සුභසාධන කළමනාකරණය (Aswasuma/Samurdhi) සඳහා එක් කළ Route එක
app.use('/api/welfare', require('./routes/welfareRoutes'));

// --- 4. Database Connection ---
// Local MongoDB සමඟ සම්බන්ධ වීම
mongoose.connect('mongodb://127.0.0.1:27017/VillageFlowDB')
    .then(() => console.log("✅ MongoDB Connected Locally!"))
    .catch(err => console.log("❌ DB Error: ", err));

// මූලික පරීක්ෂණ Route එක
app.get('/', (req, res) => res.send("VillageFlow Backend Running Successfully!"));

app.use('/api/notices', require('./routes/noticeRoutes'));

app.use('/api/appointments', require('./routes/appointments'));

const auditRoutes = require('./routes/auditRoutes');
app.use('/api/audit', auditRoutes);

// --- 5. Server Start ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server started on port ${PORT}`);
    console.log(`📁 Static files serving from: ${path.join(__dirname, 'uploads')}`);
});