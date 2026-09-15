import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { ScrollArea } from "../ui/scroll-area";
import { CreditCard, ArrowUpRight, ArrowDownRight, Inbox } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { formatCurrency } from "../../utils/formatting";

interface Transaction {
  id: number;
  vendor: string;
  amount: number;
  timestamp: string;
  category: string;
}

interface TransactionListProps {
  transactions: Transaction[];
}

export function TransactionList({ transactions }: TransactionListProps) {
  return (
    <Card className="bg-black border-zinc-700 h-[350px]">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-outfit font-normal flex items-center text-zinc-100">
          <CreditCard className="mr-2 h-5 w-5 text-[#FF5A48]" />
          Recent Transactions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[280px] pr-4">
          {transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="rounded-full bg-zinc-800/50 p-4 mb-4">
                <Inbox className="h-8 w-8 text-zinc-500" />
              </div>
              <h3 className="text-base font-medium text-zinc-300 mb-1">
                No transactions yet
              </h3>
              <p className="text-sm text-zinc-500 max-w-xs">
                Your recent transactions will appear here once you upload bank statements
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-zinc-950 border border-zinc-700 hover:border-zinc-600 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div
                      className={`
                      rounded-full p-2 flex items-center justify-center
                      ${
                        transaction.amount > 0
                          ? "bg-green-500/10 text-green-500"
                          : "bg-red-500/10 text-red-500"
                      }
                    `}
                    >
                      {transaction.amount > 0 ? (
                        <ArrowUpRight className="h-4 w-4" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4" />
                      )}
                    </div>

                    <div>
                      <p className="font-medium text-zinc-100">
                        {transaction.vendor}
                      </p>
                      <div className="flex items-center text-xs text-zinc-400 space-x-2">
                        <span>{transaction.category}</span>
                        <span className="h-1 w-1 rounded-full bg-zinc-700"></span>
                        <span>{formatTimeAgo(transaction.timestamp)}</span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`font-medium ${
                      transaction.amount > 0 ? "text-green-500" : "text-red-500"
                    }`}
                  >
                    {transaction.amount > 0 ? "+" : ""}
                    {formatCurrency(transaction.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

// Format time ago
function formatTimeAgo(timestamp: string): string {
  return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
}
