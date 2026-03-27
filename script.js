const panels = [...document.querySelectorAll(".panel")];
const navPills = [...document.querySelectorAll(".nav-pill")];
const jumpButtons = [...document.querySelectorAll("[data-jump]")];
const playButtons = [...document.querySelectorAll(".play-audio")];

const quizData = [
  {
    question: "在垫子上，我们最重要的是？",
    options: ["比谁更凶", "安全和友好", "跑来跑去"],
    answer: 1,
    feedback: "对了。巴柔先学安全，再学动作。",
  },
  {
    question: "伙伴说不舒服的时候，我们应该？",
    options: ["马上停下来", "装作没听见", "继续用力"],
    answer: 0,
    feedback: "答对了。听到伙伴不舒服，要立刻停。",
  },
  {
    question: "像小虾一样往后滑的动作叫什么？",
    options: ["小桥", "乌龟", "小虾滑一滑"],
    answer: 2,
    feedback: "没错，就是小虾滑一滑。",
  },
];

let currentQuizIndex = 0;
let currentChoice = null;
const correctAnswers = new Set();

const quizProgress = document.getElementById("quiz-progress");
const quizQuestion = document.getElementById("quiz-question");
const quizOptions = document.getElementById("quiz-options");
const quizFeedback = document.getElementById("quiz-feedback");
const quizNext = document.getElementById("quiz-next");
const stickerRow = document.getElementById("sticker-row");
const taskRows = {
  intro: document.querySelector('[data-task-row="intro"] .task-dot'),
  moves: document.querySelector('[data-task-row="moves"] .task-dot'),
  quiz: document.querySelector('[data-task-row="quiz"] .task-dot'),
};

function showPanel(targetId) {
  panels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === targetId);
  });
  navPills.forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.target === targetId);
  });

  if (targetId === "story") {
    markTaskDone("intro");
  }

  if (targetId === "moves") {
    markTaskDone("moves");
  }
}

function pauseOtherAudio(activeAudio) {
  document.querySelectorAll("audio").forEach((audio) => {
    if (audio !== activeAudio) {
      audio.pause();
      audio.currentTime = 0;
    }
  });
}

function playAudioByKey(key) {
  const audio = document.getElementById(`audio-${key}`);
  if (key === "intro" || key === "story") {
    markTaskDone("intro");
  }
  if (key === "moves" || key === "shrimp" || key === "bridge" || key === "turtle") {
    markTaskDone("moves");
  }
  if (audio) {
    pauseOtherAudio(audio);
    audio.currentTime = 0;
    const playPromise = audio.play();
    if (playPromise) {
      playPromise.catch(() => {
        speakFallback(key);
      });
    }
    return;
  }
  speakFallback(key);
}

function speakFallback(key) {
  const fallbackText = {
    intro: "你好，钱一多。欢迎来到巴柔小岛，我们一起来认识巴西柔术吧。",
    story:
      "巴西柔术像垫子上的解谜游戏。最重要的是安全、友好，还有认真听老师。",
    moves:
      "今天先认识三个动作，小虾滑一滑，小桥顶一顶，还有乌龟缩一缩。",
    shrimp: "小虾滑一滑，是帮自己腾出空间的动作。",
    bridge: "小桥顶一顶，会让你的身体更有力。",
    turtle: "乌龟缩一缩，先把自己保护好。",
    quiz: "选一个你觉得对的答案，答对就会得到一颗星星。",
  };

  if (!window.speechSynthesis || !fallbackText[key]) {
    return;
  }

  const utterance = new SpeechSynthesisUtterance(fallbackText[key]);
  utterance.lang = "zh-CN";
  utterance.rate = 0.92;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

function renderQuiz() {
  const item = quizData[currentQuizIndex];
  currentChoice = null;
  quizProgress.textContent = `第 ${currentQuizIndex + 1} 题 / 共 ${quizData.length} 题`;
  quizQuestion.textContent = item.question;
  quizFeedback.textContent = "";
  quizNext.disabled = true;
  quizOptions.innerHTML = "";

  item.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.className = "quiz-option";
    button.type = "button";
    button.textContent = option;
    button.addEventListener("click", () => handleQuizChoice(index, button));
    quizOptions.appendChild(button);
  });
}

function handleQuizChoice(index, button) {
  if (currentChoice !== null) {
    return;
  }

  const item = quizData[currentQuizIndex];
  const optionButtons = [...quizOptions.querySelectorAll(".quiz-option")];
  currentChoice = index;

  optionButtons.forEach((optionButton, optionIndex) => {
    optionButton.disabled = true;
    if (optionIndex === item.answer) {
      optionButton.classList.add("correct");
    }
  });

  if (index === item.answer) {
    button.classList.add("correct");
    quizFeedback.textContent = item.feedback;
    correctAnswers.add(currentQuizIndex);
    updateStickers();
  } else {
    button.classList.add("wrong");
    quizFeedback.textContent = `再记一下：${item.feedback}`;
  }

  quizNext.disabled = false;
  quizNext.textContent =
    currentQuizIndex === quizData.length - 1 ? "再玩一次" : "下一题";
}

function updateStickers() {
  const earnedStickers = correctAnswers.size;
  [...stickerRow.children].forEach((sticker, index) => {
    sticker.classList.toggle("earned", index < earnedStickers);
    sticker.textContent = index < earnedStickers ? "★" : "☆";
  });

  if (earnedStickers === quizData.length) {
    markTaskDone("quiz");
  }
}

function markTaskDone(taskKey) {
  if (taskRows[taskKey]) {
    taskRows[taskKey].classList.add("done");
  }
}

navPills.forEach((pill) => {
  pill.addEventListener("click", () => showPanel(pill.dataset.target));
});

jumpButtons.forEach((button) => {
  button.addEventListener("click", () => showPanel(button.dataset.jump));
});

playButtons.forEach((button) => {
  button.addEventListener("click", () => playAudioByKey(button.dataset.audio));
});

quizNext.addEventListener("click", () => {
  if (currentQuizIndex === quizData.length - 1) {
    currentQuizIndex = 0;
  } else {
    currentQuizIndex += 1;
  }
  renderQuiz();
});

renderQuiz();
updateStickers();
