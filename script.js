// =========================
// DOM
// =========================

const startScreen = document.getElementById("startScreen");
const countdownScreen = document.getElementById("countdownScreen");
const gameScreen = document.getElementById("gameScreen");
const resultScreen = document.getElementById("resultScreen");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const downloadBtn = document.getElementById("downloadBtn");
const copyLogBtn = document.getElementById("copyLogBtn");
const shopBtn = document.getElementById("shopBtn");
const applyAdaptiveUIBtn = document.getElementById("applyAdaptiveUI");

const countdown = document.getElementById("countdown");

const gameArea = document.getElementById("gameArea");
const target = document.getElementById("target");

const scoreText = document.getElementById("score");
const missText = document.getElementById("miss");
const timeText = document.getElementById("time");

const finalScore = document.getElementById("finalScore");
const finalMiss = document.getElementById("finalMiss");
const averageReaction = document.getElementById("averageReaction");
const successRate = document.getElementById("successRate");

const userId = document.getElementById("userId");
const hand = document.getElementById("hand");
const gender = document.getElementById("gender");
const age = document.getElementById("age");
const height = document.getElementById("height");

const log = document.getElementById("log");


// =========================
// 設定
// =========================

const GAME_TIME = 30;

// サイズ別の集計区分
const SIZE_BINS = [
    { label: "40-49px", min: 40, max: 49 },
    { label: "50-59px", min: 50, max: 59 },
    { label: "60-69px", min: 60, max: 69 },
    { label: "70-80px", min: 70, max: 80 }
];

// 適応UIは結果画面のボタンを押したときに有効化する
localStorage.setItem("adaptiveUIMode", "off");


// =========================
// 変数
// =========================

let score = 0;
let miss = 0;
let remainTime = GAME_TIME;

let timer = null;
let countdownTimer = null;

let appearTime = 0;
let gameStartTime = 0;

let targetSize = 70;
let gameRunning = false;

// 成功記録
let records = [];

// ミス記録
let missRecords = [];

// 全タップログ
let tapLogs = [];

let participant = {
    id: "",
    gender: "",
    age: "",
    height: "",
    hand: ""
};


// =========================
// 測定開始
// =========================

startBtn.addEventListener("click", () => {
    if (userId.value.trim() === "") {
        alert("被験者IDを入力してください。");
        return;
    }

    // 連続クリックによる二重開始を防止
    if (countdownTimer !== null || gameRunning) {
        return;
    }

    participant.id = userId.value.trim();
    participant.gender = gender.value;
    participant.age = age.value;
    participant.height = height.value;
    participant.hand = hand.value;

    score = 0;
    miss = 0;
    remainTime = GAME_TIME;

    records = [];
    missRecords = [];
    tapLogs = [];

    scoreText.textContent = score;
    missText.textContent = miss;
    timeText.textContent = remainTime;

    finalScore.textContent = "0";
    finalMiss.textContent = "0";
    averageReaction.textContent = "0ms";
    successRate.textContent = "0%";

    target.style.display = "block";

    startScreen.classList.add("hidden");
    countdownScreen.classList.remove("hidden");
    gameScreen.classList.add("hidden");
    resultScreen.classList.add("hidden");

    startCountdown();
});


// =========================
// カウントダウン
// =========================

function startCountdown() {
    let count = 3;

    countdown.textContent = count;

    countdownTimer = setInterval(() => {
        count--;

        if (count > 0) {
            countdown.textContent = count;
        } else if (count === 0) {
            countdown.textContent = "START!";
        } else {
            clearInterval(countdownTimer);
            countdownTimer = null;

            countdownScreen.classList.add("hidden");
            gameScreen.classList.remove("hidden");

            startGame();
        }
    }, 1000);
}


// =========================
// ゲーム開始
// =========================

function startGame() {
    gameRunning = true;
    gameStartTime = performance.now();

    moveTarget();

    timer = setInterval(() => {
        remainTime--;

        timeText.textContent = remainTime;

        if (remainTime <= 0) {
            finishGame();
        }
    }, 1000);
}


// =========================
// ターゲット移動
// =========================

function moveTarget() {
    // ターゲットサイズは40～80px
    targetSize = Math.floor(Math.random() * 41) + 40;

    target.style.width = targetSize + "px";
    target.style.height = targetSize + "px";

    const margin = 20;

    const maxX = Math.max(
        0,
        gameArea.clientWidth - targetSize - margin * 2
    );

    const maxY = Math.max(
        0,
        gameArea.clientHeight - targetSize - margin * 2
    );

    const x = margin + Math.random() * maxX;
    const y = margin + Math.random() * maxY;

    target.style.left = x + "px";
    target.style.top = y + "px";

    // ターゲット出現時刻
    appearTime = performance.now();
}


