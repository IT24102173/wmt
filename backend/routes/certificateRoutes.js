const express = require('express');
const router = express.Router();
const multer = require('multer');
const nodemailer = require('nodemailer');
const mongoose = require('mongoose');
const Certificate = require('../models/Certificate');
const AuditLog = require('../models/AuditLog');

// Nodemailer සැකසුම්
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'itprojectgroup6kandyuni@gmail.com', 
        pass: 'xpbvguozuxopxfvn' 
    }
});

// Multer සැකසුම්
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// ---------------------------------------------------------
// 📊 MEMBER 3: ANALYTICAL DATA API
// ---------------------------------------------------------
router.get('/analytics/summary', async (req, res) => {
    try {
        const total = await Certificate.countDocuments();
        const approved = await Certificate.countDocuments({ status: 'Approved' });
        const rejected = await Certificate.countDocuments({ status: 'Rejected' });
        const pending = await Certificate.countDocuments({ status: 'Pending' });
        res.json({ total, approved, rejected, pending });
    } catch (err) {
        res.status(500).json({ error: "Analytics දත්ත ලබාගැනීම අසාර්ථකයි" });
    }
});

router.get('/audit-logs', async (req, res) => {
    try {
        const logs = await AuditLog.find().sort({ timestamp: -1 }).limit(20);
        res.json(logs);
    } catch (err) {
        res.status(500).json({ error: "Audit Logs ලබාගැනීම අසාර්ථකයි" });
    }
});

// ---------------------------------------------------------
// [CREATE] සහතිකයක් සඳහා අයදුම් කිරීම (Updated with Multi-File Support)
// ---------------------------------------------------------
router.post('/apply', upload.fields([
    { name: 'utilityBill', maxCount: 1 },
    { name: 'memberNicImage', maxCount: 1 }
]), async (req, res) => {
    try {
        const { 
            nic, 
            certificateType, 
            userId, 
            memberName, 
            relationship, 
            applyFor, 
            isManual, 
            address 
        } = req.body;

        // Files ලබා ගැනීම
        const utilityBillFile = req.files['utilityBill'] ? req.files['utilityBill'][0] : null;
        const memberNicFile = req.files['memberNicImage'] ? req.files['memberNicImage'][0] : null;

        if (!utilityBillFile) return res.status(400).json({ error: "අවශ්‍ය ලේඛන (Utility Bill) ඇතුළත් කර නැත." });

        const newApp = new Certificate({
            userId: new mongoose.Types.ObjectId(userId),
            nic, 
            certificateType,
            memberName: memberName || "Self",
            relationship: relationship || "Self",
            applyFor: applyFor || "Self",
            isManual: isManual === 'true',
            address: address || "",
            utilityBillPath: utilityBillFile.path,
            memberNicPath: memberNicFile ? memberNicFile.path : null // Member NIC එක තිබේ නම් පමණක් save වේ
        });

        await newApp.save();
        res.status(201).json({ msg: "අයදුම්පත සාර්ථකව යොමු කළා!", appId: newApp._id });
    } catch (err) {
        console.error("Apply Error:", err);
        res.status(500).json({ error: "අයදුම්පත යැවීම අසාර්ථකයි: " + err.message });
    }
});

// ---------------------------------------------------------
// [UPDATE] තත්ත්වය වෙනස් කිරීම + AUDIT LOGGING
// ---------------------------------------------------------
router.put('/update/:id', async (req, res) => {
    try {
        const { status, rejectReason, officerName } = req.body;

        const updatedApp = await Certificate.findByIdAndUpdate(
            req.params.id, 
            { status, rejectReason: status === 'Rejected' ? rejectReason : "" }, 
            { new: true }
        ).populate('userId', 'email fullName');

        if (!updatedApp) return res.status(404).json({ msg: "අයදුම්පත සොයාගත නොහැක." });

        const newLog = new AuditLog({
            action: `${updatedApp.certificateType} සහතිකය ${status} කරන ලදී.`,
            officerName: officerName || "ග්‍රාම නිලධාරී",
            targetNic: updatedApp.nic
        });
        await newLog.save();

        if (updatedApp.userId && updatedApp.userId.email) {
            try {
                let mailOptions = {
                    from: '"VillageFlow Portal" <itprojectgroup6kandyuni@gmail.com>',
                    to: updatedApp.userId.email,
                    subject: status === 'Approved' ? 'VillageFlow - සහතිකය අනුමතයි' : 'VillageFlow - අයදුම්පත ප්‍රතික්ෂේපයි',
                    html: `<h3>VillageFlow දැනුම්දීම</h3>
                           <p>ආයුබෝවන් ${updatedApp.userId.fullName},</p>
                           <p>ඔබගේ <b>${updatedApp.certificateType}</b> සහතිකයේ තත්ත්වය: <b>${status}</b></p>
                           ${status === 'Rejected' ? `<p style="color:red">ප්‍රතික්ෂේප වීමට හේතුව: ${rejectReason}</p>` : '<p>දැන් ඔබට වෙබ් අඩවිය හරහා සහතිකය ලබාගත හැක.</p>'}`
                };
                await transporter.sendMail(mailOptions);
            } catch (e) { console.log("Email error ignored"); }
        }

        res.json({ msg: "තත්ත්වය යාවත්කාලීන කර Audit Log එකක් සාදන ලදී.", updatedApp });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ---------------------------------------------------------
// [READ ALL] සහ [DELETE] (වෙනස් කර නැත)
// ---------------------------------------------------------
router.get('/all', async (req, res) => {
    try {
        const apps = await Certificate.find()
            .populate('userId', 'fullName email')
            .sort({ appliedDate: -1 });
        res.json(apps);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/delete/:id', async (req, res) => {
    try {
        await Certificate.findByIdAndDelete(req.params.id);
        res.json({ msg: "අයදුම්පත සාර්ථකව මකා දමන ලදී." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/send-pdf-email', async (req, res) => {
    const { email, pdfBase64, nic, certType } = req.body;
    try {
        const base64Data = pdfBase64.includes("base64,") ? pdfBase64.split("base64,")[1] : pdfBase64;
        const mailOptions = {
            from: '"VillageFlow Portal" <itprojectgroup6kandyuni@gmail.com>',
            to: email,
            subject: `ඔබේ ${certType} සහතිකය - VillageFlow`,
            attachments: [{ filename: `${certType}_${nic}.pdf`, content: base64Data, encoding: 'base64' }]
        };
        await transporter.sendMail(mailOptions);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: "Email failure" }); }
});

module.exports = router;