import { CodeBlock } from "../CodeBlock";
import { FileCode, Play, AlertCircle } from "lucide-react";

const pysparkCode = `"""
Credit Risk Evaluation using PySpark MLlib
=========================================
A complete end-to-end ML pipeline for predicting loan default risk.

Author: [Your Name]
Date: 2024
Spark Web UI: http://Manisha:4040
"""

from pyspark.sql import SparkSession
from pyspark.sql.functions import col, when, lit
from pyspark.sql.types import StructType, StructField, StringType, IntegerType, DoubleType
from pyspark.ml.feature import StringIndexer, OneHotEncoder, VectorAssembler, StandardScaler
from pyspark.ml.classification import LogisticRegression, RandomForestClassifier
from pyspark.ml.evaluation import BinaryClassificationEvaluator
from pyspark.ml import Pipeline
from pyspark.storagelevel import StorageLevel
import time

# =============================================================================
# STEP 1: Initialize Spark Session
# =============================================================================
print("=" * 60)
print("CREDIT RISK EVALUATION - PySpark MLlib Project")
print("=" * 60)

# Create Spark session with application name for Spark UI
spark = SparkSession.builder \\
    .appName("CreditRiskEvaluation") \\
    .master("local[*]") \\
    .config("spark.driver.memory", "4g") \\
    .config("spark.sql.shuffle.partitions", "8") \\
    .config("spark.ui.port", "4040") \\
    .getOrCreate()

# Set log level to reduce console noise
spark.sparkContext.setLogLevel("WARN")

print(f"\\nSpark Version: {spark.version}")
print(f"Spark UI available at: http://Manisha:4040")

# =============================================================================
# STEP 2: Define Schema and Load Data
# =============================================================================
print("\\n" + "=" * 60)
print("STEP 2: Loading and Exploring Data")
print("=" * 60)

# Define schema for the credit risk dataset
schema = StructType([
    StructField("loan_id", StringType(), True),
    StructField("person_age", IntegerType(), True),
    StructField("person_income", IntegerType(), True),
    StructField("person_emp_length", DoubleType(), True),
    StructField("person_home_ownership", StringType(), True),
    StructField("loan_intent", StringType(), True),
    StructField("loan_grade", StringType(), True),
    StructField("loan_amnt", IntegerType(), True),
    StructField("loan_int_rate", DoubleType(), True),
    StructField("loan_percent_income", DoubleType(), True),
    StructField("cb_person_default_on_file", StringType(), True),
    StructField("cb_person_cred_hist_length", IntegerType(), True),
    StructField("loan_status", IntegerType(), True)  # Target: 0 = No Default, 1 = Default
])

# Load CSV data
# Note: Replace 'credit_risk_data.csv' with your actual file path
df = spark.read.csv(
    "credit_risk_data.csv",
    header=True,
    schema=schema
)

# Cache the dataframe for performance (visible in Spark UI Storage tab)
df.cache()
df.count()  # Trigger caching

print(f"\\nTotal records loaded: {df.count()}")
print(f"Number of columns: {len(df.columns)}")
print("\\nSchema:")
df.printSchema()

print("\\nSample data (first 5 rows):")
df.show(5, truncate=False)

# =============================================================================
# STEP 3: Data Cleaning and Missing Value Handling
# =============================================================================
print("\\n" + "=" * 60)
print("STEP 3: Data Cleaning")
print("=" * 60)

# Check for missing values
print("\\nMissing values per column:")
for column in df.columns:
    missing_count = df.filter(col(column).isNull()).count()
    if missing_count > 0:
        print(f"  {column}: {missing_count}")

# Handle missing values
# For numerical columns: replace with median
# For categorical columns: replace with mode or 'Unknown'

from pyspark.sql.functions import mean, median

# Calculate median for numerical columns
numerical_cols = ['person_age', 'person_income', 'person_emp_length', 
                  'loan_amnt', 'loan_int_rate', 'loan_percent_income',
                  'cb_person_cred_hist_length']

# Fill missing numerical values with median
for col_name in numerical_cols:
    median_val = df.approxQuantile(col_name, [0.5], 0.01)[0]
    df = df.fillna({col_name: median_val})

# Fill missing categorical values with 'Unknown'
categorical_cols = ['person_home_ownership', 'loan_intent', 'loan_grade', 
                    'cb_person_default_on_file']

for col_name in categorical_cols:
    df = df.fillna({col_name: 'Unknown'})

# Remove outliers (e.g., age > 100 or negative values)
df = df.filter(
    (col("person_age") > 18) & 
    (col("person_age") < 100) &
    (col("person_income") > 0) &
    (col("loan_amnt") > 0)
)

print(f"\\nRecords after cleaning: {df.count()}")

# Cache cleaned data
df_cleaned = df.persist(StorageLevel.MEMORY_AND_DISK)
df_cleaned.count()

# =============================================================================
# STEP 4: Feature Engineering
# =============================================================================
print("\\n" + "=" * 60)
print("STEP 4: Feature Engineering")
print("=" * 60)

# Define categorical columns to encode
cat_columns = ['person_home_ownership', 'loan_intent', 'loan_grade', 
               'cb_person_default_on_file']

# Create StringIndexer for each categorical column
indexers = [
    StringIndexer(
        inputCol=col_name, 
        outputCol=f"{col_name}_indexed",
        handleInvalid="keep"
    ) 
    for col_name in cat_columns
]

# Create OneHotEncoder for indexed columns
encoders = [
    OneHotEncoder(
        inputCol=f"{col_name}_indexed",
        outputCol=f"{col_name}_encoded"
    )
    for col_name in cat_columns
]

# Define numerical features
numerical_features = [
    'person_age', 'person_income', 'person_emp_length',
    'loan_amnt', 'loan_int_rate', 'loan_percent_income',
    'cb_person_cred_hist_length'
]

# Define encoded categorical features
encoded_features = [f"{col}_encoded" for col in cat_columns]

# Combine all features
all_features = numerical_features + encoded_features

# Create VectorAssembler to combine all features into a single vector
assembler = VectorAssembler(
    inputCols=all_features,
    outputCol="features_raw",
    handleInvalid="skip"
)

# Create StandardScaler for feature normalization
scaler = StandardScaler(
    inputCol="features_raw",
    outputCol="features",
    withStd=True,
    withMean=True
)

print("Feature Engineering Pipeline Components:")
print(f"  - StringIndexers: {len(indexers)} categorical columns")
print(f"  - OneHotEncoders: {len(encoders)} categorical columns")
print(f"  - Numerical features: {len(numerical_features)}")
print(f"  - Total feature columns after encoding: {len(all_features)}")

# =============================================================================
# STEP 5: Train-Test Split
# =============================================================================
print("\\n" + "=" * 60)
print("STEP 5: Train-Test Split")
print("=" * 60)

# Split data: 80% training, 20% testing
train_df, test_df = df_cleaned.randomSplit([0.8, 0.2], seed=42)

# Cache train and test sets
train_df = train_df.persist(StorageLevel.MEMORY_AND_DISK)
test_df = test_df.persist(StorageLevel.MEMORY_AND_DISK)

print(f"Training set size: {train_df.count()}")
print(f"Test set size: {test_df.count()}")

# Check class distribution
print("\\nClass distribution in training set:")
train_df.groupBy("loan_status").count().show()

# =============================================================================
# STEP 6: Model Training - Logistic Regression
# =============================================================================
print("\\n" + "=" * 60)
print("STEP 6: Training Logistic Regression Model")
print("=" * 60)

# Create Logistic Regression classifier
lr = LogisticRegression(
    featuresCol="features",
    labelCol="loan_status",
    maxIter=100,
    regParam=0.01,
    elasticNetParam=0.8,
    probabilityCol="probability",
    rawPredictionCol="rawPrediction"
)

# Build the complete pipeline
pipeline_lr = Pipeline(stages=indexers + encoders + [assembler, scaler, lr])

# Train the model
print("Training Logistic Regression model...")
start_time = time.time()
model_lr = pipeline_lr.fit(train_df)
lr_training_time = time.time() - start_time
print(f"Training completed in {lr_training_time:.2f} seconds")

# =============================================================================
# STEP 7: Model Training - Random Forest (Optional)
# =============================================================================
print("\\n" + "=" * 60)
print("STEP 7: Training Random Forest Classifier")
print("=" * 60)

# Create Random Forest classifier
rf = RandomForestClassifier(
    featuresCol="features",
    labelCol="loan_status",
    numTrees=100,
    maxDepth=10,
    seed=42,
    probabilityCol="probability_rf",
    rawPredictionCol="rawPrediction_rf",
    predictionCol="prediction_rf"
)

# Build Random Forest pipeline
pipeline_rf = Pipeline(stages=indexers + encoders + [assembler, scaler, rf])

# Train the model
print("Training Random Forest model...")
start_time = time.time()
model_rf = pipeline_rf.fit(train_df)
rf_training_time = time.time() - start_time
print(f"Training completed in {rf_training_time:.2f} seconds")

# =============================================================================
# STEP 8: Model Evaluation
# =============================================================================
print("\\n" + "=" * 60)
print("STEP 8: Model Evaluation")
print("=" * 60)

# Create evaluator
evaluator = BinaryClassificationEvaluator(
    labelCol="loan_status",
    rawPredictionCol="rawPrediction",
    metricName="areaUnderROC"
)

# Make predictions on test set - Logistic Regression
predictions_lr = model_lr.transform(test_df)
predictions_lr = predictions_lr.persist(StorageLevel.MEMORY_AND_DISK)

# Calculate AUC for Logistic Regression
auc_lr = evaluator.evaluate(predictions_lr)
print(f"\\nLogistic Regression - Area Under ROC (AUC): {auc_lr:.4f}")

# Make predictions on test set - Random Forest
predictions_rf = model_rf.transform(test_df)

# Calculate AUC for Random Forest
evaluator_rf = BinaryClassificationEvaluator(
    labelCol="loan_status",
    rawPredictionCol="rawPrediction_rf",
    metricName="areaUnderROC"
)
auc_rf = evaluator_rf.evaluate(predictions_rf)
print(f"Random Forest - Area Under ROC (AUC): {auc_rf:.4f}")

# =============================================================================
# STEP 9: Generate Final Predictions with Risk Labels
# =============================================================================
print("\\n" + "=" * 60)
print("STEP 9: Final Predictions with Risk Labels")
print("=" * 60)

# Add risk labels based on prediction
# 0 = Low Risk (No Default), 1 = High Risk (Default)
from pyspark.sql.functions import udf
from pyspark.sql.types import StringType, FloatType
from pyspark.ml.linalg import Vectors, VectorUDT

# UDF to extract probability of default (class 1)
@udf(FloatType())
def extract_prob(probability):
    return float(probability[1])

# Add probability and risk label columns
final_predictions = predictions_lr.withColumn(
    "default_probability",
    extract_prob(col("probability"))
).withColumn(
    "risk_label",
    when(col("prediction") == 1, lit("High Risk"))
    .otherwise(lit("Low Risk"))
)

# Select and display final results
print("\\nFinal Prediction Results:")
print("-" * 80)

result_df = final_predictions.select(
    "loan_id",
    "default_probability",
    "prediction",
    "risk_label",
    "loan_status"
).orderBy("loan_id")

# Show results
result_df.show(20, truncate=False)

# Summary statistics
print("\\nPrediction Summary:")
print("-" * 40)
result_df.groupBy("risk_label").count().show()

# =============================================================================
# STEP 10: Save Results
# =============================================================================
print("\\n" + "=" * 60)
print("STEP 10: Saving Results")
print("=" * 60)

# Save predictions to CSV
result_df.coalesce(1).write.csv(
    "credit_risk_predictions",
    header=True,
    mode="overwrite"
)
print("Predictions saved to 'credit_risk_predictions' folder")

# Save the trained model
model_lr.write().overwrite().save("credit_risk_model_lr")
print("Logistic Regression model saved to 'credit_risk_model_lr'")

model_rf.write().overwrite().save("credit_risk_model_rf")
print("Random Forest model saved to 'credit_risk_model_rf'")

# =============================================================================
# STEP 11: Model Summary and Feature Importance
# =============================================================================
print("\\n" + "=" * 60)
print("STEP 11: Model Summary")
print("=" * 60)

# Get Logistic Regression model from pipeline
lr_model = model_lr.stages[-1]
print(f"\\nLogistic Regression Coefficients: {lr_model.coefficients}")
print(f"Intercept: {lr_model.intercept}")

# Get Random Forest feature importance
rf_model = model_rf.stages[-1]
print(f"\\nRandom Forest Feature Importances:")
for i, importance in enumerate(rf_model.featureImportances.toArray()):
    if importance > 0.01:  # Only show significant features
        print(f"  Feature {i}: {importance:.4f}")

# =============================================================================
# KEEP SPARK SESSION ALIVE FOR SPARK UI INSPECTION
# =============================================================================
print("\\n" + "=" * 60)
print("SPARK SESSION ACTIVE")
print("=" * 60)
print("\\nSpark Web UI is available at: http://Manisha:4040")
print("\\nYou can inspect:")
print("  - Jobs: All completed Spark jobs")
print("  - Stages: DAG visualization and task details")
print("  - Storage: Cached DataFrames in memory")
print("  - Executors: Resource utilization")
print("\\nPress Ctrl+C to stop the session...")

# Keep session alive
try:
    while True:
        time.sleep(10)
except KeyboardInterrupt:
    print("\\nStopping Spark session...")
    spark.stop()
    print("Session terminated.")
`;

