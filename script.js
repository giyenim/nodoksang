// 페이지 글자 색 3종을 책 네모의 data-colors(색 3개, 순서대로)로 정함
const colorNames = ["--color-first", "--color-second", "--color-third"];
const books = document.querySelectorAll("[data-colors]");
const headerBooks = document.querySelectorAll(".header-book");

// 헤더 책의 책등 제목과 책 네모의 한글 제목으로 짝을 맞춤
const headerTitle = (headerBook) =>
  headerBook.querySelector(".header-book__spine")?.textContent.trim();
const bookTitle = (book) => book.querySelector(".title")?.textContent.trim();

function applyColors(book) {
  const colors = (book.dataset.colors || "").split(" ");
  colorNames.forEach((varName, i) => {
    if (colors[i])
      document.documentElement.style.setProperty(varName, colors[i]);
  });

  // 테마가 정해졌음을 표시 → main이 나타남 (style.css의 .has-theme)
  document.documentElement.classList.add("has-theme");

  // 같은 제목의 헤더 책에 is-selected 표시 (header.css 참고)
  const title = bookTitle(book);
  headerBooks.forEach((headerBook) => {
    headerBook.classList.toggle(
      "is-selected",
      headerTitle(headerBook) === title,
    );
  });

  saveSelectedTitle(title);
}

// 고른 책 제목은 홈과 credit 페이지가 같이 씀 (credit/credit.js).
// sessionStorage라서 같은 탭에서 페이지를 오갈 때만 이어지고, 새로 들어오거나 새로고침하면 테마 없이 시작
const STORAGE_KEY = "nodoksang:selectedBook";

function saveSelectedTitle(title) {
  try {
    sessionStorage.setItem(STORAGE_KEY, title);
  } catch (error) {
    // 저장소를 쓸 수 없는 환경에서는 건너뜀
  }
}

function loadSelectedTitle() {
  try {
    // 새로고침이면 고른 책을 지우고 처음(테마 없음)부터 시작
    if (performance.getEntriesByType("navigation")[0]?.type === "reload") {
      sessionStorage.removeItem(STORAGE_KEY);
    }
    return sessionStorage.getItem(STORAGE_KEY);
  } catch (error) {
    return null;
  }
}

// 첫 화면: 이전에 고른 책(credit 페이지에서 고른 책 포함)이 있으면 그 테마로 바로 시작.
// 없으면 테마 없이(모두 검은색, main 숨김) 시작하고, 헤더 책을 눌러 고르면 테마가 정해짐
const savedBook = [...books].find((b) => bookTitle(b) === loadSelectedTitle());
if (savedBook) applyColors(savedBook);

books.forEach((book) => {
  book.addEventListener("click", () => applyColors(book));
});

// 헤더 책을 누르면 같은 제목의 책 네모 색으로
headerBooks.forEach((headerBook) => {
  const book = [...books].find((b) => bookTitle(b) === headerTitle(headerBook));
  if (book) headerBook.addEventListener("click", () => applyColors(book));
});
