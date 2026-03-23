const laneConfig = [
    { key: "brackets", label: "Brackets", badge: "()", note: "Anything inside brackets gets cleared first." },
    { key: "orders", label: "Orders", badge: "^", note: "Powers and roots come before divide or multiply." },
    { key: "division", label: "Division", badge: "/", note: "Division and multiplication are handled left to right." },
    { key: "multiplication", label: "Multiplication", badge: "x", note: "Multiplication waits only if an earlier division blocks it." },
    { key: "addition", label: "Addition", badge: "+", note: "Addition comes near the end of the queue." },
    { key: "subtraction", label: "Subtraction", badge: "-", note: "Subtraction moves last unless it appears before addition at the same level." }
];

const puzzles = [
    {
        expression: "8 + 6 x 3",
        operations: [
            { id: "p1-multiply", lane: "multiplication", label: "6 x 3", explanation: "Multiply before addition.", result: "8 + 18" },
            { id: "p1-add", lane: "addition", label: "8 + 6", explanation: "This waits because multiplication has higher priority.", result: "14 x 3" }
        ],
        correctId: "p1-multiply",
        hint: "Look for multiplication. It must move before addition.",
        teaching: "BODMAS says multiplication happens before addition, so 6 x 3 goes first."
    },
    {
        expression: "(12 - 4) x 2",
        operations: [
            { id: "p2-bracket", lane: "brackets", label: "12 - 4", explanation: "Brackets always go first.", result: "8 x 2" },
            { id: "p2-multiply", lane: "multiplication", label: "8 x 2", explanation: "This can only happen after the bracket is solved.", result: "16" }
        ],
        correctId: "p2-bracket",
        hint: "The bracket bus always leaves first.",
        teaching: "Even though multiplication exists, the bracket must be solved before anything outside it."
    },
    {
        expression: "18 / 3 x 2",
        operations: [
            { id: "p3-divide", lane: "division", label: "18 / 3", explanation: "Division and multiplication share priority, so use left to right.", result: "6 x 2" },
            { id: "p3-multiply", lane: "multiplication", label: "3 x 2", explanation: "This is later in the expression, so it waits.", result: "18 / 6" }
        ],
        correctId: "p3-divide",
        hint: "Division and multiplication are tied, so read left to right.",
        teaching: "For division and multiplication, the earlier operation wins. Here 18 / 3 comes first."
    },
    {
        expression: "5 + 2^3 x 4",
        operations: [
            { id: "p4-order", lane: "orders", label: "2^3", explanation: "Powers happen before multiplication.", result: "5 + 8 x 4" },
            { id: "p4-multiply", lane: "multiplication", label: "2^3 x 4", explanation: "The power has to be simplified first.", result: "5 + 32" }
        ],
        correctId: "p4-order",
        hint: "Powers belong to the Orders bus.",
        teaching: "Orders means indices and roots. 2^3 must be evaluated before multiplying by 4."
    },
    {
        expression: "14 - 6 + 3",
        operations: [
            { id: "p5-subtract", lane: "subtraction", label: "14 - 6", explanation: "Addition and subtraction share priority, so solve left to right.", result: "8 + 3" },
            { id: "p5-add", lane: "addition", label: "6 + 3", explanation: "This is later in the queue, so it waits.", result: "14 - 9" }
        ],
        correctId: "p5-subtract",
        hint: "Addition and subtraction are tied. Read from left to right.",
        teaching: "Because addition and subtraction have equal priority, the leftmost one is chosen first."
    },
    {
        expression: "(9 + 3) / 4 + 7",
        operations: [
            { id: "p6-bracket", lane: "brackets", label: "9 + 3", explanation: "Bracket work must finish first.", result: "12 / 4 + 7" },
            { id: "p6-division", lane: "division", label: "12 / 4", explanation: "Division is important, but the bracket still comes first.", result: "3 + 7" },
            { id: "p6-addition", lane: "addition", label: "4 + 7", explanation: "This is blocked by the division before it.", result: "(9 + 3) / 11" }
        ],
        correctId: "p6-bracket",
        hint: "Before division or addition, finish the bracket.",
        teaching: "The bracket creates its own mini-problem. That mini-problem must be solved first."
    },
    {
        expression: "3 x (10 - 4) + 2",
        operations: [
            { id: "p7-bracket", lane: "brackets", label: "10 - 4", explanation: "Anything inside brackets is first.", result: "3 x 6 + 2" },
            { id: "p7-multiply", lane: "multiplication", label: "3 x 10", explanation: "You cannot jump into the bracketed term this way.", result: "30 - 4 + 2" },
            { id: "p7-add", lane: "addition", label: "6 + 2", explanation: "Addition waits until multiplication is done.", result: "3 x 8" }
        ],
        correctId: "p7-bracket",
        hint: "The bracket creates the first stop in the route.",
        teaching: "Solve the bracketed subtraction before multiplying the result by 3."
    },
    {
        expression: "24 / 2 + 3 x 2",
        operations: [
            { id: "p8-divide", lane: "division", label: "24 / 2", explanation: "Division and multiplication both outrank addition, and this one appears first.", result: "12 + 3 x 2" },
            { id: "p8-multiply", lane: "multiplication", label: "3 x 2", explanation: "This is also high priority but appears later than the division.", result: "24 / 2 + 6" },
            { id: "p8-add", lane: "addition", label: "2 + 3", explanation: "Addition cannot happen before division and multiplication.", result: "24 / 5 x 2" }
        ],
        correctId: "p8-divide",
        hint: "Both division and multiplication matter here. Choose the leftmost of those two.",
        teaching: "When division and multiplication are both present at the same level, solve the first one from the left."
    }
];

