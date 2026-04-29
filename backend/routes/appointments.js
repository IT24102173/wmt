const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const nodemailer = require('nodemailer');

// --- Nodemailer Configuration ---
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'itprojectgroup6kandyuni@gmail.com',
        pass: 'xpbv guoz uxop xfvn' // ඔයා ලබාදුන් App Password එක
    }
});

// 1. පත්වීමක් වෙන් කරවා ගැනීම
router.post('/book', async (req, res) => {
    try {
        const { userId, userName, nic, reason, date, time, userEmail } = req.body;

        const newAppointment = new Appointment({
            userId,
            userName,
            nic,
            reason,
            date,
            time,
            userEmail // Frontend එකෙන් එවන Email එක මෙතන Save වෙනවා
        });

        await newAppointment.save();
        res.status(201).json(newAppointment);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 2. සියලුම පත්වීම් ලබා ගැනීම
router.get('/all', async (req, res) => {
    try {
        const apps = await Appointment.find().sort({ createdAt: -1 });
        res.json(apps);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 3. තත්ත්වය වෙනස් කිරීම සහ Email යැවීම
router.put('/status/:id', async (req, res) => {
    try {
        const { status } = req.body;
        const updated = await Appointment.findByIdAndUpdate(
            req.params.id, 
            { status: status }, 
            { new: true }
        );

        if (updated && updated.userEmail) {
            const mailOptions = {
                from: '"Village Forum System" <itprojectgroup6kandyuni@gmail.com>',
                to: updated.userEmail,
                subject: `Appointment Status: ${status}`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; border: 1px solid #ddd; padding: 20px; border-radius: 10px;">
                        <h2 style="color: ${status === 'Approved' ? '#22c55e' : '#ef4444'}; text-align: center;">
                            Appointment ${status}
                        </h2>
                        <p>Dear <b>${updated.userName}</b>,</p>
                        <p>Your appointment request has been reviewed. Here are the details:</p>
                        <table style="width: 100%; background: #f9f9f9; padding: 10px; border-radius: 5px;">
                            <tr><td><b>Date:</b></td><td>${updated.date}</td></tr>
                            <tr><td><b>Time:</b></td><td>${updated.time}</td></tr>
                            <tr><td><b>Reason:</b></td><td>${updated.reason}</td></tr>
                            <tr><td><b>Status:</b></td><td><b style="color: ${status === 'Approved' ? '#22c55e' : '#ef4444'};">${status}</b></td></tr>
                        </table>
                        <p style="margin-top: 20px;">Thank you for using our system!</p>
                        <hr>
                        <small style="color: #777;">This is an automated message. Please do not reply.</small>
                    </div>
                `
            };

            transporter.sendMail(mailOptions, (error, info) => {
                if (error) console.log("Email Send Error:", error);
                else console.log("Email Sent Successfully: " + info.response);
            });
        }

        res.json(updated);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 4. පත්වීමක් මකා දැමීම
router.delete('/:id', async (req, res) => {
    try {
        await Appointment.findByIdAndDelete(req.params.id);
        res.json({ message: "Deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;