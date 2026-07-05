const API_BASE_URL = 'http://localhost:8080/api';

export const api = {
  async getUser() {
    // Try to get user from localStorage first, then fallback to backend
    const localUser = localStorage.getItem('user');
    if (localUser) {
      return JSON.parse(localUser);
    }
    // If no local user, return empty object (user needs to be created)
    return {};
  },

  async updateUser(userData: any) {
    const user = await this.getUser();
    const updated = { ...user, ...userData };
    localStorage.setItem('user', JSON.stringify(updated));
    
    // If user has an ID, update on backend
    if (updated.id) {
      try {
        const response = await fetch(`${API_BASE_URL}/users/${updated.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updated),
        });
        if (response.ok) {
          return await response.json();
        }
      } catch (error) {
        console.error('Failed to update user on backend:', error);
      }
    }
    return updated;
  },

  async getExpenses() {
    try {
      const userId = localStorage.getItem('userId');
      if (userId) {
        const response = await fetch(`${API_BASE_URL}/expenses/user/${userId}`);
        if (response.ok) {
          return await response.json();
        }
      }
    } catch (error) {
      console.error('Failed to fetch expenses from backend:', error);
    }
    // Fallback to localStorage
    return JSON.parse(localStorage.getItem('expenses') || '[]');
  },

  async addExpense(expense: any) {
    const userId = localStorage.getItem('userId');
    if (userId) {
      try {
        const response = await fetch(`${API_BASE_URL}/expenses/user/${userId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(expense),
        });
        if (response.ok) {
          return await response.json();
        }
      } catch (error) {
        console.error('Failed to add expense to backend:', error);
      }
    }
    // Fallback to localStorage
    const expenses = await this.getExpenses();
    const newExpense = { ...expense, id: crypto.randomUUID() };
    expenses.unshift(newExpense);
    localStorage.setItem('expenses', JSON.stringify(expenses));
    return newExpense;
  },

  async deleteExpense(id: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/expenses/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        return;
      }
    } catch (error) {
      console.error('Failed to delete expense from backend:', error);
    }
    // Fallback to localStorage
    const expenses = await this.getExpenses();
    const filtered = expenses.filter((e: any) => e.id !== id);
    localStorage.setItem('expenses', JSON.stringify(filtered));
  },

  async getBudgets() {
    try {
      const userId = localStorage.getItem('userId');
      if (userId) {
        const response = await fetch(`${API_BASE_URL}/budgets/user/${userId}`);
        if (response.ok) {
          return await response.json();
        }
      }
    } catch (error) {
      console.error('Failed to fetch budgets from backend:', error);
    }
    // Fallback to localStorage
    return JSON.parse(localStorage.getItem('budgets') || '[]');
  },

  async updateBudgets(budgets: any[]) {
    const userId = localStorage.getItem('userId');
    if (userId) {
      try {
        // Update each budget
        for (const budget of budgets) {
          if (budget.id) {
            await fetch(`${API_BASE_URL}/budgets/${budget.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(budget),
            });
          } else {
            await fetch(`${API_BASE_URL}/budgets/user/${userId}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(budget),
            });
          }
        }
        return budgets;
      } catch (error) {
        console.error('Failed to update budgets on backend:', error);
      }
    }
    // Fallback to localStorage
    localStorage.setItem('budgets', JSON.stringify(budgets));
    return budgets;
  },

  async getCategories() {
    try {
      const response = await fetch(`${API_BASE_URL}/categories`);
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error('Failed to fetch categories from backend:', error);
    }
    // Fallback to localStorage
    return JSON.parse(localStorage.getItem('categories') || '["Food", "Transport", "Shopping", "Bills", "Healthcare", "Education", "Entertainment"]');
  },

  async updateCategories(categories: string[]) {
    localStorage.setItem('categories', JSON.stringify(categories));
    return categories;
  },
};
