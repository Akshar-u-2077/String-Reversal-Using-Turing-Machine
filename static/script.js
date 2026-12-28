const expressionInput = document.getElementById("expression");

const validateBtn = document.getElementById("validateBtn");
const clearBtn = document.getElementById("clearBtn");

const resultCard = document.getElementById("resultCard");
const resultIcon = document.getElementById("resultIcon");
const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");
const ioSummary = document.getElementById("ioSummary");
const inputValueLabel = document.getElementById("inputValueLabel");
const outputValueLabel = document.getElementById("outputValueLabel");

const tapeDisplay = document.getElementById("tapeDisplay");
const headReadout = document.getElementById("headReadout");
const operationText = document.getElementById("operationText");
const stepCounter = document.getElementById("stepCounter");
const liveStateBadge = document.getElementById("liveStateBadge");
const activeRuleBadge = document.getElementById("activeRuleBadge");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const playBtn = document.getElementById("playBtn");
const endBtn = document.getElementById("endBtn");

const progressBar = document.getElementById("progressBar");

/**
 * Single-Tape Turing Machine for reversing strings over {a, b}.
 * Matches StringReversalTM in tm.py.
 */
class StringReversalTM {
    constructor() {
        this.INPUT_ALPHABET = new Set(["a", "b"]);
        this.START_STATE = "q0";
        this.FINAL_STATE = "q6";

        this.TRANSITIONS = {
            "q0,a": ["q0", "a", "R", "edge-q0-self", "Scan right past 'a'"],
            "q0,b": ["q0", "b", "R", "edge-q0-self", "Scan right past 'b'"],
            "q0,B": ["q1", "#", "L", "edge-q0-q1", "Mark input end with '#' and move left"],

            "q1,X": ["q1", "X", "L", "edge-q1-self", "Skip marked 'X' (a)"],
            "q1,Y": ["q1", "Y", "L", "edge-q1-self", "Skip marked 'Y' (b)"],
            "q1,a": ["q2", "X", "R", "edge-q1-q2", "Mark 'a' as 'X' and carry right"],
            "q1,b": ["q3", "Y", "R", "edge-q1-q3", "Mark 'b' as 'Y' and carry right"],
            "q1,B": ["q5", "B", "R", "edge-q1-q5", "All symbols copied; erase markers"],

            "q2,a": ["q2", "a", "R", "edge-q2-self", "Carry 'a' right over 'a'"],
            "q2,b": ["q2", "b", "R", "edge-q2-self", "Carry 'a' right over 'b'"],
            "q2,X": ["q2", "X", "R", "edge-q2-self", "Carry 'a' right over 'X'"],
            "q2,Y": ["q2", "Y", "R", "edge-q2-self", "Carry 'a' right over 'Y'"],
            "q2,#": ["q2", "#", "R", "edge-q2-self", "Carry 'a' right past '#'"],
            "q2,B": ["q4", "a", "L", "edge-q2-q4", "Write 'a' at blank and return left"],

            "q3,a": ["q3", "a", "R", "edge-q3-self", "Carry 'b' right over 'a'"],
            "q3,b": ["q3", "b", "R", "edge-q3-self", "Carry 'b' right over 'b'"],
            "q3,X": ["q3", "X", "R", "edge-q3-self", "Carry 'b' right over 'X'"],
            "q3,Y": ["q3", "Y", "R", "edge-q3-self", "Carry 'b' right over 'Y'"],
            "q3,#": ["q3", "#", "R", "edge-q3-self", "Carry 'b' right past '#'"],
            "q3,B": ["q4", "b", "L", "edge-q3-q4", "Write 'b' at blank and return left"],

            "q4,a": ["q4", "a", "L", "edge-q4-self", "Return left past 'a'"],
            "q4,b": ["q4", "b", "L", "edge-q4-self", "Return left past 'b'"],
            "q4,#": ["q1", "#", "L", "edge-q4-q1", "Reached '#', find next unmarked"],

            "q5,X": ["q5", "B", "R", "edge-q5-self", "Erase marker 'X' to 'B'"],
            "q5,Y": ["q5", "B", "R", "edge-q5-self", "Erase marker 'Y' to 'B'"],
            "q5,#": ["q6", "B", "R", "edge-q5-q6", "Erase '#' and halt in final state q6"]
        };
    }

