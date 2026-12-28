from flask import Flask, render_template, request, jsonify
from tm import StringReversalTM

app = Flask(__name__, template_folder=".")

tm = StringReversalTM()


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/reverse", methods=["POST"])
def reverse_string():
    try:
        data = request.get_json(silent=True) or {}
        text = data.get("expression")

        if not isinstance(text, str):
            return jsonify({
                "success": False,
                "message": "Please provide a valid string."
            }), 400

        result = tm.reverse(text)

        return jsonify({
            "success": True,
            "accepted": result["accepted"],
            "input": result["input"],
            "output": result["output"],
            "message": result["message"],
            "trace": result["trace"]
        })

    except Exception:
        app.logger.exception("Turing Machine execution failed")

        return jsonify({
            "success": False,
            "message": "An internal error occurred."
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
