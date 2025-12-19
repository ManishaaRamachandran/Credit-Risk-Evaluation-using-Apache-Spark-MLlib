import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { Badge } from "@/components/ui/badge";

// Simulated ROC curve data
const rocData = Array.from({ length: 21 }, (_, i) => {
  const fpr = i / 20;
  // Simulated TPR for a good classifier (above diagonal)
  const tpr = Math.min(1, Math.sqrt(fpr) * 1.1 + 0.1);
  return { fpr: fpr * 100, tpr: Math.min(100, tpr * 100), random: fpr * 100 };
});

export const ROCCurveChart = () => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>ROC Curve</CardTitle>
          <CardDescription>Model discrimination performance</CardDescription>
        </div>
        <Badge variant="outline" className="text-lg font-semibold">
          AUC: 0.912
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rocData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="fpr" 
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                axisLine={{ stroke: 'hsl(var(--border))' }}
                label={{ value: 'False Positive Rate (%)', position: 'bottom', offset: -5, fill: 'hsl(var(--muted-foreground))' }}
              />
              <YAxis 
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                axisLine={{ stroke: 'hsl(var(--border))' }}
                label={{ value: 'True Positive Rate (%)', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
                formatter={(value: number, name: string) => [
                  `${value.toFixed(1)}%`, 
                  name === 'tpr' ? 'TPR' : 'Random'
                ]}
              />
              <Line 
                type="monotone" 
                dataKey="random" 
                stroke="hsl(var(--muted-foreground))" 
                strokeDasharray="5 5"
                dot={false}
                name="Random"
              />
              <Line 
                type="monotone" 
                dataKey="tpr" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={false}
                name="Model"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
