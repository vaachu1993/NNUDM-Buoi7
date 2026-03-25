var express = require('express');
var router = express.Router();
let inventoryModel = require('../schemas/inventory');

// get all
router.get('/', async function (req, res, next) {
    try {
        let result = await inventoryModel.find().populate('product');
        res.send(result);
    } catch (error) {
        res.status(500).send(error);
    }
});

// get inventory by ID
router.get('/:id', async function (req, res, next) {
    try {
        let id = req.params.id;
        let result = await inventoryModel.findById(id).populate('product');
        if (!result) {
            return res.status(404).send({ message: "ID NOT FOUND" });
        }
        res.send(result);
    } catch (error) {
        res.status(404).send({ message: "ID NOT FOUND" });
    }
});

// Add_stock
router.post('/add_stock', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        if (!product || quantity == null || quantity <= 0) {
            return res.status(400).send({ message: "Invalid product or quantity" });
        }
        
        let inventory = await inventoryModel.findOne({ product: product });
        if (!inventory) {
            return res.status(404).send({ message: "Inventory not found for this product" });
        }

        inventory.stock += quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send(error);
    }
});

// Remove_stock
router.post('/remove_stock', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        if (!product || quantity == null || quantity <= 0) {
            return res.status(400).send({ message: "Invalid product or quantity" });
        }
        
        let inventory = await inventoryModel.findOne({ product: product });
        if (!inventory) {
            return res.status(404).send({ message: "Inventory not found for this product" });
        }

        if (inventory.stock < quantity) {
            return res.status(400).send({ message: "Not enough stock" });
        }

        inventory.stock -= quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send(error);
    }
});

// reservation
router.post('/reservation', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        if (!product || quantity == null || quantity <= 0) {
            return res.status(400).send({ message: "Invalid product or quantity" });
        }
        
        let inventory = await inventoryModel.findOne({ product: product });
        if (!inventory) {
            return res.status(404).send({ message: "Inventory not found for this product" });
        }

        if (inventory.stock < quantity) {
            return res.status(400).send({ message: "Not enough stock for reservation" });
        }

        inventory.stock -= quantity;
        inventory.reserved += quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send(error);
    }
});

// sold
router.post('/sold', async function (req, res, next) {
    try {
        let { product, quantity } = req.body;
        if (!product || quantity == null || quantity <= 0) {
            return res.status(400).send({ message: "Invalid product or quantity" });
        }
        
        let inventory = await inventoryModel.findOne({ product: product });
        if (!inventory) {
            return res.status(404).send({ message: "Inventory not found for this product" });
        }

        if (inventory.reserved < quantity) {
            return res.status(400).send({ message: "Not enough reserved stock to sell" });
        }

        inventory.reserved -= quantity;
        inventory.soldCount += quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send(error);
    }
});

module.exports = router;
