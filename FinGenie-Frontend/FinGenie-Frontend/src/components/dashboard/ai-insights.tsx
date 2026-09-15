import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Brain, Lightbulb } from "lucide-react";
import { useEffect, useState } from "react";

interface AiInsightsProps {
  insights: string[];
}

export function AiInsights({ insights }: AiInsightsProps) {
  const [activeInsight, setActiveInsight] = useState(0);

  // Auto rotate insights
  useEffect(() => {
    if (insights.length <= 1) return;
    
    const interval = setInterval(() => {
      setActiveInsight((prev) => (prev + 1) % insights.length);
    }, 5000);
    
    return () => clearInterval(interval);
  }, [insights.length]);

  if (!insights || insights.length === 0) {
    return null;
  }

  return (
    <Card className="bg-black border-zinc-700 overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex font-normal font-outfit items-center text-zinc-100">
          <Brain className="mr-2 h-5 w-5 text-[#FF5A48]" />
          AI Financial Insights
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Decorative element */}
          <div className="absolute -top-4 -right-4 h-16 w-16 bg-[#FF5A48] rounded-full opacity-10 blur-2xl" />
          
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0 mt-1">
              <Lightbulb className="h-5 w-5 text-[#FF5A48]" />
            </div>
            <div className="space-y-1">
              <p className="text-zinc-100">
                {insights[activeInsight]}
              </p>
              {insights.length > 1 && (
                <div className="flex space-x-1 mt-3">
                  {insights.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveInsight(index)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        index === activeInsight ? "w-6 bg-[#FF5A48]" : "w-1.5 bg-zinc-600"
                      }`}
                      aria-label={`View insight ${index + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}