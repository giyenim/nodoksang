// 글자 색 3종(--color-first, --color-second, --color-third)은 책 네모의 data-colors(색 3개, 순서대로)로 정함
const colorNames = ['--color-first', '--color-second', '--color-third'];
const books = document.querySelectorAll('[data-colors]');
const headerBooks = document.querySelectorAll('.header-book');

// 헤더 책의 책등 제목과 책 네모의 한글 제목으로 짝을 맞춤
const headerTitle = (headerBook) => headerBook.querySelector('.header-book__spine')?.textContent.trim();
const bookTitle = (book) => book.querySelector('.title')?.textContent.trim();

function applyColors(book) {
  const colors = (book.dataset.colors || '').split(' ');
  colorNames.forEach((varName, i) => {
    if (colors[i]) document.documentElement.style.setProperty(varName, colors[i]);
  });

  // 선택된 헤더 책 표시 (header--select-only 페이지에서는 이 책만 색을 쓰고 나머지는 검은색, header.css 참고)
  const title = bookTitle(book);
  headerBooks.forEach((headerBook) => {
    headerBook.classList.toggle('is-selected', headerTitle(headerBook) === title);
  });
}

// 첫 화면: 책 중 하나를 랜덤으로 골라 그 책의 색으로 시작
if (books.length) {
  applyColors(books[Math.floor(Math.random() * books.length)]);
}

// 본문의 책 네모를 누르면 그 책의 색으로 바꿈
books.forEach((book) => {
  book.addEventListener('click', () => applyColors(book));
});

// 헤더 책 더미의 책을 누르면 같은 제목의 책 네모를 찾아 그 책의 색으로 바꿈
headerBooks.forEach((headerBook) => {
  const book = [...books].find((b) => bookTitle(b) === headerTitle(headerBook));
  if (book) headerBook.addEventListener('click', () => applyColors(book));
});
