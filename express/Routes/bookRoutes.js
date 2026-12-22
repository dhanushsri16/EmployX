const express = require('express');
const router = express.Router();

const {
    createBook,
    getBooks
} = require('../controllers/bookController');

router.post('/book', createBook);
router.get('/books', getBooks);

module.exports = router;