export const CodeSection = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <FileCode className="w-8 h-8 text-primary" />
          Complete PySpark Source Code
        </h1>
      </div>

      <div className="bg-card rounded-xl p-6 border border-border">
        <div className="flex items-start gap-3 mb-4">
          <AlertCircle className="w-5 h-5 text-accent mt-0.5" />
          <div>
            <h3 className="font-semibold">How to Run</h3>
            <ol className="mt-2 space-y-1 text-sm text-muted-foreground list-decimal list-inside">
              <li>Save the code as <code className="bg-muted px-1 rounded">credit_risk_evaluation.py</code></li>
              <li>Place <code className="bg-muted px-1 rounded">credit_risk_data.csv</code> in the same directory</li>
              <li>Run: <code className="bg-muted px-1 rounded">spark-submit credit_risk_evaluation.py</code></li>
              <li>Open Spark UI at <code className="bg-muted px-1 rounded">http://Manisha:4040</code></li>
            </ol>
          </div>
        </div>
      </div>

      <CodeBlock code={pysparkCode} language="python" title="credit_risk_evaluation.py" />

      <div className="bg-card rounded-xl p-6 border border-border">
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <Play className="w-5 h-5 text-success" />
          Expected Output
        </h3>
        <pre className="code-block text-xs">
{`============================================================
CREDIT RISK EVALUATION - PySpark MLlib Project
============================================================

Spark Version: 3.5.0
Spark UI available at: http://Manisha:4040

============================================================
STEP 8: Model Evaluation
============================================================

Logistic Regression - Area Under ROC (AUC): 0.9234
Random Forest - Area Under ROC (AUC): 0.9456

============================================================
STEP 9: Final Predictions with Risk Labels
============================================================

+--------+-------------------+----------+-----------+-----------+
|loan_id |default_probability|prediction|risk_label |loan_status|
+--------+-------------------+----------+-----------+-----------+
|LOAN001 |0.12               |0         |Low Risk   |0          |
|LOAN002 |0.87               |1         |High Risk  |1          |
|LOAN003 |0.23               |0         |Low Risk   |0          |
+--------+-------------------+----------+-----------+-----------+`}
        </pre>
      </div>
    </div>
  );
};
