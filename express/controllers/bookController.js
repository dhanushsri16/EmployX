const Book = require('../Schema/book');

const createBook = async (req, res) => {
    try {
        const book = await Book.create(req.body);

        res.status(201).json({
            message: "Book added successfully",
            data: book
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getBooks = async (req, res) => {
    try {
        const books = await Book.find();

        res.status(200).json({
            message: "Book details fetched successfully",
            data: books
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createBook, getBooks };