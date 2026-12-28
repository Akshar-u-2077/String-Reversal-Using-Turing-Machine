const expressionInput = document.getElementById("expression");

const validateBtn = document.getElementById("validateBtn");
const clearBtn = document.getElementById("clearBtn");

const resultCard = document.getElementById("resultCard");
const resultIcon = document.getElementById("resultIcon");
const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");

const stackDisplay = document.getElementById("stackDisplay");
const stackTopBadge = document.getElementById("stackTopBadge");
const operationText = document.getElementById("operationText");
const stepCounter = document.getElementById("stepCounter");
const liveStateBadge = document.getElementById("liveStateBadge");
const activeRuleBadge = document.getElementById("activeRuleBadge");
const diagramStatusLine = document.getElementById("diagramStatusLine");

const inputTape = document.getElementById("inputTape");
const transitionChain = document.getElementById("transitionChain");
const transitionRulesBody = document.getElementById("transitionRulesBody");
const traceBody = document.getElementById("traceBody");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const playBtn = document.getElementById("playBtn");

const progressBar = document.getElementById("progressBar");

/**
 * Client-side Pushdown Automaton matching BalancedParenthesesPDA in pda.py.
 * Runs directly in the browser so GitHub Pages and static hosting work without a backend.
 */
class BalancedParenthesesPDA {
    constructor() {
        this.OPENING = {
            "(": ")",
            "{": "}",
            "[": "]"
        };

        this.CLOSING = {
            ")": "(",
            "}": "{",
            "]": "["
        };

        this.ALLOWED_CHARACTERS = new Set(
            "abcdefghijklmnopqrstuvwxyz" +
            "ABCDEFGHIJKLMNOPQRSTUVWXYZ" +
            "0123456789" +
            "+-*/%=<>!&|^~?:.,;_ " +
            "\t\n\r"
        );
    }

    validate(expression) {
        const stack = ["Z0"];
        const trace = [{
            step: 0,
            symbol: "START",
            operation: "Initialize stack",
            stack: [...stack],
            status: "Running",
            from_state: "q0",
            state: "q1",
            transition_id: "t_init",
            stack_top: "ε",
            rule: "δ(q0, ε, ε) → (q1, Z0)"
        }];

        for (let i = 0; i < expression.length; i++) {
            const position = i + 1;
            const symbol = expression[i];
            const stackTop = stack[stack.length - 1];

            let operation;
            let status;
            let nextState;
            let transitionId;
            let rule;

            if (Object.prototype.hasOwnProperty.call(this.OPENING, symbol)) {
                stack.push(symbol);
                operation = `Push ${symbol}`;
                status = "Running";
                nextState = "q1";
                transitionId = "t_push";
                rule = `δ(q1, ${symbol}, ${stackTop}) → (q1, ${symbol}${stackTop})`;
            } else if (Object.prototype.hasOwnProperty.call(this.CLOSING, symbol)) {
                if (stackTop === this.CLOSING[symbol]) {
                    stack.pop();
                    operation = `Pop matching ${this.CLOSING[symbol]}`;
                    status = "Running";
                    nextState = "q1";
                    transitionId = "t_pop";
                    rule = `δ(q1, ${symbol}, ${stackTop}) → (q1, ε)`;
                } else {
                    operation = `Mismatch: ${symbol} does not match stack top`;
                    trace.push({
                        step: position,
                        symbol,
                        operation,
                        stack: [...stack],
                        status: "Rejected",
                        from_state: "q1",
                        state: "q_reject",
                        transition_id: "t_mismatch",
                        stack_top: stackTop,
                        rule: `δ(q1, ${symbol}, ${stackTop}) → (q_reject, ${stackTop})`
                    });

                    return {
                        accepted: false,
                        message: `Mismatched closing bracket '${symbol}' at position ${position}.`,
                        trace
                    };
                }
            } else if (!this.ALLOWED_CHARACTERS.has(symbol)) {
                operation = `Invalid character: ${symbol}`;
                trace.push({
                    step: position,
                    symbol,
                    operation,
                    stack: [...stack],
                    status: "Rejected",
                    from_state: "q1",
                    state: "q_reject",
                    transition_id: "t_invalid",
                    stack_top: stackTop,
                    rule: `δ(q1, ${symbol}, ${stackTop}) → (q_reject, ${stackTop})`
                });

                return {
                    accepted: false,
                    message: `Unsupported character '${symbol}' at position ${position}.`,
                    trace
                };
            } else {
                operation = "Ignore non-bracket symbol";
                status = "Running";
                nextState = "q1";
                transitionId = "t_ignore";
                rule = `δ(q1, ${symbol}, ${stackTop}) → (q1, ${stackTop})`;
            }

            trace.push({
                step: position,
                symbol,
                operation,
                stack: [...stack],
                status,
                from_state: "q1",
                state: nextState,
                transition_id: transitionId,
                stack_top: stackTop,
                rule
            });
        }

        const finalTop = stack[stack.length - 1];
        const accepted = stack.length === 1 && stack[0] === "Z0";
        const message = accepted
            ? "All brackets are balanced!"
            : "Unmatched opening brackets remain.";
        const finalStatus = accepted ? "Accepted" : "Rejected";
        const finalState = accepted ? "q_accept" : "q_reject";
        const finalTransition = accepted ? "t_accept" : "t_unmatched";
        const finalRule = accepted
            ? "δ(q1, ε, Z0) → (q_accept, Z0)"
            : `δ(q1, ε, ${finalTop}) → (q_reject, ${finalTop})`;

        trace.push({
            step: expression.length + 1,
            symbol: "END",
            operation: "Check final stack",
            stack: [...stack],
            status: finalStatus,
            from_state: "q1",
            state: finalState,
            transition_id: finalTransition,
            stack_top: finalTop,
            rule: finalRule
        });

        return {
            accepted,
            message,
            trace
        };
    }
}

