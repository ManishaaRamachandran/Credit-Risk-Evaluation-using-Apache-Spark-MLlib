import { HelpCircle, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

const vivaQuestions = [
  {
    category: "Spark Fundamentals",
    questions: [
      {
        q: "What is Apache Spark and how is it different from Hadoop MapReduce?",
        a: "Apache Spark is a distributed computing framework for big data processing. Unlike Hadoop MapReduce which writes intermediate results to disk, Spark keeps data in-memory (RDDs), making it up to 100x faster. Spark also provides a unified API for batch processing, streaming, ML, and graph processing."
      },
      {
        q: "Explain the concept of RDD in Spark.",
        a: "RDD (Resilient Distributed Dataset) is Spark's fundamental data structure. It's an immutable, fault-tolerant collection of objects partitioned across cluster nodes. RDDs support two types of operations: transformations (lazy, create new RDD) and actions (trigger computation, return results)."
      },
      {
        q: "What is the difference between transformations and actions in Spark?",
        a: "Transformations are lazy operations that create a new RDD from an existing one (map, filter, join). They don't execute immediately but build a DAG. Actions trigger actual computation and return results to the driver (count, collect, show). Each action creates a new Spark job."
      },
      {
        q: "Why do we use DataFrame instead of RDD in this project?",
        a: "DataFrames provide a higher-level API with schema information, enabling Spark's Catalyst optimizer to generate efficient execution plans. They support SQL-like operations and integrate better with Spark MLlib. DataFrames are generally 2-10x faster than RDD operations."
      }
    ]
  },
  {
    category: "ML Pipeline",
    questions: [
      {
        q: "What is a Spark ML Pipeline and why is it useful?",
        a: "A Pipeline chains multiple data processing stages (Transformers and Estimators) into a single workflow. It simplifies code, ensures reproducibility, and makes it easy to save/load the entire model. When fit() is called, the Pipeline trains all estimators sequentially."
      },
      {
        q: "Explain StringIndexer and OneHotEncoder.",
        a: "StringIndexer converts categorical string values to numerical indices (e.g., 'RENT'→0, 'OWN'→1). OneHotEncoder then converts these indices to binary vectors (e.g., 0→[1,0], 1→[0,1]). This encoding prevents the model from assuming ordinal relationships between categories."
      },
      {
        q: "What is VectorAssembler and why is it necessary?",
        a: "VectorAssembler combines multiple feature columns into a single vector column required by Spark ML algorithms. It takes a list of column names and outputs a single 'features' column containing a dense or sparse vector of all input values."
      },
      {
        q: "Why do we scale features using StandardScaler?",
        a: "StandardScaler normalizes features to have zero mean and unit variance. This is important for algorithms like Logistic Regression that use gradient descent, as features with different scales can cause slow convergence or poor model performance."
      }
    ]
  },
  {
    category: "Model & Evaluation",
    questions: [
      {
        q: "Why did you choose Logistic Regression for this classification task?",
        a: "Logistic Regression is a simple, interpretable model suitable for binary classification. It provides probability scores, works well with regularization to prevent overfitting, and serves as a good baseline. It's also computationally efficient for large datasets."
      },
      {
        q: "What is AUC-ROC and why is it used for evaluation?",
        a: "AUC (Area Under ROC Curve) measures the model's ability to distinguish between classes across all probability thresholds. It ranges from 0.5 (random) to 1.0 (perfect). AUC is preferred over accuracy for imbalanced datasets because it's threshold-independent."
      },
      {
        q: "How does Random Forest differ from Logistic Regression?",
        a: "Random Forest is an ensemble of decision trees that can capture non-linear relationships and feature interactions. It's less prone to overfitting and handles missing values better. However, it's less interpretable and computationally more expensive than Logistic Regression."
      },
      {
        q: "How would you handle class imbalance in credit risk data?",
        a: "Methods include: (1) Resampling - oversample minority class or undersample majority class, (2) Class weights - set higher weights for minority class in the model, (3) SMOTE - generate synthetic samples, (4) Use AUC/F1-score instead of accuracy for evaluation."
      }
    ]
  },
  {
    category: "Spark Optimization",
    questions: [
      {
        q: "What is caching/persistence in Spark and when should you use it?",
        a: "Caching stores RDD/DataFrame in memory (or disk) to avoid recomputation. Use it when data is accessed multiple times (e.g., training data used in iterations, data used for multiple actions). In this project, we cache the cleaned data and training set."
      },
      {
        q: "Explain the Spark Web UI and what information it provides.",
        a: "Spark Web UI (default port 4040) shows: Jobs tab - all submitted jobs with status; Stages tab - DAG visualization and task details; Storage tab - cached data; Executors tab - resource utilization. It helps monitor performance and debug issues."
      },
      {
        q: "What is a DAG in Spark?",
        a: "DAG (Directed Acyclic Graph) represents the logical execution plan of transformations. Spark builds a DAG of stages where each stage contains tasks that can run in parallel. The DAG optimizer combines and reorders operations for efficiency."
      },
      {
        q: "How do you handle data skew in Spark?",
        a: "Data skew occurs when partitions have uneven data distribution. Solutions: (1) Salting - add random prefix to keys, (2) Broadcast join for small tables, (3) Repartition data evenly, (4) Use adaptive query execution (AQE) in Spark 3.0+."
      }
    ]
  },
  {
    category: "Project Specific",
    questions: [
      {
        q: "What features are most important for predicting loan default?",
        a: "Based on model analysis: loan interest rate, loan grade, historical default record, loan-to-income ratio, and employment length are key predictors. Higher interest rates and lower grades correlate with higher default risk."
      },
      {
        q: "How would you deploy this model in production?",
        a: "Options include: (1) Save model with MLlib and load in Spark Streaming for batch predictions, (2) Export to PMML/ONNX for non-Spark environments, (3) Wrap in REST API using Flask/FastAPI, (4) Use MLflow for model versioning and deployment."
      },
      {
        q: "What improvements would you make to this project?",
        a: "Improvements: (1) Hyperparameter tuning with CrossValidator, (2) Add more features like credit score, (3) Try gradient boosting models, (4) Implement model monitoring for drift, (5) Add SHAP explanations for interpretability."
      }
    ]
  }
];

export const VivaSection = () => {
  const [openCategories, setOpenCategories] = useState<string[]>(["Spark Fundamentals"]);
  const [openQuestions, setOpenQuestions] = useState<string[]>([]);

  const toggleCategory = (category: string) => {
    setOpenCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const toggleQuestion = (question: string) => {
    setOpenQuestions(prev =>
      prev.includes(question)
        ? prev.filter(q => q !== question)
        : [...prev, question]
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold flex items-center gap-3">
        <HelpCircle className="w-8 h-8 text-primary" />
        Viva Questions & Answers
      </h1>

      <div className="bg-card rounded-xl p-6 border border-border">
        <p className="text-muted-foreground">
          Prepare for your project viva with these commonly asked questions covering Spark fundamentals,
          ML pipeline concepts, model evaluation, and optimization techniques.
        </p>
      </div>

      <div className="space-y-4">
        {vivaQuestions.map((category) => (
          <div key={category.category} className="bg-card rounded-xl border border-border overflow-hidden">
            <button
              onClick={() => toggleCategory(category.category)}
              className="w-full px-6 py-4 flex items-center justify-between hover:bg-muted/50 transition-colors"
            >
              <span className="font-semibold">{category.category}</span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {category.questions.length} questions
                </span>
                {openCategories.includes(category.category) ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </div>
            </button>

            {openCategories.includes(category.category) && (
              <div className="border-t border-border">
                {category.questions.map((qa, index) => (
                  <div key={index} className="border-b border-border last:border-b-0">
                    <button
                      onClick={() => toggleQuestion(qa.q)}
                      className="w-full px-6 py-4 text-left flex items-start justify-between hover:bg-muted/30 transition-colors"
                    >
                      <span className="font-medium text-sm pr-4">
                        Q{index + 1}: {qa.q}
                      </span>
                      {openQuestions.includes(qa.q) ? (
                        <ChevronUp className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <ChevronDown className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                    </button>
                    {openQuestions.includes(qa.q) && (
                      <div className="px-6 pb-4">
                        <div className="bg-success/5 border border-success/20 rounded-lg p-4">
                          <span className="text-xs font-medium text-success block mb-2">Answer:</span>
                          <p className="text-sm text-muted-foreground">{qa.a}</p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
