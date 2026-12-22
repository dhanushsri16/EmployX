const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const cors = require('cors');



const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const studentRoutes = require('./Routes/studentRoutes');
const employeeRoutes = require('./Routes/employeeRoutes');
const bookRoutes = require('./Routes/bookRoutes');
const authRoutes = require('./Routes/authRoutes');


const app = express();
app.use(cors());

app.use(express.json());
app.use(studentRoutes);
app.use(employeeRoutes);
app.use(bookRoutes);
app.use(authRoutes);

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected Successfully");

        app.listen(process.env.PORT || 3000, () => {
            console.log("Server running on port 3000");
        });

    } catch (error) {
        console.log("MongoDB connection failed:", error);
    }
}

connectDB();