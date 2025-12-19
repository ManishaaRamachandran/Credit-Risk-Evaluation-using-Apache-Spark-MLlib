import { Activity, ArrowRight, Database, Settings, Cpu, Target } from "lucide-react";

const pipelineStages = [
  {
    stage: 1,
    title: "StringIndexer",
    icon: Database,
    description: "Converts categorical string columns to numerical indices",
    details: [
      "Encodes: home_ownership, loan_intent, loan_grade, default_on_file",
      "Maps each unique category to an integer (0, 1, 2, ...)",
      "Handles unknown categories with 'keep' strategy"
    ],
    example: "RENT → 0, MORTGAGE → 1, OWN → 2"
  },
  {
    stage: 2,
    title: "OneHotEncoder",
    icon: Settings,
    description: "Converts indexed values to binary vectors",
    details: [
      "Creates sparse binary vectors for each category",
      "Prevents model from assuming ordinal relationship",
      "Output: n-1 binary columns (to avoid dummy trap)"
    ],
    example: "0 → [1,0], 1 → [0,1], 2 → [0,0]"
  },
  {
    stage: 3,
    title: "VectorAssembler",
    icon: Cpu,
    description: "Combines all features into a single feature vector",
    details: [
      "Merges numerical features (age, income, etc.)",
      "Appends encoded categorical features",
      "Creates 'features_raw' column as dense vector"
    ],
    example: "[age, income, ..., encoded_cats] → features_raw"
  },
  {
    stage: 4,
    title: "StandardScaler",
    icon: Activity,
    description: "Normalizes features to have zero mean and unit variance",
    details: [
      "Standardizes: (x - mean) / std",
      "Improves model convergence",
      "Output: 'features' column ready for ML"
    ],
    example: "features_raw → features (normalized)"
  },
  {
    stage: 5,
    title: "Classifier",
    icon: Target,
    description: "Trains the classification model on prepared features",
    details: [
      "Logistic Regression: Linear model with sigmoid",
      "Random Forest: Ensemble of decision trees",
      "Outputs: prediction, probability, rawPrediction"
    ],
    example: "features → prediction (0 or 1)"
  }
];

export const PipelineSection = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold flex items-center gap-3">
        <Activity className="w-8 h-8 text-primary" />
        Spark ML Pipeline Explanation
      </h1>

      <div className="bg-card rounded-xl p-6 border border-border">
        <h2 className="text-xl font-semibold mb-4">What is an ML Pipeline?</h2>
        <p className="text-muted-foreground">
          A Spark ML Pipeline chains multiple data processing and ML stages together into a single workflow.
          Each stage either transforms data or fits a model. The pipeline ensures reproducibility and 
          simplifies the code by handling the data flow automatically.
        </p>
      </div>

      {/* Visual Pipeline Flow */}
      <div className="bg-card rounded-xl p-6 border border-border overflow-x-auto">
        <h3 className="font-semibold mb-4">Pipeline Flow</h3>
        <div className="flex items-center gap-2 min-w-max">
          <div className="px-4 py-2 bg-muted rounded-lg text-sm font-medium">Raw CSV</div>
          {pipelineStages.map((stage, index) => (
            <div key={stage.stage} className="flex items-center gap-2">
              <ArrowRight className="w-4 h-4 text-muted-foreground" />
              <div className="px-4 py-2 bg-primary/10 text-primary rounded-lg text-sm font-medium">
                {stage.title}
              </div>
            </div>
          ))}
          <ArrowRight className="w-4 h-4 text-muted-foreground" />
          <div className="px-4 py-2 bg-success/10 text-success rounded-lg text-sm font-medium">Predictions</div>
        </div>
      </div>

      {/* Detailed Stages */}
      <div className="space-y-4">
        {pipelineStages.map((stage) => {
          const Icon = stage.icon;
          return (
            <div key={stage.stage} className="bg-card rounded-xl p-6 border border-border">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-2 py-0.5 bg-muted rounded text-xs font-medium">
                      Stage {stage.stage}
                    </span>
                    <h3 className="text-lg font-semibold">{stage.title}</h3>
                  </div>
                  <p className="text-muted-foreground mb-3">{stage.description}</p>
                  <ul className="space-y-1 text-sm text-muted-foreground mb-3">
                    {stage.details.map((detail, i) => (
                      <li key={i}>• {detail}</li>
                    ))}
                  </ul>
                  <div className="bg-muted/50 rounded-lg p-3">
                    <span className="text-xs text-muted-foreground">Example: </span>
                    <code className="text-sm text-primary">{stage.example}</code>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Code Snippet */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <h3 className="font-semibold mb-4">Pipeline Construction Code</h3>
        <pre className="code-block text-sm">
{`# Build the complete pipeline
pipeline = Pipeline(stages=[
    # Stage 1-4: StringIndexers for categorical columns
    StringIndexer(inputCol="home_ownership", outputCol="home_ownership_idx"),
    StringIndexer(inputCol="loan_intent", outputCol="loan_intent_idx"),
    
    # Stage 5-8: OneHotEncoders
    OneHotEncoder(inputCol="home_ownership_idx", outputCol="home_ownership_vec"),
    OneHotEncoder(inputCol="loan_intent_idx", outputCol="loan_intent_vec"),
    
    # Stage 9: VectorAssembler
    VectorAssembler(inputCols=[...], outputCol="features_raw"),
    
    # Stage 10: StandardScaler
    StandardScaler(inputCol="features_raw", outputCol="features"),
    
    # Stage 11: Classifier
    LogisticRegression(featuresCol="features", labelCol="loan_status")
])

# Fit pipeline to training data
model = pipeline.fit(train_df)

# Transform test data
predictions = model.transform(test_df)`}
        </pre>
      </div>
    </div>
  );
};
