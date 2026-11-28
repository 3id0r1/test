
document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;

  // ========================================
  // 1. 適応UI用クラスを初期化
  // ========================================
  const adaptiveClasses = [
    "adaptive-ui",
    "adaptive-medium",
    "adaptive-large",
    "adaptive-medium-miss",
    "adaptive-high-miss",
    "adaptive-menu-left",
    "adaptive-menu-right",
    "adaptive-left",
    "adaptive-right",
  ];

  body.classList.remove(...adaptiveClasses);

  // 適応UIが有効でなければ何もしない
  if (localStorage.getItem("adaptiveUIMode") !== "on") {
    console.log("適応UIはOFFです");
    return;
  }

  // ========================================
  // 2. 計測プロフィールを読み込む
  // ========================================
  let profile;

  try {
    const savedProfile = localStorage.getItem("adaptiveProfile");

    if (!savedProfile) {
      console.warn("適応プロフィールが見つかりません");
      return;
    }

    profile = JSON.parse(savedProfile);
  } catch (error) {
    console.error("適応プロフィールの読み込みに失敗しました", error);
    return;
  }

  if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
    console.warn("適応プロフィールの形式が正しくありません");
    return;
  }

  // ========================================
  // 3. 数値を安全に取得する関数
  // ========================================
  function toValidNumber(value) {
    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return null;
    }

    const number = Number(value);

    return Number.isFinite(number) ? number : null;
  }

  // ========================================
  // 4. 計測値を取得・検証
  // ========================================
  const averageReaction = toValidNumber(profile.averageReaction);
  const missRate = toValidNumber(profile.missRate);

  if (
    averageReaction === null ||
    averageReaction < 0 ||
    missRate === null ||
    missRate < 0 ||
    missRate > 1
  ) {
    console.warn("反応時間またはミス率が不正です", {
      averageReaction,
      missRate,
    });
    return;
  }

  // ========================================
  // 5. 適応UIを有効化
  // ========================================
  body.classList.add("adaptive-ui");

  // ========================================
  // 6. UIサイズを判定
  // ========================================
  // 大きいUIを優先して判定
  if (averageReaction >= 700 || missRate >= 0.2) {
    body.classList.add("adaptive-large");
  } else if (averageReaction >= 500 || missRate >= 0.1) {
    body.classList.add("adaptive-medium");
  }

  // ========================================
  // 7. ミス率に応じたクラスを設定
  // ========================================
  if (missRate >= 0.2) {
    body.classList.add("adaptive-high-miss");
  } else if (missRate >= 0.1) {
    body.classList.add("adaptive-medium-miss");
  }

  // ========================================
  // 8. 左右の反応時間からメニュー位置を判定
  // ========================================
  const leftReaction = toValidNumber(profile.leftAverageReaction);
  const rightReaction = toValidNumber(profile.rightAverageReaction);

  const MIN_SIDE_DIFFERENCE = 100;
  let menuPosition = "bottom";

  // 左右両方の有効な計測値がある場合のみ判定
  if (
    leftReaction !== null &&
    rightReaction !== null &&
    leftReaction >= 0 &&
    rightReaction >= 0
  ) {
    const difference = Math.abs(leftReaction - rightReaction);

    if (difference >= MIN_SIDE_DIFFERENCE) {
      // 反応時間が短い側にメニューを配置
      menuPosition =
        leftReaction < rightReaction ? "left" : "right";
    }
  }

  // 配置クラスを一度リセット
  body.classList.remove(
    "adaptive-menu-left",
    "adaptive-menu-right"
  );

  // 判定結果を反映
  if (menuPosition === "left") {
    body.classList.add("adaptive-menu-left");
  } else if (menuPosition === "right") {
    body.classList.add("adaptive-menu-right");
  }

  // ========================================
  // 9. 現在の適応UIモードを画面に表示（実験確認用）
  // ========================================
  const modeLabel = document.createElement("div");

  const uiSize = body.classList.contains("adaptive-large")
    ? "大サイズ"
    : body.classList.contains("adaptive-medium")
      ? "中サイズ"
      : "通常サイズ";

  const missMode = body.classList.contains("adaptive-high-miss")
    ? "高ミス対策"
    : body.classList.contains("adaptive-medium-miss")
      ? "中ミス対策"
      : "通常";

  const position =
    menuPosition === "bottom"
      ? "下配置"
      : menuPosition === "left"
        ? "左配置"
        : "右配置";

  modeLabel.textContent =
    `適応UI：ON｜${uiSize}｜${missMode}｜${position}`;

modeLabel.style.cssText = `
    position: fixed;
    left: 8px;
    bottom: 8px;
    z-index: 99999;
    background: rgba(34, 34, 34, 0.8);
    color: white;
    padding: 5px 8px;
    border-radius: 5px;
    font-size: 10px;
    opacity: 0.85;
    pointer-events: none;
`;
  document.body.appendChild(modeLabel);

  // ========================================
  // 9. 判定結果をコンソールに出力
  // ========================================
  console.log("適応UIを適用しました", {
    averageReaction,
    missRate,
    leftReaction,
    rightReaction,
    menuPosition,
    classes: [...body.classList],
  });
});
