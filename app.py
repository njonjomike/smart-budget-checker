from flask import Flask, render_template, request, jsonify
from collections import defaultdict
from ai_analysis import analyze_budget

app = Flask(__name__)

transactions = []

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/add_transaction', methods=['POST'])
def add_transaction():
    data = request.get_json()
    if not data:
        return jsonify({"error": "No data received"}), 400

    transaction = {
        "type": data.get("type"),
        "category": data.get("category"),
        "amount": float(data.get("amount")),
        "description": data.get("description")
    }
    transactions.append(transaction)
    return jsonify({
        "message": "Transaction added successfully!",
        "transactions": transactions,
        "summary": calculate_summary()
    })

@app.route('/get_transactions', methods=['GET'])
def get_transactions():
    return jsonify({
        "transactions": transactions,
        "summary": calculate_summary()
    })

def calculate_summary():
    total_income = sum(t["amount"] for t in transactions if t["type"] == "income")
    total_expense = sum(t["amount"] for t in transactions if t["type"] == "expense")
    balance = total_income - total_expense

    category_expenses = defaultdict(float)
    for t in transactions:
        if t["type"] == "expense":
            category_expenses[t["category"]] += t["amount"]

    return {
        "total_income": total_income,
        "total_expense": total_expense,
        "balance": balance,
        "category_expenses": category_expenses
    }

@app.route('/analyze', methods=['POST'])
def analyze_route():
    data = request.get_json()
    expenses = data.get('expenses', [])
    if not expenses:
        return jsonify({'error': 'No expenses provided'}), 400

    try:
        result = analyze_budget(expenses)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True)
