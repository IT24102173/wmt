const express = require('express');
const router = express.Router();
const Asset = require('../models/Asset'); 
const AuditLog = require('../models/AuditLog'); // ✅ AuditLog model එක මෙතැනට අවශ්‍යයි

// [CREATE] - නව වත්කමක් ඇතුළත් කිරීම
router.post('/add', async (req, res) => {
    try {
        const { itemName, quantity, condition } = req.body;
        const newAsset = new Asset({ itemName, quantity, condition });
        await newAsset.save();

        // ✅ Member 03: Audit Log එකක් නිර්මාණය කිරීම
        const newLog = new AuditLog({
            action: `Added New Asset: ${itemName} (Qty: ${quantity})`,
            officerName: "Inventory Admin", // ලොග් වී සිටින අයගේ නම මෙතැනට ගත හැක
            targetNic: "INVENTORY",
            timestamp: new Date()
        });
        await newLog.save();

        res.status(201).json(newAsset);
    } catch (err) {
        res.status(500).json({ error: "ඇතුළත් කිරීම අසාර්ථකයි: " + err.message });
    }
});

// [READ] - සියලුම වත්කම් ලබා ගැනීම
router.get('/all', async (req, res) => {
    try {
        const assets = await Asset.find().sort({ addedDate: -1 });
        res.json(assets);
    } catch (err) {
        res.status(500).json({ error: "දත්ත ලබාගැනීම අසාර්ථකයි" });
    }
});

// [UPDATE]
router.put('/update/:id', async (req, res) => {
    try {
        const updatedAsset = await Asset.findByIdAndUpdate(req.params.id, req.body, { new: true });
        
        // ✅ Member 03: Audit Log එකක් නිර්මාණය කිරීම
        const updateLog = new AuditLog({
            action: `Updated Asset: ${updatedAsset.itemName} (Status: ${updatedAsset.condition})`,
            officerName: "Inventory Admin",
            targetNic: "INVENTORY",
            timestamp: new Date()
        });
        await updateLog.save();

        res.json(updatedAsset);
    } catch (err) {
        res.status(500).json({ error: "යාවත්කාලීන කිරීම අසාර්ථකයි" });
    }
});

// [DELETE]
router.delete('/delete/:id', async (req, res) => {
    try {
        const assetToDelete = await Asset.findById(req.params.id);
        const itemName = assetToDelete ? assetToDelete.itemName : "Unknown Asset";
        
        await Asset.findByIdAndDelete(req.params.id);

        // ✅ Member 03: Audit Log එකක් නිර්මාණය කිරීම
        const deleteLog = new AuditLog({
            action: `Removed Asset from Inventory: ${itemName}`,
            officerName: "Inventory Admin",
            targetNic: "INVENTORY",
            timestamp: new Date()
        });
        await deleteLog.save();

        res.json({ msg: "වත්කම සාර්ථකව මකා දමන ලදී" });
    } catch (err) {
        res.status(500).json({ error: "මකා දැමීම අසාර්ථකයි" });
    }
});

module.exports = router;