// models/User.js
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    nic: { type: String, required: true, unique: true },
    email: { 
        type: String, 
        required: false, 
        sparse: true, 
        unique: true 
    },
    password: { type: String, required: true },
    role: { 
        type: String, 
        enum: ['citizen', 'officer', 'admin'], 
        default: 'citizen' 
    },

    // --- නව කොටස: පවුලේ සම්බන්ධතාවය ---
    // මෙහි enum භාවිතයෙන් ඔබ ඉල්ලා සිටි සාමාජිකයන්ට පමණක් සීමා කර ඇත
    relationship: {
        type: String,
        enum: ["Amma", "Thaththa", "Sahodara", "Sahodari", "Siya", "Achchi", null],
        default: null
    },

    district: { type: String, required: true },
    divisionalSecretariat: { type: String, required: true },
    gnDivision: { type: String, required: true },

    createdBy: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        default: null 
    }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);