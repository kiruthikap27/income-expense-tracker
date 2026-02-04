/**
 * handle Transaction Tracker
 */

function trackTransaction(data, tabName) {
  const tabHistoryDiv = document.getElementById(`${tabName}-tab-pane`);

  tabHistoryDiv.innerHTML = "";
  if (!data || data.length === 0) {
    tabHistoryDiv.innerHTML = `
      <div class="card border-0">
        <div class="card-body">
          <p class="card-text mt-3 text-center">No data found</p>
        </div>
      </div>
    `;
    return;
  }

  data?.length !== 0 &&
    data?.forEach((item, index) => {
      const { type, category, amount, description } = item;
      tabHistoryDiv.innerHTML += `<div key="${tabName}_tab_${index}" class="card ${tabName}-tab-history"> 
  <div class="card-body d-flex flex-column  align-items-start">
  <span class="card-text ">Category: ${category}</span>
    <span class="card-text">Amount: ${amount}</span>
    <span class="card-text d-flex flex-row justify-content-between w-100">Description: ${description} 
    <div class="d-flex flex-row gap-3">
  <i class="fa-solid fa-pen-to-square edit-icon" id="editIcon" data-index="${index}" data-storage-index="${
        item.storageIndex ?? index
      }" data-tabName="${tabName}" data-type="${type}" style="color: #B197FC;cursor:pointer;"></i>
    <i class="fas fa-trash-can delete-icon" data-index="${index}"  data-storage-index="${
        item.storageIndex ?? index
      }" data-tabName="${tabName}" data-type="${type}" style="color: #B197FC;cursor:pointer;"></i>
    </div>
    </span>
</div>
</div>`;
    });

  if (!tabHistoryDiv.dataset.editHandlerAttached) {
    tabHistoryDiv.addEventListener("click", function (e) {
      if (e.target.classList.contains("edit-icon")) {
        const index = e.target.dataset.index;
        const storageIndexAttr = e.target.dataset.storageIndex;
        const storageIndex =
          storageIndexAttr !== undefined
            ? Number(storageIndexAttr)
            : Number(index);
        const type = e.target.dataset.type;

        const modalEl = document.getElementById(`add${type}Modal`);
        const modal = new bootstrap.Modal(modalEl);
        modal.show();

        /**
         * handleEdit income/expense
         */
        const form = document.getElementById(`add${type}Form`);
        const storageArr = localStorage.getItem(type)
          ? JSON.parse(localStorage.getItem(type))
          : [];
        const itemToEdit = storageArr[storageIndex] || {};
        form.category.value = itemToEdit.category || "";
        form.amount.value = itemToEdit.amount || "";
        form.description.value = itemToEdit.description || "";
        const cardTitle = form.querySelector(".modal-title");
        cardTitle.innerText = `Update ${type}`;
        const footerText = form.querySelector(".modal-footer");
        const buttons = footerText.querySelectorAll("button");
        const updateBtn = buttons[buttons.length - 1];
        updateBtn.innerText = "Update";

        const newUpdateBtn = updateBtn.cloneNode(true);
        newUpdateBtn.type = "button";
        updateBtn.parentNode.replaceChild(newUpdateBtn, updateBtn);

        newUpdateBtn.addEventListener("click", function (ev) {
          ev.preventDefault();
          const updatedData = {
            type,
            category: form.category.value,
            amount: form.amount.value,
            description: form.description.value,
          };

          const storageKey = type;
          const existing = localStorage.getItem(storageKey)
            ? JSON.parse(localStorage.getItem(storageKey))
            : [];
          const idx = Number(storageIndex);
          if (existing && existing.length > idx) {
            existing[idx] = updatedData;
            localStorage.setItem(storageKey, JSON.stringify(existing));
          }

          const modalEl = document.getElementById(`add${type}Modal`);
          const modalInstance =
            bootstrap.Modal.getInstance(modalEl) ||
            new bootstrap.Modal(modalEl);
          modalInstance.hide();
          initializeTracker();
        });
      }
    });
    tabHistoryDiv.dataset.editHandlerAttached = "true";
  }
  if (!tabHistoryDiv.dataset.deleteHandlerAttached) {
    tabHistoryDiv.addEventListener("click", function (e) {
      if (e.target.classList.contains("delete-icon")) {
        const index = e.target.dataset.index;
        const storageIndexAttr = e.target.dataset.storageIndex;
        const type = e.target.dataset.type;

        const existing = localStorage.getItem(type)
          ? JSON.parse(localStorage.getItem(type))
          : [];

        const idx = Number(
          storageIndexAttr !== undefined ? storageIndexAttr : index
        );
        if (existing && existing.length > idx) {
          existing.splice(idx, 1);
          localStorage.setItem(type, JSON.stringify(existing));
          initializeTracker();
        }
      }
    });
    tabHistoryDiv.dataset.deleteHandlerAttached = "true";
  }
}

