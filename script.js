var expenses;
var cost;
var allowance;
var totalCost;
var totalLeft;
let pieChart;
let barChart;
let expenseDate;

//load expenses on window load
document.addEventListener("DOMContentLoaded", function myfunction(){
  loadAllowance();
  loadList();
});


function calculateExpense() {
  //fetch the data from forms
  expenseType = document.querySelector("#expense").value;
  cost = document.querySelector("#cost").value;
  expenseDate = document.querySelector("#expenseDate").value;

  //store in an array
  let expenseList = JSON.parse(localStorage.getItem("expenseList")) || [];
  expenseList.push({type: expenseType, cost: cost, date: expenseDate});

  //convert the array into JSON 
  let expenseJSON = JSON.stringify(expenseList);

  //store it in local storage
  localStorage.setItem("expenseList", expenseJSON);

  alert("Expense Listed!");

  loadList();
}

function loadList() {
  totalCost = 0;
  let tableContent = "<tr><th>Expense</th><th>Cost</th><th>Date</th><th></th></tr>";
  const myTable = document.querySelector("#expenseTable");
  //retrieve local Storage of expenses
  expenses = JSON.parse(localStorage.getItem("expenseList")) || [];

  //check if there is value in local storage
  if(expenses.length === 0){
    tableContent += `<tr><td colspan="2">No Expense Listed</td></tr>`;
  } else {
    //if there is data in local storage append in list
    expenses.forEach(function(expenseObject, index) {
        const {type, cost, date} = expenseObject;
        tableContent += `<tr><td>${type}</td><td>${cost}</td><td>${date}</td><td><button id="rmvBtn" onclick="removeExpense(${index})">Remove</button></td></tr>`;
        totalCost += Number(cost);
      });
  }

  //update display
  document.querySelector("#expenseTable").innerHTML = tableContent;
  document.querySelector("#totalExpenses").innerText = totalCost;
  
  updatetotalLeft();
  loadCharts();
}

function clearList() {
  localStorage.removeItem("expenseList");
  alert("List Cleared!");
  loadList();
}

function removeExpense(i) {
  expenses.splice(i, 1);
  localStorage.setItem("expenseList", JSON.stringify(expenses));
  loadList();
  alert("item removed");
}

function loadAllowance() {
  allowance = Number(JSON.parse(localStorage.getItem("allowance"))) || 0;
  document.querySelector("#totalAllowance").innerText = allowance;
  updatetotalLeft();
  loadList();
}

function updateAllowance() {
  let inputallowance = document.querySelector("#allowance").value;
  localStorage.setItem("allowance", inputallowance);
  loadAllowance();
}

function updatetotalLeft() {
  totalLeft = allowance - totalCost;
  document.querySelector("#totalLeft").innerText = totalLeft;
}

function loadCharts() {
  // ---------------- PIE CHART DATA ----------------
  let pieLabels = [];
  let pieValues = [];

  for (let i = 0; i < expenses.length; i++) {
    pieLabels.push(expenses[i]["type"]);
    pieValues.push(Number(expenses[i]["cost"]));
  }

  // Add total left in pie chart
  pieLabels.push("Total Left");
  pieValues.push(totalLeft);

  // ---------------- GROUP & SORT BY DATE FOR BAR CHART ----------------
  let dateTotals = {}; // { "2025-11-20": 150, "2025-11-21": 80 }

  for (let i = 0; i < expenses.length; i++) {
    let date = expenses[i]["date"];
    let amount = Number(expenses[i]["cost"]);

    if (!dateTotals[date]) {
      dateTotals[date] = 0;
    }
    dateTotals[date] += amount;
  }

  // Convert object to array: [ ["2025-11-20", 150], ... ]
  let dateArray = Object.entries(dateTotals);

  // Sort ASCENDING by real date
  dateArray.sort((a, b) => new Date(a[0]) - new Date(b[0]));

  // Extract sorted labels & values
  let barLabels = dateArray.map(item => item[0]);  // dates
  let barValues = dateArray.map(item => item[1]);  // total cost per date

  // ---------------- DESTROY OLD CHARTS ----------------
  if (pieChart) pieChart.destroy();
  if (barChart) barChart.destroy();

  // ---------------- CREATE PIE CHART ----------------
  const pieCtx = document.querySelector("#pieChart");
  pieChart = new Chart(pieCtx, {
    type: 'pie',
    data: {
      labels: pieLabels,
      datasets: [{
        data: pieValues,
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });

  // ---------------- CREATE SORTED BAR CHART ----------------
  const barCtx = document.querySelector("#barChart");
  barChart = new Chart(barCtx, {
    type: 'bar',
    data: {
      labels: barLabels,
      datasets: [{
        label: "Total Cost per Date",
        data: barValues,
        backgroundColor: "#4CAF50"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
}