const state = {
    score: 0,
    lives: 3,
    level: 1,
    usedPuzzleIndexes: [],
    currentPuzzle: null,
    leaderboard: Array.isArray(window.initialScores) ? [...window.initialScores] : [],
    roundLocked: false
};

const scoreValue = document.getElementById("scoreValue");
const livesValue = document.getElementById("livesValue");
const levelValue = document.getElementById("levelValue");
const expressionText = document.getElementById("expressionText");
const goalText = document.getElementById("goalText");
const busYard = document.getElementById("busYard");
const feedbackBox = document.getElementById("feedbackBox");
const hintButton = document.getElementById("hintButton");
const skipButton = document.getElementById("skipButton");
const newRoundButton = document.getElementById("newRoundButton");
const leaderboardList = document.getElementById("leaderboardList");
const nameModal = document.getElementById("nameModal");
const scoreForm = document.getElementById("scoreForm");
const closeModalButton = document.getElementById("closeModalButton");
const playerNameInput = document.getElementById("playerName");

function updateHud() {
    scoreValue.textContent = state.score;
    livesValue.textContent = state.lives;
    levelValue.textContent = state.level;
}

function setFeedback(message, tone = "neutral") {
    feedbackBox.className = `feedback-box ${tone}`;
    feedbackBox.textContent = message;
}

function getNextPuzzle() {
    if (state.usedPuzzleIndexes.length === puzzles.length) {
        state.usedPuzzleIndexes = [];
    }

    const availableIndexes = puzzles
        .map((_, index) => index)
        .filter((index) => !state.usedPuzzleIndexes.includes(index));

    const randomIndex = availableIndexes[Math.floor(Math.random() * availableIndexes.length)];
    state.usedPuzzleIndexes.push(randomIndex);
    return puzzles[randomIndex];
}

