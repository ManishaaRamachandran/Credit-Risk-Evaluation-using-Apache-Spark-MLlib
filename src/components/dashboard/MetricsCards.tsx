import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Users, IndianRupee, AlertTriangle, CheckCircle2 } from "lucide-react";

const metrics = [
  {
    title: "Total Applications",
    value: "12,847",
    change: "+12.5%",
    trend: "up",
    icon: Users,
    description: "This month"
  },
  {
    title: "Approval Rate",
    value: "73.2%",
    change: "+2.1%",
    trend: "up",
    icon: CheckCircle2,
    description: "vs last month"
  },
  {
    title: "Default Rate",
    value: "4.8%",
    change: "-0.6%",
    trend: "down",
    icon: AlertTriangle,
    description: "30-day rolling"
  },
  {
    title: "Avg Loan Amount",
    value: "₹4,23,500",
    change: "+8.3%",
    trend: "up",
    icon: IndianRupee,
    description: "Per applicant"
  }
];

export const MetricsCards = () => {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {metrics.map((metric, index) => (
        <Card key={index} className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {metric.title}
            </CardTitle>
            <metric.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metric.value}</div>
            <div className="flex items-center gap-1 text-xs">
              {metric.trend === "up" ? (
                <TrendingUp className="h-3 w-3 text-green-500" />
              ) : (
                <TrendingDown className="h-3 w-3 text-green-500" />
              )}
              <span className={metric.trend === "up" ? "text-green-500" : "text-green-500"}>
                {metric.change}
              </span>
              <span className="text-muted-foreground">{metric.description}</span>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/20 to-primary/60" />
        </Card>
      ))}
    </div>
  );
};
