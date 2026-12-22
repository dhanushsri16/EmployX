const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    bookname: String,
    bookId: Number,
    department: String,
    cost: Number
});

module.exports = mongoose.model('Book', bookSchema);