// 공을 클릭하면 반대쪽 끝으로 굴러감
const ball = document.querySelector('.nav-circle');
const label = document.querySelector('.nav-label');

if (ball && label) {
  const before = label.querySelector('.nav-label-before');
  const after = label.querySelector('.nav-label-after');
  const startsRight = ball.classList.contains('is-right'); // 페이지를 열었을 때 공의 위치
  let rafId = null;

  // 공 중심을 경계로 왼쪽은 '하이퍼링크', 오른쪽은 '목차'를 보여 줌
  // 공이 경계 위를 덮고 있어서 공이 글자를 지우고 새 글자를 남기는 것처럼 보임
  function updateWipe() {
    const ballRect = ball.getBoundingClientRect();
    const ballCenter = ballRect.left + ballRect.width / 2;

    // 두 글자의 폭이 다르므로 각자의 상자 기준으로 경계 위치를 계산
    const beforeRect = before.getBoundingClientRect();
    const beforeEdge = Math.min(Math.max(ballCenter - beforeRect.left, 0), beforeRect.width);
    before.style.clipPath = `inset(0 0 0 ${beforeEdge}px)`;

    const afterRect = after.getBoundingClientRect();
    const afterEdge = Math.min(Math.max(ballCenter - afterRect.left, 0), afterRect.width);
    after.style.clipPath = `inset(0 ${afterRect.width - afterEdge}px 0 0)`;
  }

  // 공이 움직이는 동안 매 프레임 갱신
  function loop() {
    updateWipe();
    rafId = requestAnimationFrame(loop);
  }

  ball.addEventListener('click', () => {
    ball.classList.toggle('is-right');
    cancelAnimationFrame(rafId);
    loop();
  });

  ball.addEventListener('transitionend', (event) => {
    if (event.propertyName !== 'left') return;
    cancelAnimationFrame(rafId);
    updateWipe();

    // 공이 처음 위치의 반대쪽에 도착하면 nav의 data-href 페이지로 이동
    const href = ball.closest('.nav').dataset.href;
    if (href && ball.classList.contains('is-right') !== startsRight) {
      window.location.href = href;
    }
  });

  // 폰트가 로드되면 글자 폭이 바뀌므로 다시 계산
  window.addEventListener('load', updateWipe);
  updateWipe();
}

// 글자 색 3종(--color-first, --color-second, --color-third)은 책 네모의 data-colors(색 3개, 순서대로)로 정함
const colorNames = ['--color-first', '--color-second', '--color-third'];
const books = document.querySelectorAll('[data-show-pile]');

function applyColors(book) {
  const colors = (book.dataset.colors || '').split(' ');
  colorNames.forEach((varName, i) => {
    if (colors[i]) document.documentElement.style.setProperty(varName, colors[i]);
  });
}

// 첫 화면: 책 중 하나를 랜덤으로 골라 그 책의 색으로 시작
if (books.length) {
  applyColors(books[Math.floor(Math.random() * books.length)]);
}

// 본문의 책 네모를 누르면 data-show-pile과 같은 이름(data-pile)의 헤더 책 더미만 보이게 하고, 그 책의 색으로 바꿈
books.forEach((book) => {
  book.addEventListener('click', () => {
    const name = book.dataset.showPile;
    document.querySelectorAll('.header-pile').forEach((pile) => {
      pile.hidden = pile.dataset.pile !== name;
    });
    applyColors(book);
  });
});
