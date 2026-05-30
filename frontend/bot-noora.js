const botToggle = document.getElementById("botNooraToggle");
const botWidget = document.getElementById("botNooraWidget");
const botClose = document.getElementById("botNooraClose");
const botMessages = document.getElementById("botNooraMessages");
const botForm = document.getElementById("botNooraForm");
const botInput = document.getElementById("botNooraInput");
const quickActions = document.getElementById("botNooraQuickActions");

const BOT_NOORA_API_URL = "http://127.0.0.1:8000/chat";

let conversationHistory = [];

function openBot() {
  botWidget.classList.add("open");
  botToggle.classList.add("hidden");
  botInput.focus();
}

function closeBot() {
  botWidget.classList.remove("open");
  botToggle.classList.remove("hidden");
}

function createMessageElement(type, content) {
  const message = document.createElement("div");
  message.className = type === "user" ? "user-message" : "bot-message";

  if (type === "bot") {
    const label = document.createElement("strong");
    label.textContent = "Bot-Noora";
    message.appendChild(label);

    const text = document.createElement("p");
    text.textContent = content;
    message.appendChild(text);

    return message;
  }

  message.textContent = content;
  return message;
}

function addMessage(type, content) {
  const messageElement = createMessageElement(type, content);
  botMessages.appendChild(messageElement);
  botMessages.scrollTop = botMessages.scrollHeight;
}

function addTypingMessage() {
  const typing = document.createElement("div");
  typing.className = "bot-message bot-typing";
  typing.id = "botTyping";
  typing.textContent = "Bot-Noora is thinking...";
  botMessages.appendChild(typing);
  botMessages.scrollTop = botMessages.scrollHeight;
}

function removeTypingMessage() {
  const typing = document.getElementById("botTyping");
  if (typing) {
    typing.remove();
  }
}

async function askBotNoora(question) {
  const response = await fetch(BOT_NOORA_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message: question,
      history: conversationHistory
    })
  });

  if (!response.ok) {
    throw new Error("Bot-Noora API request failed.");
  }

  const data = await response.json();
  return data.answer;
}

async function handleQuestion(question) {
  if (!question.trim()) return;

  addMessage("user", question);
  conversationHistory.push({ role: "user", content: question });

  addTypingMessage();

  try {
    const answer = await askBotNoora(question);

    removeTypingMessage();
    addMessage("bot", answer);

    conversationHistory.push({ role: "assistant", content: answer });
    conversationHistory = conversationHistory.slice(-8);
  } catch (error) {
    removeTypingMessage();
    addMessage(
      "bot",
      "I could not connect to Bot-Noora right now. Make sure the backend is running locally on http://127.0.0.1:8000."
    );
    console.error(error);
  }
}

botToggle.addEventListener("click", openBot);
botClose.addEventListener("click", closeBot);

botForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const question = botInput.value;
  botInput.value = "";

  handleQuestion(question);
});

quickActions.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) return;

  const question = button.dataset.question;
  handleQuestion(question);
});