import numpy as np

def analyze_budget(expenses):
    """
    expenses = [
        {"category": "Food", "amount": 5000},
        {"category": "Transport", "amount": 2000},
        ...
    ]
    """

    if not expenses:
        return {"error": "No expenses provided"}

    # Group expenses by category
    category_totals = {}
    for e in expenses:
        category = e.get("category", "Other")
        amount = float(e.get("amount", 0))
        category_totals[category] = category_totals.get(category, 0) + amount

    total_spent = sum(category_totals.values())

    # === Simple Trend Prediction ===
    # Imagine each category has 3 previous months of spending.
    # For now, simulate small variations to mimic a trend.
    next_month_predictions = {}
    for cat, amt in category_totals.items():
        past = np.array([amt * 0.9, amt, amt * 1.1])  # pretend data
        x = np.arange(len(past))
        coeffs = np.polyfit(x, past, 1)  # linear regression
        predicted = coeffs[0] * len(past) + coeffs[1]
        next_month_predictions[cat] = round(predicted, 2)

    predicted_next_month = round(sum(next_month_predictions.values()), 2)

    # === Generate advice ===
    advice = []
    for cat, amt in category_totals.items():
        predicted = next_month_predictions[cat]
        change = predicted - amt
        percent = (change / amt) * 100 if amt else 0

        if percent > 10:
            advice.append(f"⚠️ Spending on {cat} is rising ({percent:.1f}% higher). Consider reducing it.")
        elif percent < -10:
            advice.append(f"✅ You’ve reduced {cat} expenses by {abs(percent):.1f}% — keep it up!")
        else:
            advice.append(f"📊 {cat} spending is stable. Maintain your current habits.")

    # Add overall advice
    if predicted_next_month > total_spent:
        advice.append("💸 Your overall spending is likely to increase next month. Plan savings early.")
    else:
        advice.append("💰 Great job! You’re on track to spend less next month.")

    return {
        "total_spent": total_spent,
        "predicted_next_month": predicted_next_month,
        "category_trends": next_month_predictions,
        "advice": advice
    }
