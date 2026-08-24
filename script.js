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

const buttonSize = document.getElementById("buttonSize");
const gameTime = document.getElementById("gameTime");

const userId = document.getElementById("userId");
const hand = document.getElementById("hand");
const gender = document.getElementById("gender");
const age = document.getElementById("age");
const height = document.getElementById("height");

const shopBtn =
    document.getElementById("shopBtn");


// =========================
// 変数
// =========================

let score = 0;
let miss = 0;

let remainTime = 30;

let timer = null;
let appearTime = 0;

let targetSize = 70;

let records = [];
let missRecords = [];

let participant = {
    id: "",
    gender: "",
    age: "",
    height: "",
    hand: ""
};


// =========================
// スタート
// =========================

startBtn.addEventListener("pointerdown", () => {

    if (userId.value.trim() === "") {
        alert("被験者IDを入力してください。");
        return;
    }

    participant.id = userId.value.trim();
    participant.gender = gender.value;
    participant.age = age.value;
    participant.height = height.value;
    participant.hand = hand.value;

    score = 0;
    miss = 0;

    records = [];
    missRecords = [];

    remainTime = Number(gameTime.value);

    scoreText.textContent = score;
    missText.textContent = miss;
    timeText.textContent = remainTime;

    target.style.display = "block";

    startScreen.classList.add("hidden");
    countdownScreen.classList.remove("hidden");

    startCountdown();

});


// =========================
// カウントダウン
// =========================