    reverse(text) {
        for (let i = 0; i < text.length; i++) {
            const ch = text[i];
            if (!this.INPUT_ALPHABET.has(ch)) {
                return {
                    accepted: false,
                    input: text,
                    output: "",
                    message: `Unsupported symbol '${ch}' at position ${i + 1}. Only 'a' and 'b' are allowed.`,
                    trace: []
                };
            }
        }

        const tape = ["B", ...text.split(""), "B", "B"];
        let head = 1;
        let state = this.START_STATE;

        const trace = [{
            step: 0,
            from_state: this.START_STATE,
            state: this.START_STATE,
            read: tape[head],
            write: tape[head],
            move: "START",
            edge_id: "start",
            rule: `Initial state ${this.START_STATE}, head at index ${head}`,
            operation: "Initialize tape with input string",
            tape: [...tape],
            head,
            status: "Running"
        }];

        let stepNum = 0;
        const maxSteps = Math.max(200, (text.length + 2) * (text.length + 4) * 3);

        while (state !== this.FINAL_STATE && stepNum < maxSteps) {
            const symbol = tape[head];
            const transition = this.TRANSITIONS[`${state},${symbol}`];

            if (!transition) {
                return {
                    accepted: false,
                    input: text,
                    output: "",
                    message: `No transition defined for δ(${state}, ${symbol}).`,
                    trace
                };
            }

            const [nextState, writeSym, moveDir, edgeId, description] = transition;
            stepNum += 1;

            tape[head] = writeSym;
            if (moveDir === "R") {
                head += 1;
                if (head >= tape.length) {
                    tape.push("B");
                }
            } else if (moveDir === "L") {
                head -= 1;
                if (head < 0) {
                    tape.unshift("B");
                    head = 0;
                }
            }

            const rule = `δ(${state}, ${symbol}) = (${nextState}, ${writeSym}, ${moveDir})`;
            const status = nextState === this.FINAL_STATE ? "Accepted" : "Running";

            trace.push({
                step: stepNum,
                from_state: state,
                state: nextState,
                read: symbol,
                write: writeSym,
                move: moveDir,
                edge_id: edgeId,
                rule,
                operation: description,
                tape: [...tape],
                head,
                status
            });

            state = nextState;
        }

        const reversedOutput = tape.filter((ch) => this.INPUT_ALPHABET.has(ch)).join("");

        return {
            accepted: state === this.FINAL_STATE,
            input: text,
            output: reversedOutput,
            message: `Halted in final state ${this.FINAL_STATE}. Output: '${reversedOutput}'`,
            trace
        };
    }
}

const tmEngine = new StringReversalTM();

let traceData = [];
let currentStep = 0;
let animationTimer = null;

function stopAnimation() {
    if (animationTimer !== null) {
        clearInterval(animationTimer);
        animationTimer = null;
    }

    if (playBtn) {
        playBtn.textContent =
            traceData.length > 0 && currentStep === traceData.length - 1
                ? "Replay"
                : "Play";
    }
}

