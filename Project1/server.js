const express = require("express");
const mongoose = require("mongoose");

const offsetRoute = require("./routes/offset_pagination");
const cursorRoute = require("./routes/cursor_pagination");

const app = express();

mongoose.connect("mongodb://127.0.0.1:27017/paginationDB")
.then(() => console.log("MongoDB Connected"));

app.use(express.json());

app.use("/offset", offsetRoute);

app.use("/cursor", cursorRoute);

app.listen(3000, () => {
    console.log("Server Running");
});