function handleActiveTab(activeTab) {
  const income = localStorage.getItem("Income");
  const expense = localStorage.getItem("Expense");
  const incomeData = income ? JSON.parse(income) : [];
  const expenseData = expense ? JSON.parse(expense) : [];
  const allData = [
    ...incomeData.map((item, i) => ({ ...item, storageIndex: i })),
    ...expenseData.map((item, i) => ({ ...item, storageIndex: i })),
  ];
  const show = (id, activeTabId) => {
    const showId = document.getElementById(id);
    const activeNav = document.getElementById(activeTabId);
    activeNav.classList.add("active");
    showId.classList.add("active", "show");
  };
  const hide = (id, activeTabId) => {
    const hideId = document.getElementById(id);
    const activeNav = document.getElementById(activeTabId);
    activeNav.classList.remove("active");
    hideId.classList.remove("active", "show");
  };
  if (activeTab === "all") {
    hide("income-tab-pane", "income-tab");
    hide("expense-tab-pane", "expense-tab");
    show("all-tab-pane", "all-tab");
    trackTransaction(allData, "all");
  } else if (activeTab === "income") {
    hide("all-tab-pane", "all-tab");
    hide("expense-tab-pane", "expense-tab");
    show("income-tab-pane", "income-tab");
    trackTransaction(incomeData, "income");
  } else if (activeTab === "expense") {
    hide("all-tab-pane", "all-tab");
    hide("income-tab-pane", "income-tab");
    show("expense-tab-pane", "expense-tab");
    trackTransaction(expenseData, "expense");
  }
}

/**
 *
 * initialize tracker
 * handle balance calculation
 */

function initializeTracker() {
  const income = localStorage.getItem("Income");
  const expense = localStorage.getItem("Expense");
  const totalIncome = income
    ? JSON.parse(income).reduce((acc, curr) => acc + Number(curr.amount), 0)
    : 0;
  const totalExpense = expense
    ? JSON.parse(expense).reduce((acc, curr) => acc + Number(curr.amount), 0)
    : 0;

  //balance update
  const balance = totalIncome - totalExpense;
  const balanceDiv = document.getElementById("tracker-balance-amount");
  const balanceAmount = balanceDiv.querySelector(".tracker-net-balance");
  balanceAmount.textContent = `$${balance.toFixed(2)}`;

  //income update
  const incomeDiv = document.getElementById("tracker-total-income");
  const incomeAmount = incomeDiv.querySelector(".tracker-income-balance");
  incomeAmount.textContent = `$${totalIncome.toFixed(2)}`;

  //expense update
  const expenseDiv = document.getElementById("tracker-total-expense");
  const expenseAmount = expenseDiv.querySelector(".tracker-expense-balance");
  expenseAmount.textContent = `$${totalExpense.toFixed(2)}`;

  handleActiveTab("all");
}

/**
 *
 * common function to handle add income and expense
 */

function handleAdd(type, event) {
  const formData = event.target;
  const { category, amount, description } = formData;
  const existingIncome = localStorage?.getItem(type)
    ? JSON?.parse(localStorage?.getItem(type))
    : [];
  const toggleIncomeModal = document.getElementById(`add${type}Modal`);
  const modal = bootstrap.Modal.getInstance(toggleIncomeModal);
  const form = document.getElementById(`add${type}Form`);
  const footerText = form.querySelector(".modal-footer");
  const btn = footerText.querySelectorAll("button");
  const innerText = btn[btn.length - 1].innerText;

  if (innerText === "Update") {
    const indexToUpdate = existingIncome.findIndex(
      (item) =>
        item.category === category.value &&
        item.amount === amount.value &&
        item.description === description.value
    );
    if (indexToUpdate !== -1) {
      existingIncome[indexToUpdate] = {
        category: category.value,
        amount: amount.value,
        description: description.value,
      };
      localStorage.setItem(type, JSON.stringify(existingIncome));
    }
  } else {
    localStorage.setItem(
      type,
      JSON.stringify([
        ...existingIncome,
        {
          type,
          category: category.value,
          amount: amount.value,
          description: description.value,
        },
      ])
    );
  }

  modal.hide();
  document
    .getElementById(`add${type}Modal`)
    .addEventListener("hidden.bs.modal", function () {
      document.getElementById(`add${type}Form`).reset();
    });
  initializeTracker();
}
/*
 *handle add income
 */

function handleAddIncome(event) {
  event.preventDefault();
  handleAdd("Income", event);
}

/*
 *handle add expense
 */

function handleAddExpense(event) {
  event.preventDefault();
  handleAdd("Expense", event);
}
