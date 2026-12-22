const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
    name: String,
    employeeId: Number,
    department: String,
    salary: Number,
    email: String
});

module.exports = mongoose.model('Employee', employeeSchema);