const pdaEngine = new BalancedParenthesesPDA();

let currentExpression = "";
let traceData = [];
let currentStep = 0;
let animationTimer = null;

function formatSymbolLabel(symbol) {
    if (symbol === " ") return "␣";
    if (symbol === "\t") return "⇥";
    if (symbol === "\n") return "↵";
    if (symbol === "\r") return "⏎";
    return symbol;
}

function formatStateLabel(state) {
    if (state === "q_accept") return "q_acc";
    if (state === "q_reject") return "q_rej";
    return state;
}

// Stop automatic animation
function stopAnimation() {
    if (animationTimer !== null) {
        clearInterval(animationTimer);
        animationTimer = null;
    }

    playBtn.textContent =
        traceData.length > 0 && currentStep === traceData.length - 1
            ? "Replay"
            : "Play";
}

// Display stack contents
function displayStack(stack) {
    stackDisplay.replaceChildren();

    stack.forEach((symbol, index) => {
        const item = document.createElement("div");
        item.className = "stack-item";

        if (index === stack.length - 1) {
            item.classList.add("top");
        }

        item.textContent = symbol;
        stackDisplay.appendChild(item);
    });

    stackTopBadge.textContent = stack.length > 0
        ? `Top: ${stack[stack.length - 1]}`
        : "Top: —";
}