function startCountdown() {

    let count = 3;

    countdown.textContent = count;

    const cd = setInterval(() => {

        count--;

        if (count > 0) {

            countdown.textContent = count;

        } else if (count === 0) {

            countdown.textContent = "START!";

        } else {

            clearInterval(cd);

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

    if (buttonSize.value === "random") {

        const sizes = [50, 70, 90];

        targetSize =
            sizes[Math.floor(Math.random() * sizes.length)];

    } else {

        targetSize = Number(buttonSize.value);

    }

    target.style.width = targetSize + "px";
    target.style.height = targetSize + "px";

    const margin = 20;

    const maxX =
        Math.max(
            0,
            gameArea.clientWidth -
            targetSize -
            margin * 2
        );

    const maxY =
        Math.max(
            0,
            gameArea.clientHeight -
            targetSize -
            margin * 2
        );

    const x =
        margin +
        Math.random() * maxX;

    const y =
        margin +
        Math.random() * maxY;

    target.style.left = x + "px";
    target.style.top = y + "px";

    appearTime = performance.now();

}


// =========================
// ターゲット成功
// =========================

target.addEventListener("pointerdown", (e) => {

    e.stopPropagation();

    const reaction =
        Math.round(
            performance.now() - appearTime
        );

    score++;

    scoreText.textContent = score;

    const rect =
        gameArea.getBoundingClientRect();

    const tapX =
        e.clientX - rect.left;

    const tapY =
        e.clientY - rect.top;

    records.push({

        no: records.length + 1,

        reaction: reaction,

        targetX:
            parseFloat(target.style.left),

        targetY:
            parseFloat(target.style.top),

        tapX:
            Math.round(tapX),

        tapY:
            Math.round(tapY),

        size: targetSize,

        screenWidth:
            window.innerWidth,

        screenHeight:
            window.innerHeight,

        timestamp:
            new Date().toISOString()

    });

    moveTarget();

});


// =========================
// ミスタップ
// =========================

gameArea.addEventListener("pointerdown", (e) => {

    if (e.target === target) {
        return;
    }

    miss++;

    missText.textContent = miss;

    const rect =
        gameArea.getBoundingClientRect();

    missRecords.push({

        tapX:
            Math.round(
                e.clientX - rect.left
            ),

        tapY:
            Math.round(
                e.clientY - rect.top
            ),

        screenWidth:
            window.innerWidth,

        screenHeight:
            window.innerHeight,

        timestamp:
            new Date().toISOString()

    });

});


// =========================
// 適応UIプロフィール保存
// =========================

function saveAdaptiveProfile() {

    const total =
        score + miss;

    const avgReaction =
        records.length > 0
            ? records.reduce(
                (sum, record) =>
                    sum + record.reaction,
                0
            ) / records.length
            : 0;

    const missRate =
        total > 0
            ? miss / total
            : 0;


    // =========================
    // 操作難易度判定
    // =========================

    let difficulty = "normal";

    if (
        avgReaction >= 700 ||
        missRate >= 0.20
    ) {

        difficulty = "large";

    } else if (
        avgReaction >= 500 ||
        missRate >= 0.10
    ) {

        difficulty = "medium";

    } else {

        difficulty = "normal";

    }


    // =========================
    // プロフィール
    // =========================

    const adaptiveProfile = {

        userId:
            participant.id,

        gender:
            participant.gender,

        age:
            Number(participant.age) || null,

        height:
            Number(participant.height) || null,

        hand:
            participant.hand,

        averageReaction:
            Math.round(avgReaction),

        missRate:
            Number(
                missRate.toFixed(3)
            ),

        score:
            score,

        miss:
            miss,

        difficulty:
            difficulty,

        measuredAt:
            new Date().toISOString()

    };


    // =========================
    // 保存
    // =========================

    localStorage.setItem(
        "adaptiveProfile",
        JSON.stringify(
            adaptiveProfile
        )
    );


    console.log(
        "適応UIプロフィール:",
        adaptiveProfile
    );

}


// =========================
// ゲーム終了
// =========================

// =========================
// ゲーム終了
// =========================

function finishGame() {

    clearInterval(timer);

    target.style.display = "none";

    gameScreen.classList.add("hidden");
    resultScreen.classList.remove("hidden");

    finalScore.textContent = score;
    finalMiss.textContent = miss;

    let avgReaction = 0;

    if (records.length > 0) {

        let sum = 0;
        let fastest = records[0].reaction;
        let slowest = records[0].reaction;

        records.forEach(record => {

            sum += record.reaction;

            if (record.reaction < fastest) {
                fastest = record.reaction;
            }

            if (record.reaction > slowest) {
                slowest = record.reaction;
            }

        });

        avgReaction = Math.round(
            sum / records.length
        );

        averageReaction.innerHTML =
            `
            ${avgReaction} ms<br><br>
            最速：${fastest} ms<br>
            最遅：${slowest} ms
            `;

    } else {

        averageReaction.textContent = "データなし";

    }

    // =========================
    // 成功率
    // =========================

    const total = score + miss;

    let missRate = 0;

    if (total > 0) {

        const rate =
            (score / total) * 100;

        successRate.textContent =
            rate.toFixed(1) + "%";

        missRate = miss / total;

    } else {

        successRate.textContent = "0%";

    }

    // =========================
    // 適応UIプロフィールを作成
    // =========================

    let difficulty = "normal";

    if (
        avgReaction >= 700 ||
        missRate >= 0.20
    ) {

        difficulty = "large";

    } else if (
        avgReaction >= 500 ||
        missRate >= 0.10
    ) {

        difficulty = "medium";

    }

    const adaptiveProfile = {

        userId: participant.id,

        gender: participant.gender,

        age: Number(participant.age) || null,

        height: Number(participant.height) || null,

        hand: participant.hand,

        averageReaction: avgReaction,

        missRate: Number(
            missRate.toFixed(3)
        ),

        score: score,

        miss: miss,

        difficulty: difficulty,

        measuredAt:
            new Date().toISOString()

    };

    // =========================
    // ECサイトへ渡すデータ
    // =========================

    localStorage.setItem(
        "adaptiveProfile",
        JSON.stringify(adaptiveProfile)
    );

    console.log(
        "ECサイト用プロフィール:",
        adaptiveProfile
    );

}


// =========================
// CSVダウンロード
// =========================

downloadBtn.addEventListener(
    "pointerdown",
    () => {

        let csv =
            "UserID,Gender,Age,Height,Hand,No,Type,Reaction(ms),TargetX,TargetY,TapX,TapY,ButtonSize,ScreenWidth,ScreenHeight,Timestamp\n";


        // 成功データ

        records.forEach(record => {

            csv +=
                `${participant.id},` +
                `${participant.gender},` +
                `${participant.age},` +
                `${participant.height},` +
                `${participant.hand},` +
                `${record.no},` +
                `Success,` +
                `${record.reaction},` +
                `${record.targetX},` +
                `${record.targetY},` +
                `${record.tapX},` +
                `${record.tapY},` +
                `${record.size},` +
                `${record.screenWidth},` +
                `${record.screenHeight},` +
                `${record.timestamp}\n`;

        });


        // ミスタップ

        missRecords.forEach(
            (record, index) => {

                csv +=
                    `${participant.id},` +
                    `${participant.gender},` +
                    `${participant.age},` +
                    `${participant.height},` +
                    `${participant.hand},` +
                    `${index + 1},` +
                    `Miss,,,,` +
                    `${record.tapX},` +
                    `${record.tapY},,` +
                    `${record.screenWidth},` +
                    `${record.screenHeight},` +
                    `${record.timestamp}\n`;

            }
        );


        const bom = "\uFEFF";

        const blob =
            new Blob(
                [bom + csv],
                {
                    type:
                        "text/csv;charset=utf-8;"
                }
            );


        const url =
            URL.createObjectURL(blob);

        const a =
            document.createElement("a");

        a.href = url;

        a.download =
            `${participant.id}_result.csv`;

        document.body.appendChild(a);

        a.click();

        document.body.removeChild(a);

        URL.revokeObjectURL(url);

    }
);


// =========================
// リスタート
// =========================

restartBtn.addEventListener(
    "pointerdown",
    () => {

        target.style.display = "block";

        resultScreen.classList.add("hidden");

        startScreen.classList.remove("hidden");

    }
);

shopBtn.addEventListener(
    "pointerdown",
    () => {

        window.location.href =
            "../ECサイトデモ/index.html";

    }
);