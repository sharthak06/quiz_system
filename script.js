/* =========================================
   1. GLOBAL STATE & CONSTANTS
   ========================================= */
const STORAGE_KEY = 'quiz_app_data';

// Dummy data for first-time load
const DUMMY_QUESTIONS = [
    {
        text: "What does HTML stand for?",
        options: ["Hyper Text Preprocessor", "Hyper Text Markup Language", "Hyper Text Multiple Language", "Hyper Tool Multi Language"],
        correct: 1 // Index of correct option
    },
    {
        text: "Which language runs in a web browser?",
        options: ["Java", "C", "Python", "JavaScript"],
        correct: 3
    }
];

// App State
let questions = [];
let currentQuestionIndex = 0;
let score = 0;

/* =========================================
   2. DOM ELEMENT SELECTION
   ========================================= */
// Views
const views = {
    login: document.getElementById('view-login'),
    admin: document.getElementById('view-admin'),
    userWelcome: document.getElementById('view-user-welcome'),
    quiz: document.getElementById('view-quiz'),
    result: document.getElementById('view-result')
};

// Buttons
const btnAdminLogin = document.getElementById('btn-admin-login');
const btnUserLogin = document.getElementById('btn-user-login');
const btnAdminHome = document.getElementById('btn-admin-home');
const btnStartQuiz = document.getElementById('btn-start-quiz');
const btnUserBack = document.getElementById('btn-user-back');
const btnRestart = document.getElementById('btn-restart');
const btnHome = document.getElementById('btn-home');

// Admin Elements
const adminForm = document.getElementById('admin-form');
const adminList = document.getElementById('admin-question-list');

// Quiz Elements
const progressText = document.getElementById('progress-text');
const scoreText = document.getElementById('score-text');
const progressBarFill = document.getElementById('progress-bar-fill');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');

// Result Elements
const finalScoreEl = document.getElementById('final-score');
const totalScoreEl = document.querySelector('.total');
const resultMessage = document.getElementById('result-message');

/* =========================================
   3. INITIALIZATION & STORAGE
   ========================================= */
function init() {
    const storedData = localStorage.getItem(STORAGE_KEY);
    if (storedData) {
        questions = JSON.parse(storedData);
    } else {
        questions = [...DUMMY_QUESTIONS];
        saveToStorage();
    }
}

function saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
}

function switchView(viewName) {
    // Hide all views
    Object.values(views).forEach(el => el.classList.add('hidden'));
    Object.values(views).forEach(el => el.classList.remove('active'));
    
    // Show target view
    views[viewName].classList.remove('hidden');
    views[viewName].classList.add('active');
}

/* =========================================
   4. ADMIN LOGIC
   ========================================= */
function renderAdminList() {
    adminList.innerHTML = '';
    questions.forEach((q, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span><strong>Q${index + 1}:</strong> ${q.text}</span>
            <button class="delete-btn" onclick="deleteQuestion(${index})">Delete</button>
        `;
        adminList.appendChild(li);
    });
}

function deleteQuestion(index) {
    if(confirm('Are you sure you want to delete this question?')) {
        questions.splice(index, 1);
        saveToStorage();
        renderAdminList();
    }
}

// Make deleteQuestion global so HTML onclick can see it
window.deleteQuestion = deleteQuestion;

adminForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const newQuestion = {
        text: document.getElementById('inp-question').value,
        options: [
            document.getElementById('inp-opt1').value,
            document.getElementById('inp-opt2').value,
            document.getElementById('inp-opt3').value,
            document.getElementById('inp-opt4').value
        ],
        correct: parseInt(document.getElementById('inp-correct').value)
    };

    questions.push(newQuestion);
    saveToStorage();
    renderAdminList();
    adminForm.reset();
    alert('Question added successfully!');
});

/* =========================================
   5. QUIZ LOGIC
   ========================================= */
function startQuiz() {
    if (questions.length === 0) {
        alert("No questions available! Please contact Admin.");
        return;
    }
    currentQuestionIndex = 0;
    score = 0;
    switchView('quiz');
    loadQuestion();
}

function loadQuestion() {
    const q = questions[currentQuestionIndex];
    
    // Update UI Texts
    questionText.textContent = q.text;
    progressText.textContent = `Question ${currentQuestionIndex + 1} of ${questions.length}`;
    scoreText.textContent = `Score: ${score}`;
    
    // Update Progress Bar
    const progressPercent = ((currentQuestionIndex) / questions.length) * 100;
    progressBarFill.style.width = `${progressPercent}%`;

    // Render Options
    optionsContainer.innerHTML = '';
    q.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = opt;
        btn.onclick = () => handleOptionClick(index, btn);
        optionsContainer.appendChild(btn);
    });
}

function handleOptionClick(selectedIndex, btnElement) {
    const q = questions[currentQuestionIndex];
    const buttons = optionsContainer.querySelectorAll('.option-btn');
    
    // Disable all buttons to prevent multiple clicks
    buttons.forEach(b => b.disabled = true);

    // Check Answer
    if (selectedIndex === q.correct) {
        btnElement.classList.add('correct');
        score++;
    } else {
        btnElement.classList.add('wrong');
        // Optional: Highlight the correct one so they learn
        buttons[q.correct].classList.add('correct');
    }

    scoreText.textContent = `Score: ${score}`;

    // Wait 1 second then go next
    setTimeout(() => {
        currentQuestionIndex++;
        if (currentQuestionIndex < questions.length) {
            loadQuestion();
        } else {
            showResults();
        }
    }, 1000);
}

function showResults() {
    finalScoreEl.textContent = score;
    totalScoreEl.textContent = `/ ${questions.length}`;
    
    const percentage = (score / questions.length) * 100;
    if (percentage === 100) resultMessage.textContent = "Perfect Score! 🏆";
    else if (percentage >= 70) resultMessage.textContent = "Great Job! 👏";
    else resultMessage.textContent = "Keep practicing! 📚";

    switchView('result');
}

/* =========================================
   6. EVENT LISTENERS
   ========================================= */
// Navigation
btnAdminLogin.addEventListener('click', () => {
    switchView('admin');
    renderAdminList();
});

btnUserLogin.addEventListener('click', () => {
    switchView('userWelcome');
    // Update info text
    document.getElementById('quiz-info-text').textContent = 
        `There are ${questions.length} questions in this quiz. Good luck!`;
});

btnAdminHome.addEventListener('click', () => switchView('login'));
btnUserBack.addEventListener('click', () => switchView('login'));
btnHome.addEventListener('click', () => switchView('login'));

// Quiz flow
btnStartQuiz.addEventListener('click', startQuiz);
btnRestart.addEventListener('click', startQuiz);

// Initialize App
init();