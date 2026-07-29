const express = require("express");
const router = express.Router();
const User = require("../models/User");

router.get("/", async (req, res) => {

    try {

        const limit = parseInt(req.query.limit) || 5;
        const cursor = req.query.cursor;

        let query = {};

        if (cursor) {
            query._id = {
                $gt: cursor
            };
        }

        const users = await User.find(query)
            .sort({ _id: 1 })
            .limit(limit);

        const nextCursor =
            users.length > 0
                ? users[users.length - 1]._id
                : null;

        res.json({
            nextCursor,
            data: users
        });

    } catch (err) {

        res.status(500).json({
            message: err.message
        });

    }

});

module.exports = router;