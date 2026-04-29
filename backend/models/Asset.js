const mongoose = require('mongoose');

const AssetSchema = new mongoose.Schema({
    itemName: { type: String, required: true },
    quantity: { type: Number, required: true },
    condition: { type: String, enum: ['Good', 'Damaged', 'Need Repair'], default: 'Good' },
    addedDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Asset', AssetSchema);