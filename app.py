
from flask import Flask, render_template, request, jsonify
import joblib
import os

app = Flask(__name__)

# Load trained machine learning model
MODEL_PATH = "password_strength_model.pkl"

if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(
        "Model file not found. Put password_strength_model.pkl "
        "in the main project folder."
    )

model = joblib.load(MODEL_PATH)


# Home page
@app.route("/")
def home():
    return render_template("index.html")


# Password prediction API
@app.route("/predict", methods=["POST"])
def predict():

    try:
        data = request.get_json(silent=True) or {}

        password = data.get("password", "")

        if not isinstance(password, str) or not password:
            return jsonify({
                "error": "Please enter a password."
            }), 400

        if len(password) > 256:
            return jsonify({
                "error": "Password is too long."
            }), 400

        # Extract the same five features used during training
        features = [[
            len(password),
            sum(c.isupper() for c in password),
            sum(c.islower() for c in password),
            sum(c.isdigit() for c in password),
            sum(not c.isalnum() for c in password)
        ]]

        # Predict using Random Forest
        prediction = model.predict(features)[0]

        # Convert prediction into readable result
        strength_labels = {
            0: "Weak",
            1: "Medium",
            2: "Strong"
        }

        result = strength_labels.get(
            int(prediction), "Unknown"
        )

        return jsonify({
            "strength": result
        })

    except Exception:
        return jsonify({
            "error": "Prediction failed. Please check the model."
        }), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
