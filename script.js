// 구구단 마스터 - 게임 로직

// 상태 변수
let quizScore = 0;
let quizLives = 3;
let quizStreak = 0;
let currentQuestion = {};
let gameScore = 0;
let gameTimer = 30;
let gameInterval = null;
let gameInput = '';

// 화면 전환
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

function showMenu() {
    showScreen('menu');
    endGame();
}

function showLearn() {
    showScreen('learn');
    document.getElementById('dan-display').innerHTML = '<p style="color:#999">위에서 단을 선택하세요! 📚</p>';
}

// 구구단 배우기
function showDan(dan) {
    // 버튼 활성화 표시
    document.querySelectorAll('.dan-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    let html = '';
    for (let i = 1; i <= 9; i++) {
        html += `<span class="dan-item">${dan} × ${i} = ${dan * i}</span>`;
    }
    document.getElementById('dan-display').innerHTML = html;
    
    // 읽어주기 (Web Speech API)
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(`${dan}단을 배워봐요!`);
        utterance.lang = 'ko-KR';
        utterance.rate = 0.9;
        speechSynthesis.speak(utterance);
    }
}

// 퀴즈 모드
function startQuiz() {
    quizScore = 0;
    quizLives = 3;
    quizStreak = 0;
    updateQuizDisplay();
    showScreen('quiz');
    newQuizQuestion();
    document.getElementById('quiz-answer').focus();
}

function newQuizQuestion() {
    const a = Math.floor(Math.random() * 8) + 2; // 2-9
    const b = Math.floor(Math.random() * 9) + 1; // 1-9
    currentQuestion = { a, b, answer: a * b };
    document.getElementById('quiz-question').textContent = `${a} × ${b} = ?`;
    document.getElementById('quiz-answer').value = '';
    document.getElementById('quiz-feedback').textContent = '';
    document.getElementById('quiz-answer').focus();
}

function checkQuizAnswer() {
    const userAnswer = parseInt(document.getElementById('quiz-answer').value);
    const feedback = document.getElementById('quiz-feedback');
    
    if (isNaN(userAnswer)) {
        feedback.textContent = '숫자를 입력해주세요! 🤔';
        feedback.className = 'feedback';
        return;
    }
    
    if (userAnswer === currentQuestion.answer) {
        // 정답!
        quizScore += 10 + (quizStreak * 2);
        quizStreak++;
        feedback.textContent = getCorrectMessage();
        feedback.className = 'feedback correct';
        playSound('correct');
        
        if (quizStreak >= 3) {
            document.getElementById('quiz-streak').textContent = `🔥 ${quizStreak}연속 정답!`;
        }
        
        setTimeout(newQuizQuestion, 1000);
    } else {
        // 오답
        quizLives--;
        quizStreak = 0;
        document.getElementById('quiz-streak').textContent = '';
        feedback.textContent = `${getWrongMessage()} 정답은 ${currentQuestion.answer}`;
        feedback.className = 'feedback wrong';
        playSound('wrong');
        
        if (quizLives <= 0) {
            setTimeout(() => showResult('quiz'), 1500);
        } else {
            setTimeout(newQuizQuestion, 2000);
        }
    }
    
    updateQuizDisplay();
}

function updateQuizDisplay() {
    document.getElementById('quiz-score').textContent = quizScore;
    document.getElementById('quiz-lives').textContent = '❤️'.repeat(quizLives) || '💔';
}

// 타임어택 게임
function startGame() {
    gameScore = 0;
    gameTimer = 30;
    gameInput = '';
    showScreen('game');
    newGameQuestion();
    updateGameDisplay();
    
    gameInterval = setInterval(() => {
        gameTimer--;
        document.getElementById('game-timer').textContent = gameTimer;
        
        if (gameTimer <= 10) {
            document.getElementById('game-timer').style.color = '#f5576c';
        }
        
        if (gameTimer <= 0) {
            endGame();
            showResult('game');
        }
    }, 1000);
}

