// 홈에서 고른 책(script.js가 저장)의 네모를 숨기고 그 자리에 책 이름을 보여 줌.
// 여기서 네모를 누르면 그 책으로 바뀌고, 홈에 돌아가도 그 책의 테마가 적용됨
const STORAGE_KEY = "nodoksang:selectedBook";
const shelfBooks = document.querySelectorAll(".bookshelf .book");

function selectBook(title) {
  shelfBooks.forEach((book) => {
    const selected = book.title === title;
    book.classList.toggle("is-selected", selected);
    book.textContent = selected ? book.title : "";
  });
  try {
    sessionStorage.setItem(STORAGE_KEY, title);
  } catch (error) {
    // 저장소를 쓸 수 없는 환경에서는 건너뜀
  }
}

shelfBooks.forEach((book) => {
  book.addEventListener("click", () => selectBook(book.title));
});

let savedTitle = null;
try {
  // 새로고침이면 고른 책을 지우고 처음(모두 네모)부터 시작
  if (performance.getEntriesByType("navigation")[0]?.type === "reload") {
    sessionStorage.removeItem(STORAGE_KEY);
  }
  savedTitle = sessionStorage.getItem(STORAGE_KEY);
} catch (error) {
  // 저장소를 쓸 수 없는 환경에서는 아무것도 하지 않음
}
if (savedTitle) selectBook(savedTitle);
