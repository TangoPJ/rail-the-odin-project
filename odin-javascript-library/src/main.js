const form = document.querySelector('#libraryForm');

const myLibrary = [];

function Book(title, author, pages, read) {
  this.id = crypto.randomUUID();
  this.title = title;
  this.author = author;
  this.pages = pages;
  this.read = read;
}

Book.prototype.toggleRead = function () {
  this.read = !this.read;
};

function addBookToLibrary(title, author, pages, read) {
  const book = new Book(title, author, pages, read);
  myLibrary.push(book);
  return book;
}

function removeBookFromLibrary(id) {
  const index = myLibrary.findIndex((book) => book.id === id);
  if (index !== -1) myLibrary.splice(index, 1);
}

function displayBooks(root) {
  root.innerHTML = '';
  myLibrary.forEach(({ id, title, pages, author, read }) => {
    const tr = document.createElement('tr');
    tr.dataset.id = id;
    [id, author, title, pages, read].forEach((value) => {
      const td = document.createElement('td');
      td.textContent = value;
      tr.appendChild(td);
    });
    const actionsTd = document.createElement('td');
    const removeBtn = document.createElement('button');
    const toggleRead = document.createElement('input');
    toggleRead.dataset.action = 'onRead';
    toggleRead.checked = read;
    toggleRead.setAttribute('type', 'checkbox');
    removeBtn.textContent = 'Remove';
    removeBtn.dataset.action = 'remove';
    actionsTd.appendChild(removeBtn);
    actionsTd.appendChild(toggleRead);
    tr.appendChild(actionsTd);
    root.appendChild(tr);
  });
}

const mockBooks = [
  { title: '1984', author: 'George Orwell', pages: 328, read: false },
  { title: 'Dune', author: 'Frank Herbert', pages: 688, read: true },
  { title: 'The Hobbit', author: 'J.R.R. Tolkien', pages: 310, read: false },
  { title: 'Clean Code', author: 'Robert C. Martin', pages: 464, read: true },
];

mockBooks.forEach((book) =>
  addBookToLibrary(book.title, book.author, book.pages, book.read)
);

const root = document.querySelector('#library');

displayBooks(root);

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const formValues = Object.fromEntries(formData.entries());

  if (!formValues.title.trim() || !formValues.author.trim()) return;

  addBookToLibrary(
    formValues.title,
    formValues.author,
    Number(formValues.pages),
    formValues.read === 'on'
  );

  e.target.reset();

  displayBooks(root);
});

root.addEventListener('click', (e) => {
  if (e.target.dataset.action === 'remove') {
    const tr = e.target.closest('tr');
    removeBookFromLibrary(tr.dataset.id);
    displayBooks(root);
  }
  if (e.target.dataset.action === 'onRead') {
    const tr = e.target.closest('tr');
    const book = myLibrary.find((book) => book.id === tr.dataset.id);
    if (book) {
      book.toggleRead();
    }
    displayBooks(root);
  }
});
