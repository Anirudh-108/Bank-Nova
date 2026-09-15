import { motion } from "framer-motion";
import { BalanceCard } from "./balance-card";
import { TransactionList } from "./transaction-list";
import { SpendingBreakdown } from "./spending-breakdown";
import { FinancialForecast } from "./financial-forecast";
import { IncomeExpenseChart } from "./income-expense-chart";

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

interface DetailedBankingDashboardProps {
  data: {
    totalBalance: number;
    previousBalance: number;
    credits: number;
    debits: number;
    percentageChange: number;
    savingRate?: number;
    topExpenditureCategory?: {
      name: string;
      amount: number;
      percentage: number;
    };
    transactionCount?: number;
    categories?: Record<string, number>;
    trends: {
      labels: string[];
      income: number[];
      expenses: number[];
    };
    recentTransactions?: Array<{
      id: number | string;
      vendor: string;
      amount: number;
      timestamp: string;
      category: string;
    }>;
  };
}

export function DetailedBankingDashboard({
  data,
}: DetailedBankingDashboardProps) {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* First Line - Balance Overview Card with Additional Insights */}
      <motion.div variants={itemVariants}>
        <BalanceCard
          data={{
            totalBalance: data.totalBalance,
            previousBalance: data.previousBalance,
            credits: data.credits,
            debits: data.debits,
            percentageChange: data.percentageChange,
            savingRate: data.savingRate,
            topExpenditureCategory: data.topExpenditureCategory,
            transactionCount: data.transactionCount,
          }}
        />
      </motion.div>

      {/* Second Line - Spending Breakdown and Financial Forecast */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {data.categories && (
          <motion.div variants={itemVariants}>
            <SpendingBreakdown categories={data.categories} />
          </motion.div>
        )}

        <motion.div variants={itemVariants}>
          <FinancialForecast data={data} />
        </motion.div>
      </div>

      {/* Third Line - Recent Transactions */}
      {data.recentTransactions && (
        <motion.div variants={itemVariants}>
          <TransactionList 
            transactions={data.recentTransactions.map((txn, index) => {
              // Create a unique ID: use existing ID or generate from hash of transaction data
              let uniqueId: number;
              
              if (typeof txn.id === 'string') {
                const parsed = parseInt(txn.id);
                uniqueId = isNaN(parsed) ? index + 1 : parsed;
              } else if (typeof txn.id === 'number') {
                uniqueId = txn.id;
              } else {
                // Generate unique ID from transaction properties
                // Using a simple hash of vendor, amount, and timestamp
                const hashStr = `${txn.vendor}-${txn.amount}-${txn.timestamp}`;
                uniqueId = hashStr.split('').reduce((acc, char) => {
                  return char.charCodeAt(0) + ((acc << 5) - acc);
                }, 0) + index;
              }
              
              return {
                ...txn,
                id: uniqueId
              };
            })} 
          />
        </motion.div>
      )}

      {/* Fourth Line - Income vs Expenses */}
      <motion.div variants={itemVariants}>
        <IncomeExpenseChart trends={data.trends} />
      </motion.div>
    </motion.div>
  );
}
