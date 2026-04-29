const express = require('express');
const router = express.Router();
const Welfare = require('../models/Welfare');

// 1. සියලුම ලාභීන් ලබා ගැනීම (පවතින එක)
router.get('/all', async (req, res) => {
    try {
        const beneficiaries = await Welfare.find();
        res.json(beneficiaries);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. අලුත් ලාභියෙකු ඇතුළත් කිරීම (පවතින එක)
router.post('/add', async (req, res) => {
    try {
        const newEntry = new Welfare(req.body);
        await newEntry.save();
        res.status(201).json(newEntry);
    } catch (err) {
        res.status(500).json({ error: "ඇතුළත් කිරීම අසාර්ථකයි" });
    }
});

// 3. තොරතුරු යාවත්කාලීන කිරීම (පවතින එක)
router.put('/update/:id', async (req, res) => {
    try {
        const updated = await Welfare.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: "යාවත්කාලීන කිරීම අසාර්ථකයි" });
    }
});

// --- මින් පහත කොටස 04 වැනි සාමාජිකයාගේ අවශ්‍යතා අනුව සකස් කරන ලදී ---

// 4. ලාභියෙකු ඉවත් කිරීම (Officer interface to manage beneficiaries - Add/Update/Remove)
router.delete('/delete/:id', async (req, res) => {
    try {
        await Welfare.findByIdAndDelete(req.params.id);
        res.json({ message: "සාර්ථකව ඉවත් කළා" });
    } catch (err) {
        res.status(500).json({ error: "ඉවත් කිරීම අසාර්ථකයි" });
    }
});

// 5. පුරවැසියන් සහනාධාර ඉල්ලුම් කිරීම (Module for citizens to request subsidies)
router.post('/apply', async (req, res) => {
    try {
        // ලේඛනයට අනුව ආදායම (income) ඇතුළත් කිරීම අනිවාර්ය වේ
        const { fullName, nic, householdNo, type, income } = req.body; 
        const newApplication = new Welfare({
            fullName,
            nic,
            householdNo,
            type,
            income, // ආදායම ගබඩා කිරීම (eligibility පරීක්ෂා කිරීමට)
            amount: 0,
            status: 'Suspended' 
        });
        await newApplication.save();
        res.status(201).json({ message: "ඉල්ලුම්පත සාර්ථකව යොමු කළා" });
    } catch (err) {
        res.status(500).json({ error: "දත්ත ඇතුළත් කිරීමේ දෝෂයකි" });
    }
});

// 6. 🛡️ Advanced Filtering (ලාභීන් ආදායම අනුව පෙරීම)
// ලේඛනයේ සඳහන් "Advanced filtering of recipients based on income" අවශ්‍යතාවයයි
router.get('/filter/income/:maxIncome', async (req, res) => {
    try {
        const maxIncome = parseInt(req.params.maxIncome);
        // $lte යනු Less Than or Equal (ලබාදෙන ආදායමට සමාන හෝ අඩු පිරිස සොයයි)
        const eligibleBeneficiaries = await Welfare.find({ income: { $lte: maxIncome } });
        res.json(eligibleBeneficiaries);
    } catch (err) {
        res.status(500).json({ error: "පෙරහන් කිරීමේ දෝෂයකි" });
    }
});

module.exports = router;