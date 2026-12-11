// footer의 화살표 공 (홈과 credit 페이지가 같이 씀)
// 누르면 화면 왼쪽 가장자리를 따라 반대쪽 끝까지 일정한 속도로 굴러감. 페이지는 스크롤하지 않음.
// 공이 지나가면서 맨 위 글자(노벨독자를 위한 웹사이트)와 맨 아래 글자(크레딧)가 바뀌고,
// 반대쪽 끝에 닿으면 footer의 data-href 페이지로 이동.
// 공의 처음 자리: 홈은 맨 위, credit 페이지는 맨 아래(footer의 data-start="bottom")
const footer = document.querySelector("footer");
const ball = document.querySelector(".footer-ball");
const startLabel = document.querySelector(".footer-label-start");
const endLabel = document.querySelector(".footer-label-end");

if (ball && startLabel && endLabel) {
  const SPEED = 150; // 굴러가는 속도 (px/초)
  const startsAtBottom = footer.dataset.start === "bottom";
  let atBottom = startsAtBottom;
  let rafId = null;

  const bottomDistance = () => window.innerHeight - ball.offsetWidth;

  // footer를 시계방향 90도 돌려 두었으므로 translateX가 화면에서는 아래쪽
  function moveBall(distance, animate) {
    const size = ball.offsetWidth;
    // 실제로 굴러간 바퀴 수 = 굴러간 거리 ÷ 공 둘레
    const turns = distance / (Math.PI * size);
    // 끝에서 화살표가 정확히 반대(180°)를 향하도록, 가장 가까운 "n바퀴 반"으로 맞춤.
    // 차이는 최대 반 바퀴라 전체 회전에 고르게 나뉘어 눈에 띄지 않음. 맨 위(거리 0)에서는 0바퀴
    const angle = distance === 0 ? 0 : (Math.round(turns - 0.5) + 0.5) * 360;
    // 등속도: 거리 ÷ 속도만큼의 시간 동안 linear로 이동
    ball.style.transition = animate
      ? `transform ${bottomDistance() / SPEED}s linear`
      : "none";
    ball.style.transform = `translateX(${distance}px) rotate(${angle}deg)`;
  }

  // '크레딧'을 공이 맨 아래에서 멈추는 자리 바로 앞(공과 글자 사이 간격만큼)에 둠
  function placeEndLabel() {
    const gap = parseFloat(getComputedStyle(ball).marginRight);
    endLabel.style.left = `${bottomDistance() - gap}px`;
  }

  // 공 가운데를 경계로, 공이 지나간 쪽(화면 위쪽)은 '노벨독자를 위한 웹사이트'를 지우고 '크레딧'을 보여 줌.
  // footer가 돌아가 있어서 화면의 세로(top, height)가 글자의 가로(left, width) 방향
  function updateWipe() {
    const ballRect = ball.getBoundingClientRect();
    const ballCenter = ballRect.top + ballRect.height / 2;

    const startRect = startLabel.getBoundingClientRect();
    const startEdge = Math.min(Math.max(ballCenter - startRect.top, 0), startRect.height);
    startLabel.style.clipPath = `inset(0 0 0 ${startEdge}px)`;

    const endRect = endLabel.getBoundingClientRect();
    const endEdge = Math.min(Math.max(ballCenter - endRect.top, 0), endRect.height);
    endLabel.style.clipPath = `inset(0 ${endRect.height - endEdge}px 0 0)`;
  }

  // 공이 움직이는 동안 매 프레임 갱신
  function loop() {
    updateWipe();
    rafId = requestAnimationFrame(loop);
  }

  ball.addEventListener("click", () => {
    atBottom = !atBottom;
    moveBall(atBottom ? bottomDistance() : 0, true);
    cancelAnimationFrame(rafId);
    loop();
  });

  ball.addEventListener("transitionend", (event) => {
    if (event.propertyName !== "transform") return;
    cancelAnimationFrame(rafId);
    updateWipe();

    // 처음 자리의 반대쪽 끝에 닿으면 이동
    const href = footer.dataset.href;
    if (href && atBottom !== startsAtBottom) {
      window.location.href = href;
    }
  });

  // 화면 높이가 바뀌면 '크레딧' 자리와, 아래에 있는 공을 새 맨 아래로 바로 옮김
  window.addEventListener("resize", () => {
    placeEndLabel();
    if (atBottom) moveBall(bottomDistance(), false);
    updateWipe();
  });

  // 뒤로 가기로 돌아왔을 때(브라우저가 이전 화면을 그대로 복원) 공을 처음 자리로 되돌림
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    atBottom = startsAtBottom;
    moveBall(atBottom ? bottomDistance() : 0, false);
    updateWipe();
  });

  // 폰트가 로드되면 글자 폭이 바뀌므로 다시 계산
  window.addEventListener("load", updateWipe);
  placeEndLabel();
  if (startsAtBottom) moveBall(bottomDistance(), false);
  updateWipe();
}
