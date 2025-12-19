import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ExternalLink, 
  RefreshCw, 
  Server, 
  Cpu, 
  HardDrive, 
  Activity,
  Play,
  CheckCircle2,
  Clock
} from "lucide-react";
import { Progress } from "@/components/ui/progress";

const mockJobs = [
  { id: 0, description: "Feature Vectorization", status: "SUCCEEDED", duration: "2.3s", stages: 3 },
  { id: 1, description: "Model Training (LogisticRegression)", status: "SUCCEEDED", duration: "8.7s", stages: 5 },
  { id: 2, description: "Batch Prediction", status: "RUNNING", duration: "1.2s", stages: 2 },
  { id: 3, description: "Data Caching", status: "SUCCEEDED", duration: "0.8s", stages: 1 }
];

const mockExecutors = [
  { id: "driver", host: "Manisha", cores: 4, memory: "4.0 GB", status: "Active" },
  { id: "0", host: "Manisha", cores: 2, memory: "2.0 GB", status: "Active" },
  { id: "1", host: "Manisha", cores: 2, memory: "2.0 GB", status: "Active" }
];

const mockStorage = [
  { name: "credit_risk_data", partitions: 4, size: "125.4 MB", cached: "100%", level: "Memory" },
  { name: "feature_vectors", partitions: 4, size: "48.2 MB", cached: "100%", level: "Memory" },
  { name: "model_predictions", partitions: 2, size: "12.8 MB", cached: "75%", level: "Disk" }
];

export const SparkMonitor = () => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const sparkUrl = "http://localhost:4041/jobs/";

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsRefreshing(false);
  };

  return (
    <div className="space-y-6">
      {/* Header with Spark UI Link */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Apache Spark Monitor
              </CardTitle>
              <CardDescription>Real-time Spark job monitoring and metrics</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="gap-1.5">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                Connected
              </Badge>
              <Button variant="outline" size="sm" onClick={handleRefresh}>
                <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              <Button size="sm" asChild>
                <a href={sparkUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open Spark UI
                </a>
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Spark Web UI Access */}
      <Card>
        <CardHeader>
          <CardTitle>Spark Web UI</CardTitle>
          <CardDescription>
            Access the live Spark Web UI at {sparkUrl}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border bg-muted/30 p-8 text-center space-y-4">
            <div className="h-16 w-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
              <Activity className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Open Spark UI in New Tab</h3>
              <p className="text-sm text-muted-foreground mt-1">
                The Spark Web UI cannot be embedded due to browser security restrictions. 
                Click below to open it in a new tab.
              </p>
            </div>
            <Button size="lg" asChild>
              <a href={sparkUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-5 w-5 mr-2" />
                Open Spark UI ({sparkUrl})
              </a>
            </Button>
            <p className="text-xs text-muted-foreground">
              Ensure your PySpark application is running before accessing the UI.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Jobs, Executors, Storage Tabs */}
      <Tabs defaultValue="jobs">
        <TabsList>
          <TabsTrigger value="jobs">Jobs</TabsTrigger>
          <TabsTrigger value="executors">Executors</TabsTrigger>
          <TabsTrigger value="storage">Storage</TabsTrigger>
        </TabsList>

        <TabsContent value="jobs" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Active & Completed Jobs</CardTitle>
              <CardDescription>Spark job execution history</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockJobs.map((job) => (
                  <div 
                    key={job.id} 
                    className="flex items-center justify-between p-4 rounded-lg border bg-card"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                        job.status === "RUNNING" ? "bg-blue-500/10" : "bg-green-500/10"
                      }`}>
                        {job.status === "RUNNING" ? (
                          <Play className="h-5 w-5 text-blue-500" />
                        ) : (
                          <CheckCircle2 className="h-5 w-5 text-green-500" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">Job {job.id}: {job.description}</p>
                        <p className="text-sm text-muted-foreground">{job.stages} stages</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        {job.duration}
                      </div>
                      <Badge variant={job.status === "RUNNING" ? "default" : "secondary"}>
                        {job.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="executors" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Executors</CardTitle>
              <CardDescription>Active Spark executors and resource allocation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                {mockExecutors.map((executor) => (
                  <Card key={executor.id} className="bg-muted/30">
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Server className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">
                            {executor.id === "driver" ? "Driver" : `Executor ${executor.id}`}
                          </p>
                          <p className="text-sm text-muted-foreground">{executor.host}</p>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-1.5">
                            <Cpu className="h-4 w-4 text-muted-foreground" />
                            Cores
                          </span>
                          <span className="font-medium">{executor.cores}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-1.5">
                            <HardDrive className="h-4 w-4 text-muted-foreground" />
                            Memory
                          </span>
                          <span className="font-medium">{executor.memory}</span>
                        </div>
                        <Badge variant="outline" className="w-full justify-center">
                          {executor.status}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="storage" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Cached RDDs / DataFrames</CardTitle>
              <CardDescription>In-memory and disk storage for cached data</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockStorage.map((item, index) => (
                  <div key={index} className="p-4 rounded-lg border">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-medium font-mono">{item.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.partitions} partitions • {item.size}
                        </p>
                      </div>
                      <Badge variant="outline">{item.level}</Badge>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Cached</span>
                        <span>{item.cached}</span>
                      </div>
                      <Progress value={parseInt(item.cached)} />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
