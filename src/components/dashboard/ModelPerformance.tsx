import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Brain, 
  Target, 
  TrendingUp, 
  BarChart3,
  CheckCircle2,
  Info
} from "lucide-react";

const metrics = {
  accuracy: 0.912,
  precision: 0.894,
  recall: 0.876,
  f1Score: 0.885,
  auc: 0.912
};

const confusionMatrix = {
  truePositive: 1847,
  trueNegative: 8234,
  falsePositive: 218,
  falseNegative: 289
};

const modelInfo = {
  algorithm: "Logistic Regression",
  features: 12,
  trainingSamples: 84720,
  testSamples: 10588,
  trainingTime: "8.7 seconds",
  lastTrained: "2024-01-15 14:32:18"
};

const hyperparameters = [
  { name: "maxIter", value: "100" },
  { name: "regParam", value: "0.01" },
  { name: "elasticNetParam", value: "0.5" },
  { name: "threshold", value: "0.5" },
  { name: "family", value: "binomial" }
];

export const ModelPerformance = () => {
  const total = confusionMatrix.truePositive + confusionMatrix.trueNegative + 
                confusionMatrix.falsePositive + confusionMatrix.falseNegative;

  return (
    <div className="space-y-6">
      {/* Model Overview */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-primary" />
                  Model Information
                </CardTitle>
                <CardDescription>Current production model details</CardDescription>
              </div>
              <Badge className="bg-green-500/10 text-green-500">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Production
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Algorithm</span>
                  <span className="font-medium">{modelInfo.algorithm}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Features</span>
                  <span className="font-medium">{modelInfo.features}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Training Samples</span>
                  <span className="font-medium">{modelInfo.trainingSamples.toLocaleString()}</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Test Samples</span>
                  <span className="font-medium">{modelInfo.testSamples.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Training Time</span>
                  <span className="font-medium">{modelInfo.trainingTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Trained</span>
                  <span className="font-medium text-sm">{modelInfo.lastTrained}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              AUC Score
            </CardTitle>
            <CardDescription>Area Under ROC Curve</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center">
            <div className="relative h-32 w-32">
              <svg className="h-32 w-32 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="hsl(var(--muted))"
                  strokeWidth="10"
                  fill="none"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="hsl(var(--primary))"
                  strokeWidth="10"
                  fill="none"
                  strokeDasharray={`${metrics.auc * 251.2} 251.2`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-3xl font-bold">{(metrics.auc * 100).toFixed(1)}%</span>
              </div>
            </div>
            <Badge variant="outline" className="mt-4">Excellent</Badge>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Performance Metrics
          </CardTitle>
          <CardDescription>Model evaluation on test dataset</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: "Accuracy", value: metrics.accuracy },
              { name: "Precision", value: metrics.precision },
              { name: "Recall", value: metrics.recall },
              { name: "F1 Score", value: metrics.f1Score }
            ].map((metric) => (
              <div key={metric.name} className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm font-medium">{metric.name}</span>
                  <span className="text-sm font-bold">{(metric.value * 100).toFixed(1)}%</span>
                </div>
                <Progress value={metric.value * 100} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Confusion Matrix & Hyperparameters */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Confusion Matrix</CardTitle>
            <CardDescription>Classification results breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30 text-center">
                <p className="text-2xl font-bold text-green-500">{confusionMatrix.trueNegative.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">True Negative</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {((confusionMatrix.trueNegative / total) * 100).toFixed(1)}%
                </p>
              </div>
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-center">
                <p className="text-2xl font-bold text-red-500">{confusionMatrix.falsePositive.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">False Positive</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {((confusionMatrix.falsePositive / total) * 100).toFixed(1)}%
                </p>
              </div>
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-center">
                <p className="text-2xl font-bold text-red-500">{confusionMatrix.falseNegative.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">False Negative</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {((confusionMatrix.falseNegative / total) * 100).toFixed(1)}%
                </p>
              </div>
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30 text-center">
                <p className="text-2xl font-bold text-green-500">{confusionMatrix.truePositive.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">True Positive</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {((confusionMatrix.truePositive / total) * 100).toFixed(1)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Hyperparameters</CardTitle>
            <CardDescription>Model training configuration</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {hyperparameters.map((param) => (
                <div 
                  key={param.name} 
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <code className="text-sm font-mono">{param.name}</code>
                  <Badge variant="secondary">{param.value}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pipeline Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            ML Pipeline Stages
          </CardTitle>
          <CardDescription>Data transformation and model stages</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {[
              "StringIndexer (loan_purpose)",
              "StringIndexer (default_history)", 
              "OneHotEncoder",
              "VectorAssembler",
              "StandardScaler",
              "LogisticRegression"
            ].map((stage, index) => (
              <div key={index} className="flex items-center gap-2">
                <Badge variant="outline" className="gap-1.5 py-1.5">
                  <span className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold">
                    {index + 1}
                  </span>
                  {stage}
                </Badge>
                {index < 5 && <span className="text-muted-foreground">→</span>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