// =========================
// 成功タップ
// =========================

target.addEventListener("pointerdown", (e) => {
    e.stopPropagation();

    if (!gameRunning) {
        return;
    }

    // ターゲット出現からタップまでの反応時間
    const reactionTime = Math.round(
        performance.now() - appearTime
    );

    const rect = gameArea.getBoundingClientRect();

    const tapX = Math.round(e.clientX - rect.left);
    const tapY = Math.round(e.clientY - rect.top);

    const targetX = parseFloat(target.style.left) || 0;
    const targetY = parseFloat(target.style.top) || 0;

    // 成功数を加算
    score++;
    scoreText.textContent = score;

    // 全タップログ
    tapLogs.push({
        no: tapLogs.length + 1,
        x: tapX,
        y: tapY,
        hit: "Success",
        reactionTime: reactionTime,
        size: targetSize
    });

    // 成功記録
    records.push({
        no: records.length + 1,
        reaction: reactionTime,
        targetX: targetX,
        targetY: targetY,
        tapX: tapX,
        tapY: tapY,
        size: targetSize,
        gameAreaWidth: gameArea.clientWidth,
        screenWidth: window.innerWidth,
        screenHeight: window.innerHeight,
        timestamp: new Date().toISOString()
    });

    // 成功したら次のターゲットへ
    moveTarget();
});


// =========================
// ミスタップ
// =========================

gameArea.addEventListener("pointerdown", (e) => {
    if (!gameRunning) {
        return;
    }

    const rect = gameArea.getBoundingClientRect();

    const tapX = Math.round(e.clientX - rect.left);
    const tapY = Math.round(e.clientY - rect.top);

    // ミス数を加算
    miss++;
    missText.textContent = miss;

    // 全タップログ
    tapLogs.push({
        no: tapLogs.length + 1,
        x: tapX,
        y: tapY,
        hit: "Miss",
        reactionTime: null,
        size: targetSize
    });

    // ミスタップ時点で表示されていたターゲットを記録
    missRecords.push({
        no: missRecords.length + 1,

        tapX: tapX,
        tapY: tapY,

        targetX: parseFloat(target.style.left) || 0,
        targetY: parseFloat(target.style.top) || 0,
        size: targetSize,

        areaWidth: gameArea.clientWidth,
        areaHeight: gameArea.clientHeight,

        screenWidth: window.innerWidth,
        screenHeight: window.innerHeight,

        timestamp: new Date().toISOString()
    });
});


// =========================
// サイズ区分を取得
// =========================

function getSizeBin(size) {
    return SIZE_BINS.find((bin) => {
        return size >= bin.min && size <= bin.max;
    }) || null;
}


// =========================
// サイズ別分析
// =========================

function analyzeBySize() {
    return SIZE_BINS.map((bin) => {
        // このサイズ区分の成功記録
        const successRecords = records.filter((record) => {
            return record.size >= bin.min &&
                record.size <= bin.max;
        });

        // このサイズ区分のミス記録
        const missesInBin = missRecords.filter((record) => {
            return record.size >= bin.min &&
                record.size <= bin.max;
        });

        const successCount = successRecords.length;
        const missCount = missesInBin.length;
        const totalEvents = successCount + missCount;

        // 成功したときの平均反応時間
        const reactionTimes = successRecords.map((record) => {
            return record.reaction;
        });

        const averageReaction = reactionTimes.length > 0
            ? Math.round(
                reactionTimes.reduce((sum, value) => sum + value, 0) /
                reactionTimes.length
            )
            : null;

        // 成功イベント数 ÷ 成功・ミスイベント数
        const successRate = totalEvents > 0
            ? Number((successCount / totalEvents * 100).toFixed(1))
            : null;

        // ミスイベント数 ÷ 成功・ミスイベント数
        const missRate = totalEvents > 0
            ? Number((missCount / totalEvents * 100).toFixed(1))
            : null;

        return {
            sizeRange: bin.label,
            successCount: successCount,
            missCount: missCount,
            totalEvents: totalEvents,
            successRate: successRate,
            missRate: missRate,
            averageReaction: averageReaction
        };
    });
}


// =========================
// サイズ別分析結果を表示
// =========================

function showSizeAnalysis() {
    const analysis = analyzeBySize();

    console.log("===== サイズ別分析結果 =====");
    console.table(analysis);

    return analysis;
}


// =========================
// 適応UIプロフィール保存
// =========================