// Render the input tape with current read head highlighted
function renderInputTape(stepIndex) {
    inputTape.replaceChildren();

    if (traceData.length === 0) {
        const empty = document.createElement("span");
        empty.className = "tape-empty";
        empty.textContent = "Enter an expression to inspect the input tape.";
        inputTape.appendChild(empty);
        return;
    }

    const activeStep = traceData[stepIndex];
    const isRejected = activeStep.status === "Rejected";
    const isAccepted = activeStep.status === "Accepted";

    const cells = [{ label: "START", stepPos: 0, isMarker: true }];
    for (let i = 0; i < currentExpression.length; i++) {
        cells.push({
            label: formatSymbolLabel(currentExpression[i]),
            stepPos: i + 1,
            isMarker: false
        });
    }
    cells.push({
        label: "END",
        stepPos: currentExpression.length + 1,
        isMarker: true
    });

    cells.forEach((cellInfo) => {
        const cell = document.createElement("div");
        cell.className = "tape-cell";
        if (cellInfo.isMarker) {
            cell.classList.add("is-marker");
        }

        if (cellInfo.stepPos < activeStep.step) {
            cell.classList.add("is-read");
        } else if (cellInfo.stepPos === activeStep.step) {
            cell.classList.add("is-current");
            if (isRejected) cell.classList.add("is-rejected");
            if (isAccepted) cell.classList.add("is-accepted");
        }

        cell.textContent = cellInfo.label;
        inputTape.appendChild(cell);
    });

    const currentCell = inputTape.querySelector(".tape-cell.is-current");
    if (currentCell) {
        currentCell.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
}

// Update SVG State Transition Diagram for the active step
function updateStateDiagram(step) {
    const allNodes = document.querySelectorAll(".state-node");
    const allEdges = document.querySelectorAll(".transition-edge");

    allNodes.forEach((node) => {
        node.classList.remove("active-state", "from-state", "accept-active", "reject-active");
    });

    allEdges.forEach((edge) => {
        edge.classList.remove("active-edge", "accept-active", "reject-active");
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
        activeRuleBadge.textContent = "δ(q0, ε, ε) → (q1, Z0)";
        diagramStatusLine.textContent =
            "Ready in initial state q0. Enter an expression to trace state transitions.";
        return;
    }

    const fromNode = document.getElementById(`node-${step.from_state}`);
    const toNode = document.getElementById(`node-${step.state}`);

    const svgEdgeId = (
        step.transition_id === "t_mismatch" ||
        step.transition_id === "t_invalid" ||
        step.transition_id === "t_unmatched"
    )
        ? "edge-t_reject"
        : `edge-${step.transition_id}`;

    const activeEdge = document.getElementById(svgEdgeId);
    const isAccepted = step.state === "q_accept";
    const isRejected = step.state === "q_reject";

    if (fromNode && step.from_state !== step.state) {
        fromNode.classList.add("from-state");
    }

    if (toNode) {
        toNode.classList.add("active-state");
        if (isAccepted) toNode.classList.add("accept-active");
        if (isRejected) toNode.classList.add("reject-active");
    }

    if (activeEdge) {
        activeEdge.classList.add("active-edge");
        const path = activeEdge.querySelector(".edge-path");
        if (isAccepted) {
            activeEdge.classList.add("accept-active");
            if (path) path.setAttribute("marker-end", "url(#arrow-accept)");
        } else if (isRejected) {
            activeEdge.classList.add("reject-active");
            if (path) path.setAttribute("marker-end", "url(#arrow-reject)");
        } else {
            if (path) path.setAttribute("marker-end", "url(#arrow-active)");
        }
    }

    const stateLabel = formatStateLabel(step.state);
    liveStateBadge.textContent = `STATE: ${stateLabel}`;
    liveStateBadge.classList.toggle("is-accepted", isAccepted);
    liveStateBadge.classList.toggle("is-rejected", isRejected);

    activeRuleBadge.textContent = step.rule;
    diagramStatusLine.textContent =
        `Transition: ${formatStateLabel(step.from_state)} → ${stateLabel} on '${formatSymbolLabel(step.symbol)}' (${step.operation})`;
}

// Highlight the active row in the formal delta transition table
function updateTransitionRulesTable(step) {
    const rows = transitionRulesBody.querySelectorAll("tr");
    rows.forEach((row) => {
        row.classList.remove("active-rule", "is-accepted", "is-rejected");
        if (step && row.dataset.transition === step.transition_id) {
            row.classList.add("active-rule");
            if (step.state === "q_accept") row.classList.add("is-accepted");
            if (step.state === "q_reject") row.classList.add("is-rejected");
        }
    });
}

// Render step-by-step state transition progression diagram
function renderTransitionChain() {
    transitionChain.replaceChildren();

    if (traceData.length === 0) {
        const empty = document.createElement("div");
        empty.className = "chain-empty";
        empty.textContent = "Validate an expression to view the step-by-step transition flow.";
        transitionChain.appendChild(empty);
        return;
    }

    // Initial q0 node before step 0
    const startNode = document.createElement("div");
    startNode.className = "chain-node is-visited";
    startNode.title = "Initial state q0";
    const startState = document.createElement("span");
    startState.className = "chain-state";
    startState.textContent = "q0";
    const startMeta = document.createElement("span");
    startMeta.className = "chain-step-meta";
    startMeta.textContent = "Init";
    startNode.append(startState, startMeta);
    startNode.addEventListener("click", () => {
        stopAnimation();
        showStep(0);
    });
    transitionChain.appendChild(startNode);

    traceData.forEach((step, index) => {
        const arrow = document.createElement("div");
        arrow.className = "chain-arrow";
        if (index === currentStep) {
            arrow.classList.add("is-active");
            if (step.state === "q_accept") arrow.classList.add("is-accepted");
            if (step.state === "q_reject") arrow.classList.add("is-rejected");
        }

        const symSpan = document.createElement("span");
        symSpan.className = "chain-arrow-symbol";
        symSpan.textContent = formatSymbolLabel(step.symbol);

        const glyphSpan = document.createElement("span");
        glyphSpan.className = "chain-arrow-glyph";
        glyphSpan.textContent = "→";

        arrow.append(symSpan, glyphSpan);
        transitionChain.appendChild(arrow);

        const node = document.createElement("button");
        node.type = "button";
        node.className = "chain-node";
        if (index <= currentStep) {
            node.classList.add("is-visited");
        }
        if (index === currentStep) {
            node.classList.add("is-active");
            if (step.state === "q_accept") node.classList.add("is-accepted");
            if (step.state === "q_reject") node.classList.add("is-rejected");
        }

        const stateEl = document.createElement("span");
        stateEl.className = "chain-state";
        stateEl.textContent = formatStateLabel(step.state);

        const metaEl = document.createElement("span");
        metaEl.className = "chain-step-meta";
        metaEl.textContent = `Step ${step.step}`;

        node.append(stateEl, metaEl);
        node.addEventListener("click", () => {
            stopAnimation();
            showStep(index);
        });

        transitionChain.appendChild(node);
    });

    const activeNode = transitionChain.querySelector(".chain-node.is-active");
    if (activeNode) {
        activeNode.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
}

// Display processing trace table
function displayTrace() {
    traceBody.replaceChildren();

    if (traceData.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 6;
        cell.className = "empty-row";
        cell.textContent = "No simulation data available.";
        row.appendChild(cell);
        traceBody.appendChild(row);
        return;
    }

    traceData.forEach((step, index) => {
        const row = document.createElement("tr");
        row.className = "clickable-row";
        if (index === currentStep) {
            row.classList.add("active-row");
        }

        const values = [
            step.step,
            `${formatStateLabel(step.from_state)} → ${formatStateLabel(step.state)}`,
            formatSymbolLabel(step.symbol),
            step.operation,
            step.stack.join(" "),
            step.status
        ];

        values.forEach((value, columnIndex) => {
            const cell = document.createElement("td");
            cell.textContent = value;

            if (columnIndex === 5) {
                if (step.status === "Accepted") {
                    cell.classList.add("status-accepted");
                }
                if (step.status === "Rejected") {
                    cell.classList.add("status-rejected");
                }
            }

            row.appendChild(cell);
        });

        row.addEventListener("click", () => {
            stopAnimation();
            showStep(index);
        });

        traceBody.appendChild(row);
    });
}

// Show selected simulation step across all synchronized views
function showStep(index) {
    if (index < 0 || index >= traceData.length) {
        return;
    }

    currentStep = index;
    const step = traceData[currentStep];

    displayStack(step.stack);
    renderInputTape(currentStep);
    updateStateDiagram(step);
    updateTransitionRulesTable(step);
    renderTransitionChain();
    displayTrace();

    operationText.textContent =
        `${formatSymbolLabel(step.symbol)} → ${step.operation}`;

    stepCounter.textContent =
        `Step ${currentStep} / ${traceData.length - 1}`;

    const progress = traceData.length > 1
        ? (currentStep / (traceData.length - 1)) * 100
        : 100;

    progressBar.style.width = `${progress}%`;

    prevBtn.disabled = currentStep === 0;
    nextBtn.disabled = currentStep === traceData.length - 1;

    playBtn.textContent =
        animationTimer !== null
            ? "Pause"
            : (currentStep === traceData.length - 1 ? "Replay" : "Play");
}

// Display validation result banner
function displayResult(data) {
    resultCard.classList.remove("hidden", "accepted", "rejected");

    if (data.accepted) {
        resultCard.classList.add("accepted");
        resultIcon.textContent = "✓";
        resultTitle.textContent = "String Accepted";
    } else {
        resultCard.classList.add("rejected");
        resultIcon.textContent = "✕";
        resultTitle.textContent = "String Rejected";
    }

    resultMessage.textContent = data.message;
}

// Validate expression client-side (static-host compatible)
function validateExpression() {
    stopAnimation();

    const expression = expressionInput.value;
    currentExpression = expression;

    const data = pdaEngine.validate(expression);

    displayResult(data);

    traceData = data.trace;
    currentStep = 0;

    showStep(0);

    playBtn.disabled = traceData.length <= 1;
    nextBtn.disabled = traceData.length <= 1;
}

// Move to next step
function nextStep() {
    if (currentStep < traceData.length - 1) {
        showStep(currentStep + 1);
    }
}

// Move to previous step
function previousStep() {
    stopAnimation();
    if (currentStep > 0) {
        showStep(currentStep - 1);
    }
}

// Automatic animation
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
    }, 850);
}

