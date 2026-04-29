const express = require('express');
const router = express.Router();
const Notice = require('../models/Notice');

// 1. සියලුම නිවේදන ලබා ගැනීම
router.get('/all', async (req, res) => {
    try {
        const notices = await Notice.find().sort({ postedDate: -1 }); 
        res.json(notices);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 2. අලුත් නිවේදනයක් ඇතුළත් කිරීම (භාෂා 3ම සහිතව)
router.post('/add', async (req, res) => {
    const notice = new Notice({
        title: req.body.title,
        desc_si: req.body.desc_si, // සිංහල
        desc_ta: req.body.desc_ta, // දෙමළ
        desc_en: req.body.desc_en, // ඉංග්‍රීසි
        category: req.body.category,
        priority: req.body.priority
    });

    try {
        const newNotice = await notice.save();
        res.status(201).json(newNotice);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 3. නිවේදනයක් යාවත්කාලීන කිරීම (Update/Edit)
router.put('/update/:id', async (req, res) => {
    try {
        const updatedNotice = await Notice.findByIdAndUpdate(
            req.params.id,
            {
                title: req.body.title,
                desc_si: req.body.desc_si,
                desc_ta: req.body.desc_ta,
                desc_en: req.body.desc_en,
                category: req.body.category,
                priority: req.body.priority
            },
            { new: true } // Update කළ පසු අලුත් දත්තම ආපසු ලබා දෙන්න
        );
        res.json(updatedNotice);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 4. නිවේදනයක් ඉවත් කිරීම
router.delete('/delete/:id', async (req, res) => {
    try {
        await Notice.findByIdAndDelete(req.params.id);
        res.json({ message: "නිවේදනය සාර්ථකව මකා දැමුවා" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;