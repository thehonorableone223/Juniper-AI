
const input = document.querySelector("textarea");
const send = document.querySelector(".send");
const welcome = document.getElementById("welcome");

const chat = document.createElement("div");

chat.style.cssText = `
  flex: 1;
  overflow-y: auto;
  padding: 25px;
  width: 100%;
  max-width: 850px;
  margin: auto;
  display: none;
`;

welcome.after(chat);

function addMessage(text, role) {
  const message = document.createElement("div");

  message.style.cssText = `
    padding: 15px 20px;
    margin: 15px 0;
    border-radius: 18px;
    white-space: pre-wrap;
    line-height: 1.6;
    overflow-wrap: anywhere;
    background: ${role === "user" ? "#292c34" : "transparent"};
    margin-left: ${role === "user" ? "20%" : "0"};
  `;

  message.textContent = text;
  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
}

async function sendMessage() {
  const text = input.value.trim();
  if (!text) return;

  welcome.style.display = "none";
  chat.style.display = "block";

  addMessage(text, "user");
  input.value = "";

  addMessage(
    "Juniper's AI engine is not connected yet.",
    "assistant"
  );
}

send.addEventListener("click", sendMessage);

input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

document.querySelector("aside button")
  .addEventListener("click", () => {
    chat.replaceChildren();
    chat.style.display = "none";
    welcome.style.display = "";
    input.value = "";
  });
