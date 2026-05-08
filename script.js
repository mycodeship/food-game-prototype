// -----------------
// 状態
// -----------------
let state = createInitialState();

let typingInterval = null;
let isTyping = false;

// -----------------
// 音
// -----------------
const typeSound = new Audio("type.mp3");
typeSound.volume = 0.5;
typeSound.loop = true;

// -----------------
// 食べ物データ
// -----------------
const FOODS = {

    // GOOD
    "高級ケーキ": {
        hp: 50,
        fullness: 20,
        comment: "甘くておいしい…！"
    },

    "ステーキ": {
        hp: 30,
        fullness: 25,
        comment: "元気出た！"
    },

    "寿司": {
        hp: 40,
        fullness: 20,
        comment: "新鮮でおいしい！"
    },

    "焼きたてパン": {
        hp: 20,
        fullness: 15,
        comment: "ふわふわで幸せ…"
    },

    // NORMAL
    "普通のパン": {
        hp: 10,
        fullness: 10,
        comment: "まあまあかな"
    },

    "昨日の残り物": {
        hp: 5,
        fullness: 5,
        comment: "ちょっと不安…"
    },

    "カップラーメン": {
        hp: 5,
        fullness: 15,
        comment: "とりあえず満たされた"
    },

    // BAD
    "腐ったスープ": {
        hp: -30,
        fullness: 0,
        comment: "…なんか変な味がする"
    },

    "毒キノコ": {
        hp: -80,
        fullness: 0,
        comment: "強烈な毒だ…！"
    },

    "カビパン": {
        hp: -25,
        fullness: 5,
        comment: "変な匂いがする…"
    },

    "ゴキブリ": {
        hp: -60,
        fullness: 2,
        comment: "うぅ…無理かも…"
    },

    "カブトムシ": {
        hp: -15,
        fullness: -5,
        comment: "えっ…これ食べるの…？"
    },

    "ミミズ": {
        hp: -20,
        fullness: 3,
        comment: "ちょっと無理…"
    },

    "石": {
        hp: -15,
        fullness: 0,
        comment: "食べ物じゃないよ…！"
    },

    "腐った魚": {
        hp: -45,
        fullness: 5,
        comment: "強烈な臭い…"
    },

    "古すぎる牛乳": {
        hp: -35,
        fullness: 5,
        comment: "完全にアウト…"
    },

    "虫の盛り合わせ": {
        hp: -70,
        fullness: 5,
        comment: "精神ダメージが大きい…"
    }
};

// -----------------
// カテゴリ
// -----------------
const BAD_FOODS = [
    "腐ったスープ",
    "毒キノコ",
    "カビパン",
    "ゴキブリ",
    "カブトムシ",
    "ミミズ",
    "石",
    "腐った魚",
    "古すぎる牛乳",
    "虫の盛り合わせ"
];

const NORMAL_FOODS = [
    "普通のパン",
    "昨日の残り物",
    "カップラーメン"
];

const GOOD_FOODS = [
    "高級ケーキ",
    "ステーキ",
    "寿司",
    "焼きたてパン"
];

// -----------------
// 初期状態
// -----------------
function createInitialState() {
    return {
        hp: 100,
        fullness: 50,
        alive: true,
        day: 0,
        score: 0
    };
}

// -----------------
// 起動
// -----------------
window.onload = () => {

    updateStatus();
    loadFoods();

    // 初回クリックで音有効化
    document.body.addEventListener("click", () => {
        typeSound.play().then(() => typeSound.pause());
    }, { once: true });

    // セリフクリックでスキップ
    document.getElementById("speech").onclick = () => {
        if (isTyping) {
            clearInterval(typingInterval);
            typingInterval = null;

            isTyping = false;
            typeSound.pause();
        }
    };
};

// -----------------
// ステータス更新
// -----------------
function updateStatus() {
    document.getElementById("status").innerText =
        `HP: ${state.hp} / 満腹: ${state.fullness}\n日数: ${state.day}日 / スコア: ${state.score}`;
}

// -----------------
// 食べ物生成
// -----------------
function loadFoods() {

    const choices = [];

    // BAD2つ
    choices.push(randomChoice(BAD_FOODS));
    choices.push(randomChoice(BAD_FOODS));

    // 3つ目
    const r = Math.random();

    if (r < 0.7) {
        choices.push(randomChoice(BAD_FOODS));
    }
    else if (r < 0.9) {
        choices.push(randomChoice(NORMAL_FOODS));
    }
    else {
        choices.push(randomChoice(GOOD_FOODS));
    }

    // 何も食べない
    choices.push("何も食べない");

    const choicesDiv = document.getElementById("choices");
    choicesDiv.innerHTML = "";

    choices.forEach(food => {
        const btn = document.createElement("button");
        btn.innerText = food;
        btn.onclick = () => chooseFood(food);
        choicesDiv.appendChild(btn);
    });
}

// -----------------
// ランダム
// -----------------
function randomChoice(array) {
    return array[Math.floor(Math.random() * array.length)];
}

// -----------------
// 食べる
// -----------------
function chooseFood(food) {

    if (!state.alive) return;

    if (isTyping) return;

    // 食べる音
    const eatSound = new Audio("eat.mp3");
    eatSound.volume = 0.2;
    eatSound.play().catch(() => {});

    state.day += 1;

    let comment = "";

    // 何も食べない
    if (food === "何も食べない") {

        state.fullness -= 10;
        state.hp -= 20;

        comment = "今日は何も食べなかった…";
    }

    // 食べ物
    else {

        const foodData = FOODS[food];

        state.hp += foodData.hp;
        state.fullness += foodData.fullness;

        comment = foodData.comment;
    }

    // 満腹制限
    state.fullness = Math.max(0, Math.min(state.fullness, 100));

    // 空腹ペナルティ
    if (state.fullness <= 20) {
        state.hp -= 10;
        comment += "（お腹が空きすぎている）";
    }

    // スコア
    state.score = state.day * 10 + state.fullness;

    // 死亡判定
    if (state.hp <= 0) {
        state.alive = false;
        comment = `${state.day}日目に力尽きた…`;
    }

    // 更新
    updateStatus();

    // セリフ
    typeText(document.getElementById("speech"), comment);

    // 次の選択肢
    if (state.alive) {
        loadFoods();
    }
    else {
        document.getElementById("choices").innerHTML = "ゲームオーバー";
    }
}

// -----------------
// リセット
// -----------------
function resetGame() {

    if (typingInterval) {
        clearInterval(typingInterval);
        typingInterval = null;
    }

    isTyping = false;

    typeSound.pause();
    typeSound.currentTime = 0;

    state = createInitialState();

    document.getElementById("speech").innerText = "もう一回やる…？";

    updateStatus();
    loadFoods();
}

// -----------------
// タイピング演出
// -----------------
function typeText(element, text, speed = 50) {

    if (!text) return;

    if (typingInterval) {
        clearInterval(typingInterval);
    }

    element.innerText = "";

    let i = 0;

    isTyping = true;

    typeSound.currentTime = 0;
    typeSound.play().catch(() => {});

    typingInterval = setInterval(() => {

        element.innerText += text[i];
        i++;

        if (i >= text.length) {

            clearInterval(typingInterval);
            typingInterval = null;

            isTyping = false;

            typeSound.pause();
            typeSound.currentTime = 0;
        }

    }, speed);
}