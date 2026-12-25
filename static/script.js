
const expressionInput = document.getElementById("expression");

const validateBtn = document.getElementById("validateBtn");
const clearBtn = document.getElementById("clearBtn");

const resultCard = document.getElementById("resultCard");
const resultIcon = document.getElementById("resultIcon");
const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");

const stackDisplay = document.getElementById("stackDisplay");
const operationText = document.getElementById("operationText");
const stepCounter = document.getElementById("stepCounter");

const traceBody = document.getElementById("traceBody");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const playBtn = document.getElementById("playBtn");

const progressBar = document.getElementById("progressBar");

let traceData = [];
let currentStep = 0;
let animationTimer = null;


// Stop automatic animation
function stopAnimation() {

    if (animationTimer !== null) {
        clearInterval(animationTimer);
        animationTimer = null;
    }

    playBtn.textContent =
        traceData.length > 0 &&
        currentStep === traceData.length - 1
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
}


// Display processing trace
function displayTrace() {

    traceBody.replaceChildren();

    traceData.forEach((step, index) => {

        const row = document.createElement("tr");

        const values = [
            step.step,
            step.symbol,
            step.operation,
            step.stack.join(" "),
            step.status
        ];

        values.forEach((value, columnIndex) => {

            const cell = document.createElement("td");

            cell.textContent = value;

            if (columnIndex === 4) {

                if (step.status === "Accepted") {
                    cell.classList.add("status-accepted");
                }

                if (step.status === "Rejected") {
                    cell.classList.add("status-rejected");
                }
            }

            row.appendChild(cell);
        });

        if (index === currentStep) {
            row.style.background = "#263950";
        }

        traceBody.appendChild(row);
    });
}


// Show selected simulation step
function showStep(index) {

    if (index < 0 || index >= traceData.length) {
        return;
    }

    currentStep = index;

    const step = traceData[currentStep];

    displayStack(step.stack);

    operationText.textContent =
        `${step.symbol} → ${step.operation}`;

    stepCounter.textContent =
        `Step ${currentStep} / ${traceData.length - 1}`;

    // Update progress bar
    const progress = traceData.length > 1
        ? (currentStep / (traceData.length - 1)) * 100
        : 100;

    progressBar.style.width = `${progress}%`;

    displayTrace();

    prevBtn.disabled = currentStep === 0;

    nextBtn.disabled =
        currentStep === traceData.length - 1;

    playBtn.textContent =
        currentStep === traceData.length - 1
        ? "Replay"
        : "Play";
}


// Display validation result
function displayResult(data) {

    resultCard.classList.remove(
        "hidden",
        "accepted",
        "rejected"
    );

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


// Validate expression through Flask
async function validateExpression() {

    stopAnimation();

    const expression = expressionInput.value;

    validateBtn.disabled = true;
    validateBtn.textContent = "Validating...";

    resultCard.classList.add("hidden");

    traceData = [];
    currentStep = 0;

    displayStack([]);
    traceBody.replaceChildren();

    progressBar.style.width = "0%";

    prevBtn.disabled = true;
    nextBtn.disabled = true;
    playBtn.disabled = true;

    try {

        const response = await fetch("/validate", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                expression: expression
            })

        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "Validation failed."
            );
        }

        displayResult(data);

        traceData = data.trace;

        currentStep = 0;

        displayTrace();

        showStep(0);

        playBtn.disabled = traceData.length <= 1;

        nextBtn.disabled = traceData.length <= 1;

    } catch (error) {

        resultCard.classList.remove(
            "hidden",
            "accepted"
        );

        resultCard.classList.add("rejected");

        resultIcon.textContent = "⚠";

        resultTitle.textContent = "Error";

        resultMessage.textContent = error.message;

        operationText.textContent =
            "Unable to process the expression.";

    } finally {

        validateBtn.disabled = false;

        validateBtn.textContent = "Validate Expression";
    }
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

    }, 900);
}


// Clear application
function clearApplication() {

    stopAnimation();

    expressionInput.value = "";

    traceData = [];

    currentStep = 0;

    resultCard.classList.add("hidden");

    displayStack([]);

    traceBody.replaceChildren();

    const row = document.createElement("tr");

    const cell = document.createElement("td");

    cell.colSpan = 5;

    cell.className = "empty-row";

    cell.textContent =
        "No simulation data available.";

    row.appendChild(cell);

    traceBody.appendChild(row);

    operationText.textContent =
        "Enter an expression to begin simulation.";

    stepCounter.textContent = "Step 0";

    progressBar.style.width = "0%";

    prevBtn.disabled = true;

    nextBtn.disabled = true;

    playBtn.disabled = true;

    playBtn.textContent = "Play";
}


// Event listeners
validateBtn.addEventListener(
    "click",
    validateExpression
);

clearBtn.addEventListener(
    "click",
    clearApplication
);

nextBtn.addEventListener(
    "click",
    nextStep
);

prevBtn.addEventListener(
    "click",
    previousStep
);

playBtn.addEventListener(
    "click",
    playAnimation
);


// Example buttons
document.querySelectorAll(".example-btn").forEach(button => {

    button.addEventListener("click", () => {

        expressionInput.value = button.dataset.value;

        validateExpression();
    });
});


// Initial display
clearApplication();