// Clear application
function clearApplication() {
    stopAnimation();

    expressionInput.value = "";
    currentExpression = "";
    traceData = [];
    currentStep = 0;

    resultCard.classList.add("hidden");

    displayStack([]);
    renderInputTape(0);
    updateStateDiagram(null);
    updateTransitionRulesTable(null);
    renderTransitionChain();
    displayTrace();

    operationText.textContent = "Enter an expression to begin simulation.";
    stepCounter.textContent = "Step 0";
    progressBar.style.width = "0%";

    prevBtn.disabled = true;
    nextBtn.disabled = true;
    playBtn.disabled = true;
    playBtn.textContent = "Play";
}

// Event listeners
validateBtn.addEventListener("click", validateExpression);
clearBtn.addEventListener("click", clearApplication);
nextBtn.addEventListener("click", nextStep);
prevBtn.addEventListener("click", previousStep);
playBtn.addEventListener("click", playAnimation);

// Example buttons
document.querySelectorAll(".example-btn").forEach((button) => {
    button.addEventListener("click", () => {
        expressionInput.value = button.dataset.value;
        validateExpression();
    });
});

// Keyboard shortcuts when not focused inside textarea
document.addEventListener("keydown", (event) => {
    if (document.activeElement === expressionInput) {
        if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
            event.preventDefault();
            validateExpression();
        }
        return;
    }

    if (traceData.length === 0) return;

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

// Initial display
clearApplication();
