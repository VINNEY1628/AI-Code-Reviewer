async function reviewCode() {

    const code = document.getElementById("codeInput").value;
    const resultDiv = document.getElementById("result");

    if (code.trim() === "") {
        alert("Please enter some code first!");
        return;
    }

    resultDiv.innerHTML = `
        <div style="text-align:center;padding:30px;">
            🔍 Scanning code...<br><br>
            ⚡ Finding bugs...<br><br>
            🛠 Generating improvements...<br><br>
            🤖 Generating review...
        </div>
    `;

    try {

        const response = await fetch("/review", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                code: code
            })
        });

        const data = await response.json();

        const formattedReview = data.review
            .replace(/\n/g, "<br>")
            .replace(
                /⭐ Code Quality Score:\s*(.*)/,
                `
                <div class="score-title">
                    ⭐ Code Quality Score: $1
                </div>
                `
            );

        resultDiv.innerHTML = formattedReview;

        const scoreMatch =
            data.review.match(/Code Quality Score:\s*(\d+)\/10/i);

        const languageMatch =
            data.review.match(/Language:\s*(.*)/i);

        const issuesCount =
            (data.review.match(/\d+\./g) || []).length;

        const complexityMatch =
            data.review.match(/O\([^)]+\)/i);

        const scoreCard =
            document.getElementById("scoreCard");

        const issuesCard =
            document.getElementById("issuesCard");

        const complexityCard =
            document.getElementById("complexityCard");

        const languageCard =
            document.getElementById("languageCard");

        if (scoreCard) {
            scoreCard.innerText =
                scoreMatch ? scoreMatch[1] + "/10" : "--";
        }

        if (issuesCard) {
            issuesCard.innerText = issuesCount;
        }

        if (complexityCard) {
            complexityCard.innerText =
                complexityMatch ? complexityMatch[0] : "--";
        }

        if (languageCard) {
            languageCard.innerText =
                languageMatch ? languageMatch[1] : "--";
        }

    } catch (error) {

        resultDiv.innerHTML = `
            <div style="color:red;font-size:18px;">
                Error: ${error}
            </div>
        `;
    }
}

function copyReview() {

    const review =
        document.getElementById("result").innerText;

    navigator.clipboard.writeText(review);

    alert("Review copied successfully!");
}

function clearAll() {

    document.getElementById("codeInput").value = "";

    document.getElementById("result").innerHTML =
        "AI Review Results will appear here...";

    document.getElementById("fixedResult").innerHTML = "";

    document.getElementById("scoreCard").innerText = "--";
    document.getElementById("issuesCard").innerText = "--";
    document.getElementById("complexityCard").innerText = "--";
    document.getElementById("languageCard").innerText = "--";

    const fileInput =
        document.getElementById("fileInput");

    if (fileInput) {
        fileInput.value = "";
    }
}

document
    .getElementById("fileInput")
    .addEventListener("change", function (event) {

        const file = event.target.files[0];

        if (!file) return;

        const reader = new FileReader();

        reader.onload = function (e) {

            document.getElementById("codeInput").value =
                e.target.result;
        };

        reader.readAsText(file);
    });

async function downloadPDF() {

    const review =
        document.getElementById("result").innerText;

    if (
        review.trim() === "" ||
        review.includes("AI Review Results will appear here")
    ) {
        alert("Generate a review first!");
        return;
    }

    const response = await fetch("/download-pdf", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            review: review
        })
    });

    const blob = await response.blob();

    const url =
        window.URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;
    a.download =
        "AI_Code_Review_Report.pdf";

    document.body.appendChild(a);

    a.click();

    a.remove();

    window.URL.revokeObjectURL(url);
}

async function downloadDOCX() {

    const review =
        document.getElementById("result").innerText;

    const response =
        await fetch("/download-docx", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                review: review
            })
        });

    const blob =
        await response.blob();

    const url =
        window.URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;
    a.download =
        "AI_Code_Review.docx";

    a.click();
}

async function fixCode() {

    const code =
        document.getElementById("codeInput").value;

    if (!code.trim()) {
        alert("Please enter code first!");
        return;
    }

    const fixedResult =
        document.getElementById("fixedResult");

    fixedResult.innerHTML = `
        <div style="
            text-align:center;
            padding:20px;
            color:#22c55e;
            font-size:18px;
        ">
            🔧 Fixing your code...
        </div>
    `;

    try {

        const response =
            await fetch("/fix-code", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    code: code
                })
            });

        const data =
            await response.json();

        const cleanedCode =
            data.fixed_code
                .replace(/```[a-zA-Z]*/g, "")
                .replace(/```/g, "")
                .trim();

        fixedResult.innerHTML = `
            <pre class="code-block">
<code>${cleanedCode}</code>
            </pre>
        `;

    } catch (error) {

        fixedResult.innerHTML = `
            <div style="color:red;">
                Error: ${error}
            </div>
        `;
    }
}

function toggleTheme() {

    document.body.classList.toggle("light-mode");

    const btn =
        document.getElementById("themeToggle");

    if (!btn) return;

    if (
        document.body.classList.contains("light-mode")
    ) {
        btn.innerHTML = "☀ Light Mode";
    } else {
        btn.innerHTML = "🌙 Dark Mode";
    }
}

async function askAI() {

    const code =
        document.getElementById("codeInput").value;

    const question =
        document.getElementById("questionInput").value;

    if (question.trim() === "") {
        alert("Please enter a question.");
        return;
    }

    document.getElementById("chatResult").innerHTML =
        "🤖 Thinking...";

    const response =
        await fetch("/ask-ai", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                code: code,
                question: question
            })
        });

    const data =
        await response.json();

    document.getElementById("chatResult").innerHTML =
        data.answer.replace(/\n/g, "<br>");
}

function clearChat() {

    document.getElementById("questionInput").value = "";

    document.getElementById("chatResult").innerHTML =
        "AI answer will appear here...";
}
function clearReview() {

    document.getElementById("result").innerHTML =
        "AI Review Results will appear here...";

    document.getElementById("scoreCard").innerText = "--";
    document.getElementById("issuesCard").innerText = "--";
    document.getElementById("complexityCard").innerText = "--";
    document.getElementById("languageCard").innerText = "--";
}

function clearFixedCode() {

    document.getElementById("fixedResult").innerHTML =
        "Fixed code will appear here...";
}
function clearCodeInput(){

    document.getElementById("codeInput").value = "";

    document.getElementById("codeInput").focus();

}