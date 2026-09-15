import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { PieChart } from "lucide-react";
import ExpenseChart from "../charts/expense-chart";

interface SpendingBreakdownProps {
  categories: Record<string, number>;
}

export function SpendingBreakdown({ categories }: SpendingBreakdownProps) {
  return (
    <Card className="bg-zinc-black border-zinc-700 h-[350px]">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex font-outfit font-normal items-center text-zinc-100">
          <PieChart className="mr-2 h-5 w-5 text-[#FF5A48]" />
          Spending Breakdown
        </CardTitle>
      </CardHeader>
      <CardContent className="h-[280px]">
        <ExpenseChart categories={categories} />
      </CardContent>
    </Card>
  );
}