function saveAdaptiveProfile(avgReaction) {
    const total = score + miss;

    const missRate = total > 0
        ? miss / total
        : 0;

    // 操作難易度の判定
    // 現在の閾値は試作段階の仮設定
    let difficulty = "normal";

    if (avgReaction >= 700 || missRate >= 0.20) {
        difficulty = "large";
    } else if (avgReaction >= 500 || missRate >= 0.10) {
        difficulty = "medium";
    }

    const leftRecords = records.filter((record) => {
        const centerX = record.gameAreaWidth / 2;
        const targetCenterX = record.targetX + record.size / 2;
        return targetCenterX < centerX;
    });

    const rightRecords = records.filter((record) => {
        const centerX = record.gameAreaWidth / 2;
        const targetCenterX = record.targetX + record.size / 2;
        return targetCenterX >= centerX;
    });

    const calculateAverage = (list) => {
        if (list.length === 0) {
            return null;
        }

        const sum = list.reduce((total, record) => {
            return total + record.reaction;
        }, 0);

        return Math.round(sum / list.length);
    };

    const leftAverageReaction = calculateAverage(leftRecords);
    const rightAverageReaction = calculateAverage(rightRecords);

    console.log("左右の反応データ確認", {
        gameAreaWidths: [...new Set(records.map(record => record.gameAreaWidth))],
        successRecords: records.length,
        leftRecords: leftRecords.length,
        rightRecords: rightRecords.length,
        leftAverageReaction: leftAverageReaction,
        rightAverageReaction: rightAverageReaction,
        leftTargets: leftRecords.map(record => ({
            x: record.targetX,
            size: record.size
        })),
        rightTargets: rightRecords.map(record => ({
            x: record.targetX,
            size: record.size
        }))
    });
    // 反応時間が短い側をメニュー位置として保存
    // ただし、これは親指の届きやすさを直接測定した値ではない
    // 反応時間が短い側をメニュー位置として保存
    // 左右両方のデータがあり、100ms以上の差がある場合だけ配置する

    const MIN_SIDE_DIFFERENCE = 100;

    let menuPosition = "bottom";

    if (
        leftAverageReaction !== null &&
        rightAverageReaction !== null
    ) {
        const difference = Math.abs(
            leftAverageReaction - rightAverageReaction
        );

        if (difference >= MIN_SIDE_DIFFERENCE) {
            menuPosition =
                leftAverageReaction < rightAverageReaction
                    ? "left"
                    : "right";
        }
    }
    // サイズ別の集計結果もプロフィールに保存
    const sizeAnalysis = analyzeBySize();

    const adaptiveProfile = {
        userId: participant.id,
        gender: participant.gender,
        age: Number(participant.age) || null,
        height: Number(participant.height) || null,
        hand: participant.hand,

        averageReaction: Math.round(avgReaction),
        missRate: Number(missRate.toFixed(3)),

        score: score,
        miss: miss,
        difficulty: difficulty,

        leftAverageReaction: leftAverageReaction,
        rightAverageReaction: rightAverageReaction,
        menuPosition: menuPosition,

        // サイズ区分別の分析結果
        sizeAnalysis: sizeAnalysis,

        measuredAt: new Date().toISOString()
    };

    // プロフィールを保存する
    // ここでは適応UIを有効化しない
    localStorage.setItem(
        "adaptiveProfile",
        JSON.stringify(adaptiveProfile)
    );

    console.log("適応UIプロフィールを保存しました", adaptiveProfile);

    return adaptiveProfile;
}


// =========================
// ゲーム終了
// =========================

function finishGame() {
    if (!gameRunning) {
        return;
    }

    gameRunning = false;

    if (timer !== null) {
        clearInterval(timer);
        timer = null;
    }

    target.style.display = "none";

    gameScreen.classList.add("hidden");
    resultScreen.classList.remove("hidden");

    finalScore.textContent = score;
    finalMiss.textContent = miss;

    let avgReaction = 0;
    let fastest = null;
    let slowest = null;

    if (records.length > 0) {
        const reactionTimes = records.map((record) => {
            return record.reaction;
        });

        const sum = reactionTimes.reduce((total, value) => {
            return total + value;
        }, 0);

        avgReaction = Math.round(sum / reactionTimes.length);
        fastest = Math.min(...reactionTimes);
        slowest = Math.max(...reactionTimes);

        averageReaction.innerHTML =
            `${avgReaction} ms<br><br>` +
            `最速：${fastest} ms<br>` +
            `最遅：${slowest} ms`;
    } else {
        averageReaction.textContent = "データなし";
    }

    // 全体の成功イベント割合
    const total = score + miss;

    const rate = total > 0
        ? (score / total) * 100
        : 0;

    successRate.textContent = rate.toFixed(1) + "%";

    // サイズ別分析を実行
    const sizeAnalysis = showSizeAnalysis();

    // プロフィールはここで一度だけ保存
    saveAdaptiveProfile(avgReaction);

    console.log("測定終了", {
        score: score,
        miss: miss,
        averageReaction: avgReaction,
        successRate: rate,
        sizeAnalysis: sizeAnalysis
    });
}


