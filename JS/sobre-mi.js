"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const inicioCard = document.getElementById("inicioCard");
  const catPiece = document.getElementById("catPiece");
  const gameDice = document.getElementById("gameDice");
  const diceGrid = document.getElementById("diceGrid");
  const stepCards = Array.from(document.querySelectorAll(".board-card[data-step]"));

  if (!inicioCard || !catPiece || !gameDice || !diceGrid || stepCards.length === 0) {
    return;
  }

  const dotLayouts = {
    1: [5],
    2: [1, 9],
    3: [1, 5, 9],
    4: [1, 3, 7, 9],
    5: [1, 3, 5, 7, 9],
    6: [1, 3, 4, 6, 7, 9]
  };

  function renderDice(face) {
    const activeDots = new Set(dotLayouts[face] || dotLayouts[1]);
    diceGrid.innerHTML = "";

    for (let i = 1; i <= 9; i += 1) {
      const dot = document.createElement("span");
      if (activeDots.has(i)) {
        dot.className = "dice-dot";
      }
      diceGrid.appendChild(dot);
    }
  }

  let currentStep = 1;
  let isMoving = false;

  function getCard(step) {
    return document.querySelector(`.board-card[data-step="${step}"]`);
  }

  function placeCat(step, walking) {
    const targetCard = getCard(step);
    if (!targetCard) {
      return;
    }

    stepCards.forEach((card) => card.classList.remove("cat-active"));
    targetCard.classList.add("cat-active");
    targetCard.appendChild(catPiece);

    if (walking) {
      catPiece.classList.remove("is-walking");
      void catPiece.offsetWidth;
      catPiece.classList.add("is-walking");
    } else {
      catPiece.classList.remove("is-walking");
    }
  }

  function triggerMeow() {
    const metaCard = getCard(10);
    if (!metaCard) {
      return;
    }

    const bubble = document.createElement("span");
    bubble.className = "meow-bubble";
    bubble.textContent = "Meow!";
    metaCard.appendChild(bubble);

    window.setTimeout(() => {
      bubble.remove();
    }, 1500);

    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance("meow");
      utterance.lang = "en-US";
      utterance.rate = 1;
      utterance.pitch = 1.2;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  }

  function wait(ms) {
    return new Promise((resolve) => {
      window.setTimeout(resolve, ms);
    });
  }

  async function walkCat(steps) {
    const maxStep = stepCards.length;
    const targetStep = Math.min(maxStep, currentStep + steps);

    while (currentStep < targetStep) {
      currentStep += 1;
      placeCat(currentStep, true);
      await wait(180);
    }

    if (currentStep === 10) {
      triggerMeow();
    }
  }

  renderDice(5);

  inicioCard.addEventListener("click", (event) => {
    event.preventDefault();

    gameDice.hidden = false;
    catPiece.hidden = false;
    currentStep = 1;
    placeCat(currentStep, false);

    gameDice.style.animation = "none";
    catPiece.style.animation = "none";
    void gameDice.offsetWidth;
    void catPiece.offsetWidth;
    gameDice.style.animation = "";
    catPiece.style.animation = "";
  });

  async function rollAndMove() {
    if (isMoving) {
      return;
    }

    if (catPiece.hidden) {
      catPiece.hidden = false;
      currentStep = 1;
      placeCat(currentStep, false);
    }

    if (gameDice.hidden) {
      gameDice.hidden = false;
    }

    isMoving = true;

    gameDice.classList.remove("is-rolling");
    void gameDice.offsetWidth;
    gameDice.classList.add("is-rolling");

    const face = Math.floor(Math.random() * 6) + 1;
    renderDice(face);
    await walkCat(face);

    window.setTimeout(() => {
      gameDice.classList.remove("is-rolling");
    }, 430);

    isMoving = false;
  }

  gameDice.addEventListener("click", (event) => {
    event.preventDefault();
    rollAndMove();
  });

  gameDice.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      rollAndMove();
    }
  });
});
