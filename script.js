// アプリ全体で管理する状態（ステート）
let quizData = [];      // JSONから読み込んだ全問題データ
let currentIdx = 0;     // 現在何問目か（0からスタート）
let score = 0;          // 正解数

// HTML要素の取得
const quizScreen = document.getElementById('quiz-screen');
const scoreScreen = document.getElementById('score-screen');
const questionIdEl = document.getElementById('question-id');
const progressTextEl = document.getElementById('progress-text');
const questionTextEl = document.getElementById('question-text');
const answersContainer = document.getElementById('answers-container');
const resultPanel = document.getElementById('result-panel');
const resultStatusEl = document.getElementById('result-status');
const explanationTextEl = document.getElementById('explanation-text');
const nextBtn = document.getElementById('next-btn');
const finalScoreEl = document.getElementById('final-score');
const restartBtn = document.getElementById('restart-btn');

// アプリ起動時にJSONデータをフェッチする
initApp();

async function initApp() {
    try {
        // 同一フォルダにある quiz_data.json を取得
        const response = await fetch('quiz_data.json');
        if (!response.ok) {
            throw new Error('JSONファイルの読み込みに失敗しました。');
        }
        quizData = await response.json();
        
        // クイズを開始
        startQuiz();
    } catch (error) {
        questionTextEl.textContent = 'データの読み込みエラーが発生しました。パスやCORS設定を確認してください。';
        console.error(error);
    }
}

function startQuiz() {
    currentIdx = 0;
    score = 0;

    // 問題データをランダムにシャッフルする処理を追加
    shuffleArray(quizData);

    quizScreen.style.display = 'block';
    scoreScreen.style.display = 'none';
    showQuestion();
}

// 配列をランダムに並び替える関数（フィッシャー・イェーツのシャッフル）
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function showQuestion() {
    // 画面表示のリセット
    resultPanel.style.display = 'none';
    nextBtn.style.display = 'none';
    answersContainer.innerHTML = '';

    // 現在の問題データを取得
    const currentQuiz = quizData[currentIdx];

    // ヘッダー（IDと進行度）の更新
    questionIdEl.textContent = currentQuiz.id;
    progressTextEl.textContent = `${currentIdx + 1} / ${quizData.length}`;

    // 問題文の更新
    questionTextEl.textContent = currentQuiz.question;

    // 4つの選択肢ボタンを動的に生成
    currentQuiz.answers.forEach((answerText, index) => {
        const button = document.createElement('button');
        button.classList.add('answer-btn');
        button.textContent = answerText;
        // ボタンクリック時のイベントを設定
        button.addEventListener('click', () => selectAnswer(index));
        answersContainer.appendChild(button);
    });
}

function selectAnswer(selectedIndex) {
    const currentQuiz = quizData[currentIdx];
    const correctIndex = currentQuiz.correct;
    const buttons = answersContainer.querySelectorAll('.answer-btn');

    // すべてのボタンを無効化（2度押し防止）
    buttons.forEach(btn => btn.disabled = true);

    // 正誤判定の視覚的フィードバック
    if (selectedIndex === correctIndex) {
        buttons[selectedIndex].classList.add('correct');
        resultStatusEl.textContent = '〇 正解！';
        resultStatusEl.className = 'result-status correct-text';
        score++;
    } else {
        buttons[selectedIndex].classList.add('wrong');
        // 正解の選択肢も緑色でハイライト
        if (correctIndex >= 0 && correctIndex < buttons.length) {
            buttons[correctIndex].classList.add('correct');
        }
        resultStatusEl.textContent = '× 不正解...';
        resultStatusEl.className = 'result-status wrong-text';
    }

    // 解説の表示
    explanationTextEl.textContent = currentQuiz.explanation;
    resultPanel.style.display = 'block';

    // 「次の問題へ」または「結果を見る」ボタンを表示
    if (currentIdx < quizData.length - 1) {
        nextBtn.textContent = '次の問題へ';
    } else {
        nextBtn.textContent = '結果を見る';
    }
    nextBtn.style.display = 'block';
}

// 「次の問題へ」ボタンが押されたとき
nextBtn.addEventListener('click', () => {
    currentIdx++;
    if (currentIdx < quizData.length) {
        showQuestion();
    } else {
        showScore();
    }
});

// スコア画面の表示
function showScore() {
    quizScreen.style.display = 'none';
    scoreScreen.style.display = 'block';
    finalScoreEl.textContent = `${quizData.length}問中 ${score}問 正解`;
}

// 「最初から解き直す」ボタンが押されたとき
restartBtn.addEventListener('click', startQuiz);