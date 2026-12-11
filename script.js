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

// data-reveal이 있는 글자를 누르면, 그 글자(를 감싼 article)는 사라지고
// data-reveal 값과 같은 id의 숨겨진 내용이 나타남
document.querySelectorAll("[data-reveal]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const target = document.getElementById(trigger.dataset.reveal);
    if (!target) return;
    target.hidden = false;
    (trigger.closest("article") || trigger).hidden = true;
  });
});

// '2025 to 2026.'처럼 .color-letters가 붙은 글자는 한 글자씩 책 테마 색 중 하나로 보이고,
// 1초마다 색이 바뀜. 한 번에 같은 색이 두 글자에 쓰이지 않음 (띄어쓰기는 제외)
const themeColors = [
  ...new Set(
    [...books].flatMap((book) => (book.dataset.colors || "").toUpperCase().split(" ").filter(Boolean)),
  ),
];

document.querySelectorAll(".color-letters").forEach((element) => {
  const text = element.textContent;
  element.setAttribute("aria-label", text);
  element.textContent = "";
  const letters = [...text]
    .map((char) => {
      const span = document.createElement("span");
      span.textContent = char;
      span.setAttribute("aria-hidden", "true");
      element.append(span);
      return char.trim() ? span : null;
    })
    .filter(Boolean);

  function paint() {
    // 색을 섞은 뒤 앞에서부터 글자 수만큼 써서 겹치지 않게 함
    const shuffled = [...themeColors];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    letters.forEach((span, i) => {
      span.style.color = shuffled[i % shuffled.length];
    });
  }

  paint();
  setInterval(paint, 1000);
});
