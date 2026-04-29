const mongoose = require('mongoose');

const WelfareSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    nic: { type: String, required: true, unique: true },
    householdNo: { type: String, required: true },
    type: { type: String, enum: ['Aswasuma', 'Samurdhi', 'Elderly Allowance'], required: true },
    amount: { type: Number, default: 0 },
    // 04 වැනි සාමාජිකයාගේ කොටස සඳහා අලුතින් එක් කළා
    income: { type: Number, required: true, default: 0 }, 
    status: { type: String, enum: ['Active', 'Suspended'], default: 'Suspended' }
}, { timestamps: true });

module.exports = mongoose.model('Welfare', WelfareSchema);