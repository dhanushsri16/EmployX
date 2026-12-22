
const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    rollno: {
        type: Number,
        required: true
    },

    department: {
        type: String,
        required: true
    },

    mark: {
        type: Number,
        required: true
    }

});

module.exports = mongoose.model('Student', studentSchema);
