document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("transaction-form");
    const list = document.getElementById("transaction-list");
    const totalIncome = document.getElementById("total-income");
    const totalExpense = document.getElementById("total-expense");
    const balance = document.getElementById("balance");
    const ctx = document.getElementById("expenseChart").getContext("2d");
    let chart;
    // THEME TOGGLE: applies 'dark' class to body and saves preference
(function setupThemeToggle(){
  const themeToggle = document.getElementById('theme-toggle');
  if (!themeToggle) return;

  const saved = localStorage.getItem('theme') || 'light';
  if (saved === 'dark') document.body.classList.add('dark');
  themeToggle.checked = saved === 'dark';

  themeToggle.addEventListener('change', () => {
    if (themeToggle.checked) {
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  });
})();


    async function loadData() {
        const res = await fetch("/get_transactions");
        const data = await res.json();
        renderTransactions(data.transactions);
        updateSummary(data.summary);
        renderChart(data.summary.category_expenses);
    }

    form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Force the transaction to always be an expense
    const type = "expense";
    const category = document.getElementById("category").value;
    const amount = document.getElementById("amount").value;
    const description = document.getElementById("description").value;

    if (!category || !amount || !description) {
        alert("Please fill in all fields before adding an expense.");
        return;
    }

    const response = await fetch("/add_transaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, category, amount, description })
    });

    const result = await response.json();
    renderTransactions(result.transactions);
    updateSummary(result.summary);
    renderChart(result.summary.category_expenses);

    form.reset();
});


    function renderTransactions(transactions) {
        list.innerHTML = "";
        transactions.forEach(t => {
            const li = document.createElement("li");
            li.textContent = `${t.type.toUpperCase()} | ${t.category} - Ksh ${t.amount} (${t.description})`;
            li.classList.add(t.type === "income" ? "income" : "expense");
            list.appendChild(li);
        });
    }

    function updateSummary(summary) {
        totalIncome.textContent = `Ksh ${summary.total_income}`;
        totalExpense.textContent = `Ksh ${summary.total_expense}`;
        balance.textContent = `Ksh ${summary.balance}`;
    }

    function renderChart(categoryExpenses) {
        const labels = Object.keys(categoryExpenses);
        const values = Object.values(categoryExpenses);

        if (chart) chart.destroy();
        chart = new Chart(ctx, {
            type: "pie",
            data: {
                labels,
                datasets: [{
                    data: values,
                    backgroundColor: [
                        "#f44336", "#ff9800", "#ffeb3b",
                        "#4caf50", "#2196f3", "#9c27b0"
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { position: "bottom" } }
            }
        });
    }

    loadData();
});
// === AI Budget Analysis ===
document.getElementById("analyze-btn").addEventListener("click", async () => {
  try {
    // 1️⃣ Fetch current transactions directly from the backend
    const res = await fetch("/get_transactions");
    const dataFromServer = await res.json();
    const transactions = dataFromServer.transactions;

    if (!transactions || transactions.length === 0) {
      alert("No expenses found! Add some first.");
      return;
    }

    // 2️⃣ Filter only expenses (ignore income)
    const expenses = transactions
      .filter(t => t.type === "expense")
      .map(t => ({
        category: t.category,
        amount: parseFloat(t.amount)
      }));

    // 3️⃣ Send to Flask AI route
    const response = await fetch("/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expenses })
    });

    // 4️⃣ Parse response
    const data = await response.json();
    const resultDiv = document.getElementById("analysis-result");

    if (data.error) {
      resultDiv.innerHTML = `<p style="color:red;">Error: ${data.error}</p>`;
      return;
    }

    // 5️⃣ Display AI insights
    let adviceList = data.advice.map(a => `<li>${a}</li>`).join("");
    resultDiv.innerHTML = `
    // Smooth fade-in animation
resultDiv.classList.add("fade-in");
setTimeout(() => resultDiv.classList.remove("fade-in"), 800);

      <h3>💰 AI Budget Insights</h3>
      <p><strong>Total Spent:</strong> Ksh ${data.total_spent}</p>
      <p><strong>Predicted Next Month:</strong> Ksh ${data.predicted_next_month}</p>
      <h4>Advice:</h4>
      <ul>${adviceList}</ul>
    `;
  } catch (err) {
    console.error("Error analyzing budget:", err);
  }
});
