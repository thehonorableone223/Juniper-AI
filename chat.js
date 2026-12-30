
const input = document.querySelector("textarea");
const send = document.querySelector(".send");
const welcome = document.getElementById("welcome");

let enginePromise;
let busy = false;
let history = JSON.parse(localStorage.getItem("juniperHistory") || "[]");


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

  return message;
}

async function getEngine() {
  if (!enginePromise) {
    enginePromise = (async () => {
      if (!navigator.gpu) {
        throw new Error("Your browser does not support WebGPU.");
      }

      const { CreateMLCEngine } = await import(
        "https://esm.run/@mlc-ai/web-llm"
      );

      return CreateMLCEngine(
        "Llama-3.2-1B-Instruct-q4f16_1-MLC"
          initProgressCallback: progress => {
            send.textContent =
              Math.round(progress.progress * 100) + "%";
          }
        }
      );
    })().catch(error => {
      enginePromise = null;
      throw error;
    });
  }

  return enginePromise;
}

async function sendMessage() {
  const text = input.value.trim();

  if (!text || busy) return;

  busy = true;
  send.disabled = true;
  welcome.style.display = "none";
  chat.style.display = "block";

  addMessage(text, "user");
  input.value = "";

  const reply = addMessage("Loading Juniper...", "assistant");

  try {
    const engine = await getEngine();

    reply.textContent = "Thinking...";
    send.textContent = "...";

    const response = await engine.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are Juniper AI, a friendly educational assistant.
          Explain topics clearly.
          Create flashcards, Cornell notes, quizzes,
          study guides and summaries.
          Be accurate, safe and helpful.
          Admit when you are unsure.`
        },
        ...history,
        {
          role: "user",
          content: text
        }
      ],
      temperature: 0.7,
      max_tokens: 256,
      stream: true
    });

    let answer = "";
    reply.textContent = "";

        for await (const chunk of response) {
      answer += chunk.choices[0]?.delta?.content || "";

      if (answer.length - reply.textContent.length >= 20) {
        reply.textContent = answer;
        chat.scrollTop = chat.scrollHeight;
      }
    }

    reply.textContent = answer;
    chat.scrollTop = chat.scrollHeight;

    history.push(
      { role: "user", content: text },
      { role: "assistant", content: answer }
    );
localStorage.setItem("juniperHistory", JSON.stringify(history));
  } catch (error) {
    reply.textContent = "Juniper error: " + error.message;
  } finally {
    busy = false;
    send.disabled = false;
    send.textContent = "↑";
  }
}

if (history.length > 0) {
  welcome.style.display = "none";
  chat.style.display = "block";

  history.forEach(message => {
    addMessage(message.content, message.role);
  });
}

input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

document.querySelector("aside button")
  .addEventListener("click", () => {
    if (busy) return;

    history = [];
    localStorage.removeItem("juniperHistory");
    chat.replaceChildren();
    chat.style.display = "none";
    welcome.style.display = "";
    input.value = "";
  });
