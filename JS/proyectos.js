"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const cells = Array.from(document.querySelectorAll(".loteria-cell"));
  const deckButton = document.getElementById("deckButton");
  const deckCount = document.getElementById("deckCount");
  const revealedZone = document.getElementById("revealedZone");
  const repeatButton = document.getElementById("repeatButton");
  const loteriaMessage = document.getElementById("loteriaMessage");

  if (!cells.length || !deckButton || !deckCount || !revealedZone || !repeatButton || !loteriaMessage) {
    return;
  }

  const baseCards = cells.map((cell) => {
    const icon = cell.querySelector(".cell-icon")?.textContent?.trim() || "🎴";
    const text = cell.querySelector(".cell-text")?.textContent?.trim() || "CARTA";
    return { icon, text };
  });

  let cardPool = [];
  let index = 0;

  function normalize(value) {
    return value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toUpperCase();
  }

  function markBoardCell(cardText) {
    const target = cells.find((cell) => {
      const text = cell.querySelector(".cell-text")?.textContent || "";
      return normalize(text) === normalize(cardText);
    });

    if (target) {
      target.classList.add("marked");
    }
  }

  function shuffleCards(cards) {
    const arr = [...cards];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function updateDeckUI() {
    const left = cardPool.length - index;
    deckCount.textContent = String(left);
    deckButton.disabled = left <= 0;
    repeatButton.hidden = left !== 0;
    loteriaMessage.hidden = left !== 0;
  }

  function createCard({ icon, text }) {
    const card = document.createElement("article");
    card.className = "lot-card";
    card.innerHTML = `
      <div class="lot-card-inner">
        <div class="lot-face back"></div>
        <div class="lot-face front">
          <span class="corner left">${icon}</span>
          <span class="corner right">${icon}</span>
          <span class="f-icon">${icon}</span>
          <span class="f-text">${text}</span>
        </div>
      </div>
    `;
    card.style.setProperty("--stack-index", String(index));
    return card;
  }

  function drawCard() {
    if (index >= cardPool.length) {
      return;
    }

    const cardData = cardPool[index];
    const card = createCard(cardData);
    index += 1;
    revealedZone.appendChild(card);
    markBoardCell(cardData.text);

    requestAnimationFrame(() => {
      card.classList.add("is-revealed");
    });

    updateDeckUI();
  }

  function resetGame() {
    index = 0;
    cardPool = shuffleCards(baseCards);
    revealedZone.innerHTML = "";
    cells.forEach((cell) => cell.classList.remove("marked"));
    loteriaMessage.hidden = true;
    updateDeckUI();
  }

  deckButton.addEventListener("click", drawCard);
  repeatButton.addEventListener("click", resetGame);

  resetGame();
});
