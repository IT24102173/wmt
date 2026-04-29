const mongoose = require('mongoose');

const CertificateSchema = new mongoose.Schema({
    // userId එක ObjectId ලෙස තැබීමෙන් අපිට User ගේ විස්තර (Email/Name) ලේසියෙන් ගන්න පුළුවන්
    userId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', // මෙතන ඔයාගේ User model එකේ නම 'User' ද 'Member' ද කියලා චෙක් කරන්න
        required: true 
    },
    nic: { type: String, required: true },
    certificateType: { type: String, required: true },
    utilityBillPath: { type: String, required: true },

    // --- 👨‍👩‍👧‍👦 පවුලේ සාමාජිකයින් සහ අතිරේක දත්ත සඳහා අලුතින් එක් කළ කොටස ---
    memberName: { 
        type: String, 
        default: "" 
    }, 
    relationship: { 
        type: String, 
        default: "Self" 
    },
    applyFor: { 
        type: String, 
        default: "Self" 
    },
    isManual: { 
        type: Boolean, 
        default: false 
    },
    memberNicPath: { 
        type: String, 
        default: null 
    }, 
    address: { 
        type: String, 
        default: "" 
    },
    // -------------------------------------------------------------------

    status: { 
        type: String, 
        default: 'Pending',
        enum: ['Pending', 'Approved', 'Rejected'] // තිබිය හැකි තත්ත්වයන් 3 පමණයි
    },
    // 🛑 අලුතින් එක් කළ කොටස - මෙය නැතිව Reject Reason එක Save වෙන්නේ නැත
    rejectReason: { 
        type: String, 
        default: '' 
    },
    appliedDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Certificate', CertificateSchema);