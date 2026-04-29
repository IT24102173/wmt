const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');

const OFFICIAL_KEY = "SL-GOV-2026"; 

// --- 🟢 Validation Function එක ---
const validateUserData = (data, isProxy = false) => {
    const { fullName, nic, password, district, divisionalSecretariat, gnDivision, role, securityKey } = data;
    let errors = {};

    if (!fullName) errors.fullName = "සම්පූර්ණ නම ඇතුළත් කරන්න.";
    if (!nic) errors.nic = "NIC අංකය ඇතුළත් කරන්න.";
    if (!password) errors.password = "මුරපදයක් ඇතුළත් කරන්න.";
    
    const nicRegex = /^(?:[0-9]{9}[vVxX]|[0-9]{12})$/ ;
    if (nic && !nicRegex.test(nic)) errors.nic = "අවලංගු NIC අංකයකි.";
    if (password && password.length < 4) errors.password = "මුරපදය කෙටියි.";

    // Register වෙද්දී පමණක් ප්‍රදේශය පරීක්ෂා කරයි
    if (!isProxy) {
        if (!district || district.toLowerCase() !== "monaragala") errors.district = "මොනරාගල දිස්ත්‍රික්කයට පමණක් සීමා වේ.";
        if (!divisionalSecretariat || divisionalSecretariat.toLowerCase() !== "bibile") errors.divisionalSecretariat = "බිබිලේ ප්‍රා.ලේ. කොට්ඨාසයට පමණක් සීමා වේ.";
        if (!gnDivision || gnDivision.toLowerCase() !== "kotagama") errors.gnDivision = "කොටගම වසමට පමණක් සීමා වේ.";
    }
    
    return errors;
};

// --- 🟢 1. සාමාන්‍ය Register (Self Signup) ---
router.post('/register', async (req, res) => {
    const errors = validateUserData(req.body);
    if (Object.keys(errors).length > 0) return res.status(400).json({ errors });

    try {
        const { fullName, nic, email, password, role, district, divisionalSecretariat, gnDivision, securityKey } = req.body;
        
        let user = await User.findOne({ nic });
        if (user) return res.status(400).json({ errors: { nic: "මෙම NIC අංකය දැනටමත් ඇත." } });

        // නිලධාරියෙක් නම් Security Key එක බැලීම
        if (role === 'officer' && securityKey !== OFFICIAL_KEY) {
            return res.status(400).json({ errors: { securityKey: "වැරදි ආරක්ෂිත කේතයකි!" } });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({ 
            fullName, nic, email, password: hashedPassword, role, district, divisionalSecretariat, gnDivision
        });

        await newUser.save();
        res.status(201).json({ msg: 'ලියාපදිංචිය සාර්ථකයි!' });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error' });
    }
});

// --- 🟢 2. Proxy Register (නිලධාරියා හෝ පවුලේ සාමාජිකයා විසින් ඇතුළත් කිරීම) ---
router.post('/proxy-register', async (req, res) => {
    const errors = validateUserData(req.body, true);
    if (Object.keys(errors).length > 0) return res.status(400).json({ errors });

    try {
        const { fullName, nic, password, officerId, relationship } = req.body;

        let user = await User.findOne({ nic });
        if (user) return res.status(400).json({ msg: "මෙම පුද්ගලයා දැනටමත් ලියාපදිංචි කර ඇත." });

        // ලියාපදිංචි කරන පුද්ගලයාගේ (ග්‍රාම නිලධාරී හෝ පවුලේ කෙනා) විස්තර ගැනීම
        const creator = await User.findById(officerId);
        if (!creator) return res.status(404).json({ msg: "ලියාපදිංචි කරන්නා හඳුනාගත නොහැක." });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            fullName, nic, 
            email: `proxy_${nic}@villageflow.lk`, 
            password: hashedPassword, 
            role: 'citizen',
            // පවුලේ කෙනෙක් නම් relationship එක වැටේ, ග්‍රාම නිලධාරී නම් null වේ
            relationship: relationship || null, 
            district: creator.district, 
            divisionalSecretariat: creator.divisionalSecretariat, 
            gnDivision: creator.gnDivision,
            createdBy: officerId 
        });

        await newUser.save();
        res.json({ msg: 'ලියාපදිංචිය සාර්ථකයි!' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'දෝෂයක් සිදුවිය.' });
    }
});

// --- 🟢 3. Login ---
router.post('/login', async (req, res) => {
    const { nic, password } = req.body;
    try {
        let user = await User.findOne({ nic });
        if (!user) return res.status(400).json({ errors: { nic: "NIC අංකය වැරදියි!" } });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ errors: { password: "මුරපදය වැරදියි!" } });

        res.json({ user });
    } catch (err) {
        res.status(500).json({ msg: 'Server Error' });
    }
});

// --- 🟢 4. Update Profile ---
router.put('/update/:id', async (req, res) => {
    try {
        const { fullName } = req.body;
        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            { $set: { fullName } },
            { new: true }
        );
        res.json({ user: updatedUser });
    } catch (err) {
        res.status(500).json({ msg: "Update failed" });
    }
});

// --- 🟢 5. Delete Account ---
router.delete('/delete/:id', async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.json({ msg: "සාර්ථකව ඉවත් කරන ලදී." });
    } catch (err) {
        res.status(500).json({ msg: "Delete failed" });
    }
});

module.exports = router;