function renderTape(step) {
    if (!tapeDisplay) {
        return;
    }

    tapeDisplay.replaceChildren();

    if (!step) {
        const empty = document.createElement("span");
        empty.className = "tape-empty";
        empty.textContent = "Enter a string over {a, b} to initialize the Turing Machine tape.";
        tapeDisplay.appendChild(empty);
        if (headReadout) {
            headReadout.textContent = "Head: — | Read: — | Write: — | Move: —";
        }
        return;
    }

    const isAccepted = step.state === "q6";

    step.tape.forEach((symbol, index) => {
        const wrap = document.createElement("div");
        wrap.className = "tape-cell-wrap";

        const pointer = document.createElement("span");
        pointer.className = "head-pointer";
        if (index === step.head) {
            pointer.textContent = "▼ HEAD";
            if (isAccepted) {
                pointer.classList.add("is-accepted");
            }
        }

        const cell = document.createElement("div");
        cell.className = "tape-cell";
        if (symbol === "B") {
            cell.classList.add("is-blank");
        } else if (symbol === "X" || symbol === "Y" || symbol === "#") {
            cell.classList.add("is-marker");
        }

        if (index === step.head) {
            cell.classList.add("is-head");
            if (isAccepted) {
                cell.classList.add("is-accepted");
            }
        }

        cell.textContent = symbol;
        wrap.append(pointer, cell);
        tapeDisplay.appendChild(wrap);
    });

    const activeCell = tapeDisplay.querySelector(".tape-cell.is-head");
    if (activeCell) {
        activeCell.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }

    if (headReadout) {
        headReadout.textContent =
            `Head: ${step.head} | Read: ${step.read} | Write: ${step.write} | Move: ${step.move}`;
    }
}

function updateStateDiagram(step) {
    const allNodes = document.querySelectorAll(".state-node");
    const allEdges = document.querySelectorAll(".transition-edge");

    allNodes.forEach((node) => {
        node.classList.remove("active-state", "from-state", "accept-active");
    });

    allEdges.forEach((edge) => {
        edge.classList.remove("active-edge", "accept-active");
        const path = edge.querySelector(".edge-path");
        if (path) {
            path.setAttribute("marker-end", "url(#arrow-default)");
        }
    });

    if (!step) {
        const q0Node = document.getElementById("node-q0");
        if (q0Node) q0Node.classList.add("active-state");
        liveStateBadge.textContent = "STATE: q0";
        liveStateBadge.classList.remove("is-accepted", "is-rejected");
        activeRuleBadge.textContent = "Start state: q0 · Final state: *q6";
        operationText.textContent =
            "Enter a string over {a, b} to begin Turing Machine simulation.";
        return;
    }

    const fromNode = document.getElementById(`node-${step.from_state}`);
    const toNode = document.getElementById(`node-${step.state}`);
    const activeEdge = step.edge_id ? document.getElementById(step.edge_id) : null;
    const isAccepted = step.state === "q6";

    if (fromNode && step.from_state !== step.state) {
        fromNode.classList.add("from-state");
    }

    if (toNode) {
        toNode.classList.add("active-state");
        if (isAccepted) {
            toNode.classList.add("accept-active");
        }
    }

    if (activeEdge) {
        activeEdge.classList.add("active-edge");
        const path = activeEdge.querySelector(".edge-path");
        if (isAccepted) {
            activeEdge.classList.add("accept-active");
            if (path) path.setAttribute("marker-end", "url(#arrow-accept)");
        } else if (path) {
            path.setAttribute("marker-end", "url(#arrow-active)");
        }
    }

    liveStateBadge.textContent = `STATE: ${isAccepted ? "*q6" : step.state}`;
    liveStateBadge.classList.toggle("is-accepted", isAccepted);
    liveStateBadge.classList.remove("is-rejected");

    activeRuleBadge.textContent = step.rule;
    operationText.textContent = step.step === 0
        ? step.operation
        : `${step.from_state} → ${step.state} (${step.operation})`;
}

function showStep(index) {
    if (index < 0 || index >= traceData.length) {
        return;
    }

    currentStep = index;
    const step = traceData[currentStep];

    renderTape(step);
    updateStateDiagram(step);

    stepCounter.textContent = `Step ${currentStep} / ${traceData.length - 1}`;

    const progress = traceData.length > 1
        ? (currentStep / (traceData.length - 1)) * 100
        : 100;

    progressBar.style.width = `${progress}%`;

    prevBtn.disabled = currentStep === 0;
    nextBtn.disabled = currentStep === traceData.length - 1;
    endBtn.disabled = currentStep === traceData.length - 1;

    playBtn.textContent =
        animationTimer !== null
            ? "Pause"
            : (currentStep === traceData.length - 1 ? "Replay" : "Play");
}

