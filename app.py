from flask import Flask, render_template, request, jsonify
from pda import BalancedParenthesesPDA

app = Flask(__name__, template_folder=".")

# Create PDA instance
pda = BalancedParenthesesPDA()


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/validate", methods=["POST"])
def validate_expression():
    try:
        data = request.get_json(silent=True) or {}

        expression = data.get("expression")

        if not isinstance(expression, str):
            return jsonify({
                "success": False,
                "message": "Please provide a valid expression."
            }), 400

        result = pda.validate(expression)

        return jsonify({
            "success": True,
            "accepted": result["accepted"],
            "message": result["message"],
            "trace": result["trace"]
        })

    except Exception:
        app.logger.exception("PDA validation failed")

        return jsonify({
            "success": False,
            "message": "An internal error occurred."
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
