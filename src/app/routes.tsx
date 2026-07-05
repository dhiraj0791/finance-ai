import { createBrowserRouter } from "react-router";
import { Login } from "./pages/Login";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { Profile } from "./pages/Profile";
import { AIChat } from "./pages/AIChat";
import { MoneyManager } from "./pages/MoneyManager";
import { BudgetLimit } from "./pages/BudgetLimit";
import { QuickAdd } from "./pages/QuickAdd";
import { Notifications } from "./pages/Notifications";
import { Categories } from "./pages/Categories";
import { SplashScreen } from "./pages/SplashScreen";
import { Onboarding } from "./pages/Onboarding";
import { Transactions } from "./pages/Transactions";
import { AIInsightsPage } from "./pages/AIInsightsPage";
import { SavingsGoals } from "./pages/SavingsGoals";
import { Reports } from "./pages/Reports";
import { Settings } from "./pages/Settings";

export const router = createBrowserRouter([
  {
    path: "/splash",
    Component: SplashScreen,
  },
  {
    path: "/onboarding",
    Component: Onboarding,
  },
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "money-manager", Component: MoneyManager },
      { path: "budget-limit", Component: BudgetLimit },
      { path: "categories", Component: Categories },
      { path: "transactions", Component: Transactions },
      { path: "ai-insights", Component: AIInsightsPage },
      { path: "ai-chat", Component: AIChat },
      { path: "savings-goals", Component: SavingsGoals },
      { path: "reports", Component: Reports },
      { path: "profile", Component: Profile },
      { path: "quick-add", Component: QuickAdd },
      { path: "notifications", Component: Notifications },
      { path: "settings", Component: Settings },
    ],
  },
]);