function displayResult(data) {
    resultCard.classList.remove("hidden", "accepted", "rejected");

    if (data.accepted) {
        resultCard.classList.add("accepted");
        resultIcon.textContent = "✓";
        resultTitle.textContent = "String Reversed";
        resultMessage.textContent = `Halted in final state *q6 after ${data.trace.length - 1} transitions.`;
        inputValueLabel.textContent = data.input === "" ? "ε (empty)" : data.input;
        outputValueLabel.textContent = data.output === "" ? "ε (empty)" : data.output;
        ioSummary.classList.remove("hidden");
    } else {
        resultCard.classList.add("rejected");
        resultIcon.textContent = "✕";
        resultTitle.textContent = "Invalid Input";
        resultMessage.textContent = data.message;
        ioSummary.classList.add("hidden");
    }
}

function runTuringMachine() {
    stopAnimation();

    const text = expressionInput.value.trim();
    expressionInput.value = text;

    const data = tmEngine.reverse(text);
    displayResult(data);

    traceData = data.trace;
    currentStep = 0;

    if (traceData.length === 0) {
        renderTape(null);
        updateStateDiagram(null);
        stepCounter.textContent = "Step 0";
        progressBar.style.width = "0%";
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        playBtn.disabled = true;
        endBtn.disabled = true;
        liveStateBadge.textContent = "INVALID";
        liveStateBadge.classList.add("is-rejected");
        return;
    }

    showStep(0);
    playBtn.disabled = traceData.length <= 1;
}

function nextStep() {
    if (currentStep < traceData.length - 1) {
        showStep(currentStep + 1);
    }
}

function previousStep() {
    stopAnimation();
    if (currentStep > 0) {
        showStep(currentStep - 1);
    }
}

function jumpToEnd() {
    stopAnimation();
    if (traceData.length > 0) {
        showStep(traceData.length - 1);
    }
}

function playAnimation() {
    if (traceData.length === 0) {
        return;
    }

    if (animationTimer !== null) {
        stopAnimation();
        return;
    }

    if (currentStep === traceData.length - 1) {
        showStep(0);
    }

    playBtn.textContent = "Pause";

    animationTimer = setInterval(() => {
        if (currentStep < traceData.length - 1) {
            showStep(currentStep + 1);
        } else {
            stopAnimation();
        }
    }, 360);
}

function clearApplication() {
    stopAnimation();

    expressionInput.value = "";
    traceData = [];
    currentStep = 0;

    resultCard.classList.add("hidden");
    ioSummary.classList.add("hidden");

    renderTape(null);
    updateStateDiagram(null);

    stepCounter.textContent = "Step 0";
    progressBar.style.width = "0%";

    prevBtn.disabled = true;
    nextBtn.disabled = true;
    playBtn.disabled = true;
    endBtn.disabled = true;
    playBtn.textContent = "Play";
}

validateBtn.addEventListener("click", runTuringMachine);
clearBtn.addEventListener("click", clearApplication);
nextBtn.addEventListener("click", nextStep);
prevBtn.addEventListener("click", previousStep);
playBtn.addEventListener("click", playAnimation);
endBtn.addEventListener("click", jumpToEnd);

document.querySelectorAll(".example-btn").forEach((button) => {
    button.addEventListener("click", () => {
        expressionInput.value = button.dataset.value;
        runTuringMachine();
    });
});

expressionInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        event.preventDefault();
        runTuringMachine();
    }
});

document.addEventListener("keydown", (event) => {
    if (document.activeElement === expressionInput || traceData.length === 0) {
        return;
    }

    if (event.key === "ArrowRight") {
        event.preventDefault();
        stopAnimation();
        nextStep();
    } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        previousStep();
    } else if (event.key === " ") {
        event.preventDefault();
        playAnimation();
    }
});

clearApplication();