// =========================
// 適応UIを適用するボタン
// =========================

if (applyAdaptiveUIBtn) {
    applyAdaptiveUIBtn.addEventListener("click", () => {
        const saved = localStorage.getItem("adaptiveProfile");

        if (!saved) {
            alert("測定結果が保存されていません。");
            return;
        }

        try {
            JSON.parse(saved);
        } catch (error) {
            alert("測定結果の読み込みに失敗しました。もう一度測定してください。");
            console.error("プロフィール読み込みエラー", error);
            return;
        }

        // ボタンを押したときに初めて有効化
        localStorage.setItem("adaptiveUIMode", "on");

        // ECサイトのトップページへ移動
        window.location.href = "../ECサイトデモ/index.html";
    });
}


// =========================
// CSV用エスケープ処理
// =========================

function csvEscape(value) {
    const text = value == null ? "" : String(value);

    if (/[",\r\n]/.test(text)) {
        return '"' + text.replace(/"/g, '""') + '"';
    }

    return text;
}


// =========================
// CSVダウンロード
// =========================

downloadBtn.addEventListener("click", () => {
    let csv =
        "UserID,Gender,Age,Height,Hand,No,Type,Reaction(ms)," +
        "TargetX,TargetY,TapX,TapY,ButtonSize," +
        "ScreenWidth,ScreenHeight,Timestamp\n";

    // -------------------------
    // 成功データ
    // -------------------------

    records.forEach((record) => {
        const row = [
            participant.id,
            participant.gender,
            participant.age,
            participant.height,
            participant.hand,
            record.no,
            "Success",
            record.reaction,
            record.targetX,
            record.targetY,
            record.tapX,
            record.tapY,
            record.size,
            record.screenWidth,
            record.screenHeight,
            record.timestamp
        ];

        csv += row.map(csvEscape).join(",") + "\n";
    });

    // -------------------------
    // ミスタップデータ
    // -------------------------

    missRecords.forEach((record, index) => {
        const row = [
            participant.id,
            participant.gender,
            participant.age,
            participant.height,
            participant.hand,
            index + 1,
            "Miss",
            "",                  // ミス時の反応時間は空欄
            record.targetX,      // ミス時のターゲットX座標
            record.targetY,      // ミス時のターゲットY座標
            record.tapX,
            record.tapY,
            record.size,         // ミス時のターゲットサイズ
            record.screenWidth,
            record.screenHeight,
            record.timestamp
        ];

        csv += row.map(csvEscape).join(",") + "\n";
    });

    // -------------------------
    // CSVファイルを生成
    // -------------------------

    const bom = "\uFEFF";

    const blob = new Blob(
        [bom + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = `${participant.id}_result.csv`;

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    URL.revokeObjectURL(url);
});


// =========================
// タップ記録をコピー
// =========================

copyLogBtn.addEventListener("click", async () => {
    if (tapLogs.length === 0) {
        alert("タップ記録がありません。");
        return;
    }

    let text = "No\tX\tY\tType\tReaction(ms)\tButtonSize\n";

    tapLogs.forEach((record) => {
        text +=
            `${record.no}\t` +
            `${record.x}\t` +
            `${record.y}\t` +
            `${record.hit}\t` +
            `${record.reactionTime ?? ""}\t` +
            `${record.size ?? ""}\n`;
    });

    log.value = text;

    try {
        await navigator.clipboard.writeText(text);
        alert("タップ記録をコピーしました。");
    } catch (error) {
        // Clipboard APIが使えない場合の予備処理
        log.style.display = "block";
        log.select();

        const copied = document.execCommand("copy");

        log.style.display = "none";

        if (copied) {
            alert("タップ記録をコピーしました。");
        } else {
            alert("自動コピーできませんでした。表示された記録を手動でコピーしてください。");
            log.style.display = "block";
            log.value = text;
            log.select();
        }
    }
});


// =========================
// もう一度測定
// =========================

restartBtn.addEventListener("click", () => {
    if (timer !== null) {
        clearInterval(timer);
        timer = null;
    }

    if (countdownTimer !== null) {
        clearInterval(countdownTimer);
        countdownTimer = null;
    }

    gameRunning = false;

    target.style.display = "block";

    resultScreen.classList.add("hidden");
    gameScreen.classList.add("hidden");
    countdownScreen.classList.add("hidden");
    startScreen.classList.remove("hidden");

    // 新しい測定を始める前に適応UIを無効化
    localStorage.setItem("adaptiveUIMode", "off");
});


// =========================
// ECサイトを見る
// =========================

shopBtn.addEventListener("click", () => {
    // 通常UIでECサイトを確認したい場合はoffのまま移動
    localStorage.setItem("adaptiveUIMode", "off");

    window.location.href = "../ECサイトデモ/index.html";
});