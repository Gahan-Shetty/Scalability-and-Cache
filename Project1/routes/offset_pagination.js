const express = require("express");
const router = express.Router();
const User = require("../models/User");

router.get("/", async (req, res) => {

    try {

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 5;

        const skip = (page - 1) * limit;

        const users = await User.find()
            .skip(skip)
            .limit(limit);

        const totalUsers = await User.countDocuments();

        res.json({
            currentPage: page,
            limit,
            totalUsers,
            totalPages: Math.ceil(totalUsers / limit),
            data: users
        });

    } catch (err) {

        res.status(500).json({
            message: err.message
        });

    }

});

module.exports = router;