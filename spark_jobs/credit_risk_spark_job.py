from pyspark.sql import SparkSession
from pyspark.ml.feature import StringIndexer, OneHotEncoder, VectorAssembler
from pyspark.ml.classification import LogisticRegression
from pyspark.ml import Pipeline
from pyspark.storagelevel import StorageLevel
import time

# 1. Spark Session
spark = SparkSession.builder \
    .appName("CreditRiskEvaluation") \
    .master("local[*]") \
    .getOrCreate()

spark.sparkContext.setLogLevel("WARN")

print("Spark UI running...")

# 2. Load Dataset
df = spark.read.csv(
    "credit_risk_data.csv",
    header=True,
    inferSchema=True
)

# 3. Cache DataFrame (visible in Spark UI → Storage tab)
df = df.persist(StorageLevel.MEMORY_AND_DISK)
df.count()   # action to materialize cache

# 4. Feature Engineering
# Encode categorical column: loan_purpose
purpose_indexer = StringIndexer(
    inputCol="loan_purpose",
    outputCol="loan_purpose_idx"
)

purpose_encoder = OneHotEncoder(
    inputCol="loan_purpose_idx",
    outputCol="loan_purpose_vec"
)

# Combine features
assembler = VectorAssembler(
    inputCols=[
        "person_age",
        "person_income",
        "loan_amnt",
        "loan_int_rate",
        "loan_purpose_vec"
    ],
    outputCol="features"
)

# 5. Logistic Regression Model
lr = LogisticRegression(
    featuresCol="features",
    labelCol="loan_status"
)

# 6. Pipeline
pipeline = Pipeline(stages=[
    purpose_indexer,
    purpose_encoder,
    assembler,
    lr
])

# 7. Train Model (THIS CREATES BIG JOBS IN SPARK UI)
model = pipeline.fit(df)

# 8. Predictions
predictions = model.transform(df)
predictions.select(
    "person_age",
    "loan_purpose",
    "loan_status",
    "prediction",
    "probability"
).show()

print("Model training completed successfully.")

# 9. Keep Spark UI Alive
while True:
    time.sleep(10)