function newGameQuestion() {
    const a = Math.floor(Math.random() * 8) + 2;
    const b = Math.floor(Math.random() * 9) + 1;
    currentQuestion = { a, b, answer: a * b };
    document.getElementById('game-question').textContent = `${a} × ${b} = ?`;
    gameInput = '';
    updateGameInput();
    document.getElementById('game-feedback').textContent = '';
}

function inputNumber(num) {
    if (gameInput.length < 3) {
        gameInput += num;
        updateGameInput();
    }
}

function clearInput() {
    gameInput = '';
    updateGameInput();
}

function updateGameInput() {
    document.getElementById('game-input').textContent = gameInput || '_';
}

function submitGameAnswer() {
    const userAnswer = parseInt(gameInput);
    const feedback = document.getElementById('game-feedback');
    
    if (isNaN(userAnswer)) return;
    
    if (userAnswer === currentQuestion.answer) {
        gameScore += 10;
        gameTimer = Math.min(gameTimer + 2, 30); // 보너스 시간!
        feedback.textContent = '✅ +10점 +2초!';
        feedback.className = 'feedback correct';
        playSound('correct');
    } else {
        feedback.textContent = `❌ ${currentQuestion.answer}`;
        feedback.className = 'feedback wrong';
        playSound('wrong');
    }
    
    updateGameDisplay();
    setTimeout(newGameQuestion, 500);
}

function updateGameDisplay() {
    document.getElementById('game-score').textContent = gameScore;
}

function endGame() {
    if (gameInterval) {
        clearInterval(gameInterval);
        gameInterval = null;
    }
}

// 결과 화면
function showResult(mode) {
    const score = mode === 'quiz' ? quizScore : gameScore;
    
    document.getElementById('result-score').textContent = `${score}점`;
    
    let message, stars;
    if (score >= 100) {
        message = '🎉 구구단 천재예요!';
        stars = '⭐⭐⭐';
    } else if (score >= 50) {
        message = '👏 아주 잘했어요!';
        stars = '⭐⭐';
    } else if (score >= 20) {
        message = '😊 좋아요! 더 연습해봐요!';
        stars = '⭐';
    } else {
        message = '💪 다시 도전해봐요!';
        stars = '🌟';
    }
    
    document.getElementById('result-message').textContent = message;
    document.getElementById('result-stars').textContent = stars;
    
    showScreen('result');
    
    // 축하 음성
    if ('speechSynthesis' in window && score >= 50) {
        const utterance = new SpeechSynthesisUtterance('잘했어요!');
        utterance.lang = 'ko-KR';
        speechSynthesis.speak(utterance);
    }
}

// 효과음 (Web Audio API)
function playSound(type) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        if (type === 'correct') {
            oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
            oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1); // E5
        } else {
            oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
        }
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    } catch (e) {
        // 오디오 지원 안됨
    }
}

// 랜덤 메시지
function getCorrectMessage() {
    const messages = [
        '정답이에요! 🎉',
        '잘했어요! 👏',
        '최고예요! ⭐',
        '대단해요! 🌟',
        '완벽해요! 💯',
        '천재! 🧠',
        '굿! 👍',
        '아주 좋아요! 😊'
    ];
    return messages[Math.floor(Math.random() * messages.length)];
}

function getWrongMessage() {
    const messages = [
        '아쉬워요! 😅',
        '다시 도전! 💪',
        '괜찮아요! 😊',
        '힘내요! 🌈'
    ];
    return messages[Math.floor(Math.random() * messages.length)];
}

// 키보드 입력 처리
document.addEventListener('keydown', (e) => {
    // 퀴즈 모드에서 엔터키
    if (document.getElementById('quiz').classList.contains('active') && e.key === 'Enter') {
        checkQuizAnswer();
    }
    
    // 게임 모드에서 숫자키
    if (document.getElementById('game').classList.contains('active')) {
        if (e.key >= '0' && e.key <= '9') {
            inputNumber(parseInt(e.key));
        } else if (e.key === 'Enter') {
            submitGameAnswer();
        } else if (e.key === 'Backspace' || e.key === 'c' || e.key === 'C') {
            clearInput();
        }
    }
});

// 초기화
console.log('🎮 구구단 마스터 로딩 완료!');
