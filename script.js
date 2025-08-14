document.addEventListener('DOMContentLoaded', () => {
    const amountInput = document.getElementById('expense-amount');
    const descriptionInput = document.getElementById('expense-description');
    const dateInput = document.getElementById('expense-date');
    const receiptInput = document.getElementById('expense-receipt');
    const addExpenseButton = document.getElementById('add-expense');
    const expenseListDiv = document.getElementById('expense-list');
    const totalAmountSpan = document.getElementById('total-amount');

    // Initial load
    loadExpenses();

    // Event listeners
    addExpenseButton.addEventListener('click', addExpense);
    expenseListDiv.addEventListener('click', handleExpenseActions);

    function addExpense() {
        const amount = parseFloat(amountInput.value);
        const description = descriptionInput.value.trim();
        const date = dateInput.value;
        const receiptFile = receiptInput.files.length > 0 ? receiptInput.files[0] : null;

        if (isNaN(amount) || description === '' || date === '') {
            alert('Please fill in all the fields.');
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            const receiptDataUrl = receiptFile ? reader.result : null;
            const newExpense = {
                id: Date.now(),
                amount,
                description,
                date,
                receipt: receiptDataUrl
            };
            saveExpense(newExpense);
            renderExpenses();
            updateTotal();
            clearForm();
        };

        if (receiptFile) {
            reader.readAsDataURL(receiptFile);
        } else {
            const newExpense = {
                id: Date.now(),
                amount,
                description,
                date,
                receipt: null
            };
            saveExpense(newExpense);
            renderExpenses();
            updateTotal();
            clearForm();
        }
    }

    function saveExpense(expense) {
        const expenses = getExpenses();
        expenses.push(expense);
        localStorage.setItem('expenses', JSON.stringify(expenses));
    }

    function getExpenses() {
        const expensesJSON = localStorage.getItem('expenses');
        return expensesJSON ? JSON.parse(expensesJSON) : [];
    }

    function renderExpenses() {
        expenseListDiv.innerHTML = '';
        const expenses = getExpenses();
        expenses.forEach(expense => {
            const expenseItem = document.createElement('div');
            expenseItem.classList.add('expense-item');
            expenseItem.dataset.id = expense.id;

            const detailsDiv = document.createElement('div');
            detailsDiv.classList.add('expense-details');
            detailsDiv.innerHTML = `
                <h3>${expense.description}</h3>
                <p>Amount: $${expense.amount.toFixed(2)}</p>
                <p>Date: ${expense.date}</p>
            `;
            expenseItem.appendChild(detailsDiv);

            if (expense.receipt) {
                const img = document.createElement('img');
                img.src = expense.receipt;
                img.alt = 'Receipt';
                img.classList.add('receipt-image');
                expenseItem.appendChild(img);
            }

            const actionsDiv = document.createElement('div');
            actionsDiv.classList.add('expense-actions');
            actionsDiv.innerHTML = `
                <button class="edit-button">Edit</button>
                <button class="delete-button">Delete</button>
            `;
            expenseItem.appendChild(actionsDiv);

            expenseListDiv.appendChild(expenseItem);
        });
    }

    function updateTotal() {
        const expenses = getExpenses();
        const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
        totalAmountSpan.textContent = `$${total.toFixed(2)}`;
    }

    function loadExpenses() {
        renderExpenses();
        updateTotal();
    }

    function clearForm() {
        amountInput.value = '';
        descriptionInput.value = '';
        dateInput.value = '';
        receiptInput.value = '';
    }

    function handleExpenseActions(event) {
        const target = event.target;
        if (target.classList.contains('delete-button')) {
            deleteExpense(target);
        } else if (target.classList.contains('edit-button')) {
            editExpense(target);
        } else if (target.classList.contains('save-button')) {
            saveEditedExpense(target);
        } else if (target.classList.contains('cancel-button')) {
            cancelEdit(target);
        }
    }

    function deleteExpense(button) {
        const expenseItem = button.closest('.expense-item');
        const idToDelete = parseInt(expenseItem.dataset.id);
        const expenses = getExpenses().filter(expense => expense.id !== idToDelete);
        localStorage.setItem('expenses', JSON.stringify(expenses));
        renderExpenses();
        updateTotal();
    }
    
    function editExpense(button) {
        const expenseItem = button.closest('.expense-item');
        const idToEdit = parseInt(expenseItem.dataset.id);
        const expenses = getExpenses();
        const expenseToEdit = expenses.find(expense => expense.id === idToEdit);

        if (!expenseToEdit) return;
        
        expenseItem.classList.add('editing');
        const detailsDiv = expenseItem.querySelector('.expense-details');
        detailsDiv.innerHTML = `
            <input type="number" class="edit-amount" value="${expenseToEdit.amount}" step="0.01">
            <input type="text" class="edit-description" value="${expenseToEdit.description}">
            <input type="date" class="edit-date" value="${expenseToEdit.date}">
        `;

        const actionsDiv = expenseItem.querySelector('.expense-actions');
        actionsDiv.innerHTML = `
            <button class="save-button">Save</button>
            <button class="cancel-button">Cancel</button>
        `;
    }

    function saveEditedExpense(button) {
        const expenseItem = button.closest('.expense-item');
        const idToSave = parseInt(expenseItem.dataset.id);
        
        const newAmount = parseFloat(expenseItem.querySelector('.edit-amount').value);
        const newDescription = expenseItem.querySelector('.edit-description').value.trim();
        const newDate = expenseItem.querySelector('.edit-date').value;

        if (isNaN(newAmount) || newDescription === '' || newDate === '') {
            alert('Please fill in all fields to save.');
            return;
        }

        const expenses = getExpenses();
        const expenseIndex = expenses.findIndex(expense => expense.id === idToSave);

        if (expenseIndex > -1) {
            expenses[expenseIndex].amount = newAmount;
            expenses[expenseIndex].description = newDescription;
            expenses[expenseIndex].date = newDate;
        }

        localStorage.setItem('expenses', JSON.stringify(expenses));
        renderExpenses();
        updateTotal();
    }

    function cancelEdit(button) {
        // Simply re-render the list to discard changes
        renderExpenses();
    }
});