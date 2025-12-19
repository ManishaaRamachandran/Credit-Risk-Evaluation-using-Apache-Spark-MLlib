import { Monitor, Layers, HardDrive, Users, GitBranch, Clock } from "lucide-react";

const uiTabs = [
  {
    name: "Jobs",
    icon: Layers,
    description: "Shows all Spark jobs submitted to the cluster",
    details: [
      "Each action (count(), show(), collect()) creates a new job",
      "Job ID, Description, Submitted Time, Duration",
      "Status: Succeeded, Running, or Failed",
      "Click job ID to see stages breakdown"
    ],
    whatToLook: "Look for job duration and number of stages. Long jobs may need optimization."
  },
  {
    name: "Stages",
    icon: GitBranch,
    description: "Detailed view of each stage within a job",
    details: [
      "DAG Visualization - Shows task dependencies",
      "Input/Output data sizes",
      "Shuffle Read/Write metrics",
      "Task timeline and locality levels"
    ],
    whatToLook: "Check the DAG for data skew and shuffle operations. Wide dependencies are expensive."
  },
  {
    name: "Storage",
    icon: HardDrive,
    description: "Displays cached RDDs and DataFrames",
    details: [
      "Shows all persisted data in memory/disk",
      "Memory used vs total available",
      "Fraction cached percentage",
      "Storage level (MEMORY_ONLY, MEMORY_AND_DISK, etc.)"
    ],
    whatToLook: "Verify your cached DataFrames appear here. Green bars indicate memory usage."
  },
  {
    name: "Executors",
    icon: Users,
    description: "Resource utilization across all executors",
    details: [
      "Active Tasks count",
      "Memory Used / Total Memory",
      "Disk Used / Total Disk",
      "GC Time and Shuffle data"
    ],
    whatToLook: "Monitor memory usage. High GC time indicates memory pressure."
  }
];

export const SparkUISection = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold flex items-center gap-3">
        <Monitor className="w-8 h-8 text-primary" />
        Spark Web UI Explanation
      </h1>

      <div className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl p-6 border border-border">
        <div className="flex items-center gap-3 mb-4">
          <Clock className="w-5 h-5 text-primary" />
          <span className="font-semibold">Spark UI URL</span>
        </div>
        <a 
          href="http://Manisha:4040" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-2xl font-mono text-primary hover:underline"
        >
          http://Manisha:4040
        </a>
        <p className="text-sm text-muted-foreground mt-2">
          The Spark UI is available while the SparkSession is active. Keep the script running to inspect.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {uiTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <div key={tab.name} className="bg-card rounded-xl p-6 border border-border">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold">{tab.name} Tab</h3>
              </div>
              <p className="text-muted-foreground text-sm mb-4">{tab.description}</p>
              <ul className="space-y-1 text-sm mb-4">
                {tab.details.map((detail, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
              <div className="bg-accent/10 rounded-lg p-3">
                <span className="text-xs font-medium text-accent">What to look for: </span>
                <span className="text-sm">{tab.whatToLook}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* DAG Explanation */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <h3 className="text-lg font-semibold mb-4">Understanding the DAG Visualization</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="font-medium mb-2">Narrow Transformations</h4>
            <p className="text-sm text-muted-foreground">
              map(), filter(), union() - Data stays on same partition. Shown as single stage.
            </p>
          </div>
          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="font-medium mb-2">Wide Transformations</h4>
            <p className="text-sm text-muted-foreground">
              groupBy(), join(), reduceByKey() - Requires shuffle across partitions. Creates new stage.
            </p>
          </div>
          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="font-medium mb-2">Actions</h4>
            <p className="text-sm text-muted-foreground">
              count(), show(), collect() - Triggers job execution. Each action = one job.
            </p>
          </div>
        </div>
      </div>

      {/* What You'll See */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <h3 className="text-lg font-semibold mb-4">Expected Spark Jobs in This Project</h3>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Job ID</th>
                <th>Description</th>
                <th>Stages</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>0</td>
                <td>csv at credit_risk_data.csv</td>
                <td>1</td>
                <td>Load CSV file</td>
              </tr>
              <tr>
                <td>1</td>
                <td>count at DataFrame</td>
                <td>1</td>
                <td>Trigger caching</td>
              </tr>
              <tr>
                <td>2</td>
                <td>show at DataFrame</td>
                <td>1</td>
                <td>Display sample data</td>
              </tr>
              <tr>
                <td>3</td>
                <td>fit at Pipeline</td>
                <td>3-5</td>
                <td>Train ML model</td>
              </tr>
              <tr>
                <td>4</td>
                <td>transform at Pipeline</td>
                <td>2</td>
                <td>Make predictions</td>
              </tr>
              <tr>
                <td>5</td>
                <td>evaluate at BinaryClassificationEvaluator</td>
                <td>2</td>
                <td>Calculate AUC</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Caching Visibility */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <h3 className="text-lg font-semibold mb-4">Storage Tab - Cached DataFrames</h3>
        <p className="text-muted-foreground mb-4">
          The following DataFrames are cached using <code className="bg-muted px-1 rounded">persist()</code> 
          and will be visible in the Storage tab:
        </p>
        <div className="space-y-3">
          {[
            { name: "df (raw data)", level: "MEMORY_AND_DISK", size: "~1 MB" },
            { name: "df_cleaned", level: "MEMORY_AND_DISK", size: "~800 KB" },
            { name: "train_df", level: "MEMORY_AND_DISK", size: "~640 KB" },
            { name: "test_df", level: "MEMORY_AND_DISK", size: "~160 KB" },
            { name: "predictions_lr", level: "MEMORY_AND_DISK", size: "~200 KB" },
          ].map((item, i) => (
            <div key={i} className="flex items-center justify-between bg-muted/50 rounded-lg p-3">
              <span className="font-mono text-sm">{item.name}</span>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-muted-foreground">{item.level}</span>
                <span className="text-primary">{item.size}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
