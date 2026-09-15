import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { 
  TrendingUp, 
  TrendingDown, 
  ArrowUpRight, 
  ArrowDownRight, 
  IndianRupee,
  PiggyBank,
  ShoppingCart,
  Activity,
  Wallet
} from "lucide-react";
import { formatCurrency } from "../../utils/formatting";

interface BalanceCardProps {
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
  };
}

export function BalanceCard({ data }: BalanceCardProps) {
  const isPositive = data.percentageChange >= 0;
  const netChange = data.credits - data.debits;
  
  // Check if there's any real balance data
  const hasBalanceData = 
    data.totalBalance !== 0 || 
    data.credits !== 0 || 
    data.debits !== 0 ||
    (data.transactionCount !== undefined && data.transactionCount > 0);
  
  return (
    <Card className="bg-black border-zinc-700 overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-outfit font-medium flex items-center text-zinc-100">
          <IndianRupee className="mr-2 h-5 w-5 text-[#FF5A48]" />
          Balance Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!hasBalanceData ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-zinc-800/50 p-4 mb-4">
              <Wallet className="h-8 w-8 text-zinc-500" />
            </div>
            <h3 className="text-base font-medium text-zinc-300 mb-1">
              No balance data available
            </h3>
            <p className="text-sm text-zinc-500 max-w-xs">
              Your balance overview will be displayed here once bank statements are uploaded
            </p>
          </div>
        ) : (
          <div className="relative">
            {/* Decorative gradient backdrop */}
            <div className="absolute top-0 right-0 h-32 w-32 bg-gradient-to-tl from-[#FF5A48] to-transparent rounded-full blur-3xl opacity-10" />
            
            <div className="flex gap-6">
            {/* Primary Metrics - Side by Side */}
            <div className="flex-1">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Total Balance */}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-zinc-400">Total Balance</p>
                  <div className="flex items-baseline">
                    <span className="text-2xl font-outfit font-medium text-white">{formatCurrency(data.totalBalance)}</span>
                  </div>
                  <div className="flex items-center text-xs">
                    {isPositive ? (
                      <>
                        <ArrowUpRight className="h-3 w-3 text-green-500 mr-1" />
                        <span className="text-green-500">{data.percentageChange.toFixed(2)}%</span>
                      </>
                    ) : (
                      <>
                        <ArrowDownRight className="h-3 w-3 text-red-500 mr-1" />
                        <span className="text-red-500">{Math.abs(data.percentageChange).toFixed(2)}%</span>
                      </>
                    )}
                    <span className="text-zinc-500 ml-1">from last</span>
                  </div>
                </div>
                
                {/* Credits */}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-zinc-400">Credits</p>
                  <div className="flex items-baseline">
                    <span className="text-2xl font-outfit font-medium text-white">{formatCurrency(data.credits)}</span>
                  </div>
                  <div className="flex items-center text-xs text-zinc-500">
                    <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                    <span>Incoming</span>
                  </div>
                </div>
                
                {/* Debits */}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-zinc-400">Debits</p>
                  <div className="flex items-baseline">
                    <span className="text-2xl font-outfit font-medium text-white">{formatCurrency(data.debits)}</span>
                  </div>
                  <div className="flex items-center text-xs text-zinc-500">
                    <TrendingDown className="h-3 w-3 text-red-500 mr-1" />
                    <span>Outgoing</span>
                  </div>
                </div>
                
                {/* Net Change */}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-zinc-400">Net Change</p>
                  <div className="flex items-baseline">
                    <span className={`text-2xl font-outfit font-medium ${netChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {formatCurrency(netChange)}
                    </span>
                  </div>
                  <div className="flex items-center text-xs">
                    {netChange >= 0 ? (
                      <span className="text-green-500">Positive Flow</span>
                    ) : (
                      <span className="text-red-500">Negative Flow</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Vertical Divider */}
            <div className="w-px bg-gradient-to-b from-transparent via-zinc-700 to-transparent" />

            {/* Secondary Metrics - Compact One-Line Display */}
            <div className="w-48 space-y-2">
              {/* Savings Rate */}
              {data.savingRate !== undefined && (
                <div className="flex items-center space-x-2">
                  <div className="p-1 rounded bg-green-500/10">
                    <PiggyBank className="h-4 w-4 text-green-400" />
                  </div>
                  <div className="flex-1 flex items-center justify-between">
                    <p className="text-xs text-zinc-400">Savings Rate</p>
                    <p className="text-sm font-outfit font-semibold text-white">
                      {data.savingRate.toFixed(1)}%
                    </p>
                  </div>
                </div>
              )}

              {/* Top Spending Category */}
              {data.topExpenditureCategory && (
                <div className="flex items-center space-x-2">
                  <div className="p-1 rounded bg-orange-500/10">
                    <ShoppingCart className="h-4 w-4 text-orange-400" />
                  </div>
                  <div className="flex-1 flex items-center justify-between">
                    <p className="text-xs text-zinc-400 truncate max-w-[80px]">
                      {data.topExpenditureCategory.name ==='' ? 'Top Category' : data.topExpenditureCategory.name}
                    </p>
                    <p className="text-xs font-semibold text-white">
                      {formatCurrency(data.topExpenditureCategory.amount)}
                    </p>
                  </div>
                </div>
              )}

              {/* Transaction Count */}
              {data.transactionCount !== undefined && (
                <div className="flex items-center space-x-2">
                  <div className="p-1 rounded bg-blue-500/10">
                    <Activity className="h-4 w-4 text-blue-400" />
                  </div>
                  <div className="flex-1 flex items-center justify-between">
                    <p className="text-xs text-zinc-400">Transactions</p>
                    <p className="text-sm font-outfit font-semibold text-white">
                      {data.transactionCount.toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}