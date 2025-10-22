const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'books.json');

app.use(express.json());

function readBooksFile() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading books.json:', err);
    return [];
  }
}


function writeBooksFile(books) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(books, null, 2));
    return true;
  } catch (err) {
    console.error('Error writing books.json:', err);
    return false;
  }
}


app.get('/books', (req, res) => {
  const books = readBooksFile();
  res.json(books);
});


app.get('/books/available', (req, res) => {
  const books = readBooksFile();
  const availableBooks = books.filter(book => book.available);
  res.json(availableBooks);
});


app.post('/books', (req, res) => {
  const { title, author, available } = req.body;
  if (!title || !author || typeof available !== 'boolean') {
    return res.status(400).json({ error: 'Invalid book data' });
  }

  const books = readBooksFile();
  const newId = books.length > 0 ? Math.max(...books.map(b => b.id)) + 1 : 1;
  const newBook = { id: newId, title, author, available };

  books.push(newBook);
  if (writeBooksFile(books)) {
    res.status(201).json(newBook);
  } else {
    res.status(500).json({ error: 'Failed to save book' });
  }
});


app.put('/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { title, author, available } = req.body;

  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

  const books = readBooksFile();
  const bookIndex = books.findIndex(b => b.id === id);

  if (bookIndex === -1) return res.status(404).json({ error: 'Book not found' });

  const updatedBook = { ...books[bookIndex] };
  if (title !== undefined) updatedBook.title = title;
  if (author !== undefined) updatedBook.author = author;
  if (available !== undefined) updatedBook.available = available;

  books[bookIndex] = updatedBook;

  if (writeBooksFile(books)) {
    res.json(updatedBook);
  } else {
    res.status(500).json({ error: 'Failed to update book' });
  }
});

// DELETE 
app.delete('/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

  const books = readBooksFile();
  const filteredBooks = books.filter(b => b.id !== id);

  if (books.length === filteredBooks.length) {
    return res.status(404).json({ error: 'Book not found' });
  }

  if (writeBooksFile(filteredBooks)) {
    res.json({ message: 'Book deleted successfully' });
  } else {
    res.status(500).json({ error: 'Failed to delete book' });
  }
});

app.listen(PORT, () => console.log("Server running  "));