function renderLeaderboard() {
    if (!state.leaderboard.length) {
        leaderboardList.innerHTML = '<p class="empty-board">No scores saved yet. Be the first player.</p>';
        return;
    }

    leaderboardList.innerHTML = state.leaderboard
        .slice(0, 8)
        .map((entry) => `
            <div class="leaderboard-row">
                <span>${escapeHtml(entry.name || "Player")}</span>
                <strong>${Number(entry.score || 0)}</strong>
            </div>
        `)
        .join("");
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function renderPuzzle() {
    const puzzle = state.currentPuzzle;
    state.roundLocked = false;
    expressionText.textContent = puzzle.expression;
    goalText.textContent = "Choose the operation card that must move first according to BODMAS.";

    const operationsByLane = laneConfig.map((lane) => ({
        ...lane,
        operations: puzzle.operations.filter((operation) => operation.lane === lane.key)
    }));

    busYard.innerHTML = operationsByLane.map((lane) => `
        <section class="bus-lane">
            <div class="bus-lane-head">
                <div class="bus-lane-title">
                    <div class="lane-badge">${lane.badge}</div>
                    <div>
                        <p class="lane-name">${lane.label}</p>
                        <p class="lane-note">${lane.note}</p>
                    </div>
                </div>
                <span>${lane.operations.length} card${lane.operations.length === 1 ? "" : "s"}</span>
            </div>
            <div class="operation-list">
                ${lane.operations.length ? lane.operations.map((operation) => `
                    <button class="operation-card" type="button" data-operation-id="${operation.id}">
                        <span class="operation-expression">${operation.label}</span>
                        <span class="operation-meta">${operation.explanation}</span>
                    </button>
                `).join("") : '<div class="operation-meta">No waiting operations in this lane.</div>'}
            </div>
        </section>
    `).join("");

    for (const button of busYard.querySelectorAll(".operation-card")) {
        button.addEventListener("click", () => handleChoice(button.dataset.operationId, button));
    }
}

function startRound(reset = false) {
    if (reset) {
        state.score = 0;
        state.lives = 3;
        state.level = 1;
        state.usedPuzzleIndexes = [];
        closeModal();
    }

    state.currentPuzzle = getNextPuzzle();
    updateHud();
    renderPuzzle();
    setFeedback("Choose the operation that should happen first.", "neutral");
}

function completeRound() {
    state.score += 10;
    state.level += 1;
    updateHud();

    setFeedback(`${state.currentPuzzle.teaching} Next expression preview: ${state.currentPuzzle.operations.find((item) => item.id === state.currentPuzzle.correctId)?.result || ""}`, "success");

    if (state.level > 5) {
        openModal();
        return;
    }

    window.setTimeout(() => startRound(false), 1200);
}

function handleChoice(operationId, button) {
    if (state.roundLocked) {
        return;
    }

    const chosen = state.currentPuzzle.operations.find((operation) => operation.id === operationId);

    if (!chosen) {
        return;
    }

    if (operationId === state.currentPuzzle.correctId) {
        state.roundLocked = true;
        button.classList.add("correct");
        goalText.textContent = `${chosen.label} is the correct next step.`;
        completeRound();
        return;
    }

    state.roundLocked = true;
    state.lives -= 1;
    updateHud();
    button.classList.add("wrong");
    setFeedback(`Not this one. ${chosen.explanation}`, "error");

    if (state.lives <= 0) {
        setFeedback(`Route ended. ${state.currentPuzzle.teaching}`, "error");
        openModal();
        return;
    }

    window.setTimeout(() => {
        renderPuzzle();
        setFeedback("Try once more. Choose the operation that should happen first.", "neutral");
    }, 850);
}

function showHint() {
    setFeedback(state.currentPuzzle.hint, "neutral");
}

function skipPuzzle() {
    state.score = Math.max(0, state.score - 2);
    updateHud();
    setFeedback(`Puzzle skipped. ${state.currentPuzzle.hint}`, "neutral");
    window.setTimeout(() => startRound(false), 600);
}

function openModal() {
    nameModal.classList.remove("hidden");
    nameModal.setAttribute("aria-hidden", "false");
    playerNameInput.focus();
}

function closeModal() {
    nameModal.classList.add("hidden");
    nameModal.setAttribute("aria-hidden", "true");
}

async function saveScore(event) {
    event.preventDefault();

    const payload = {
        name: playerNameInput.value.trim() || "Player",
        score: state.score,
        level: state.level
    };

    try {
        const response = await fetch("save_score.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok || !data.ok) {
            throw new Error(data.message || "Could not save score.");
        }

        state.leaderboard = data.scores || [];
        renderLeaderboard();
        closeModal();
        playerNameInput.value = "";
        startRound(true);
        setFeedback("Score saved. A fresh route has started.", "success");
    } catch (error) {
        setFeedback(error.message || "Could not save the score right now.", "error");
    }
}

hintButton.addEventListener("click", showHint);
skipButton.addEventListener("click", skipPuzzle);
newRoundButton.addEventListener("click", () => startRound(true));
scoreForm.addEventListener("submit", saveScore);
closeModalButton.addEventListener("click", () => {
    closeModal();
    startRound(true);
});

renderLeaderboard();
startRound(true);
