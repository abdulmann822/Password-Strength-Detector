
const passwordInput = document.getElementById("password");

const checkButton = document.getElementById("checkButton");

const toggleButton = document.getElementById("togglePassword");

const result = document.getElementById("result");

const strengthText = document.getElementById("strengthText");

const progressBar = document.getElementById("progressBar");

const resultMessage = document.getElementById("resultMessage");

const errorMessage = document.getElementById("errorMessage");


// Show or hide password
toggleButton.addEventListener("click", function () {

    if (passwordInput.type === "password") {

        passwordInput.type = "text";
        toggleButton.textContent = "Hide";

    } else {

        passwordInput.type = "password";
        toggleButton.textContent = "Show";

    }

});


// Check password strength
checkButton.addEventListener("click", async function () {

    const password = passwordInput.value;

    result.classList.add("hidden");
    errorMessage.textContent = "";

    if (!password) {
        errorMessage.textContent = "Please enter a password.";
        return;
    }

    checkButton.disabled = true;
    checkButton.textContent = "Checking...";

    try {

        const response = await fetch("/predict", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                password: password
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Prediction failed.");
        }

        const strength = data.strength.toLowerCase();

        strengthText.textContent =
            "Password Strength: " + data.strength;

        strengthText.className = strength;

        progressBar.className = strength;

        if (strength === "weak") {

            progressBar.style.width = "33%";

            resultMessage.textContent =
                "Your password was classified as Weak.";

        } else if (strength === "medium") {

            progressBar.style.width = "66%";

            resultMessage.textContent =
                "Your password was classified as Medium.";

        } else if (strength === "strong") {

            progressBar.style.width = "100%";

            resultMessage.textContent =
                "Your password was classified as Strong.";

        } else {

            throw new Error("Unknown prediction returned by model.");

        }

        result.classList.remove("hidden");

    } catch (error) {

        errorMessage.textContent = error.message;

    } finally {

        checkButton.disabled = false;
        checkButton.textContent = "Check Password Strength";

    }

});
