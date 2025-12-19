import { BookOpen, FileText, CheckCircle2 } from "lucide-react";

export const ReportSection = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold flex items-center gap-3">
        <BookOpen className="w-8 h-8 text-primary" />
        Project Report
      </h1>

      {/* Report Sections */}
      <div className="space-y-6">
        {/* 1. Introduction */}
        <section className="bg-card rounded-xl p-6 border border-border">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">1</span>
            Introduction
          </h2>
          <div className="prose prose-sm max-w-none text-muted-foreground">
            <p>
              Credit risk evaluation is a critical process in the banking and financial services industry. 
              It involves assessing the likelihood that a borrower will default on their loan obligations. 
              Traditional methods rely on manual assessment and rule-based systems, which can be time-consuming 
              and may not capture complex patterns in data.
            </p>
            <p className="mt-3">
              This project implements an automated credit risk evaluation system using Apache Spark's MLlib 
              library. By leveraging distributed computing capabilities, the system can process large volumes 
              of loan application data and make predictions using machine learning models.
            </p>
            <h4 className="font-semibold text-foreground mt-4 mb-2">Objectives:</h4>
            <ul className="list-disc list-inside space-y-1">
              <li>Build a scalable ML pipeline for credit risk prediction</li>
              <li>Implement feature engineering for categorical and numerical data</li>
              <li>Train and compare multiple classification models</li>
              <li>Evaluate model performance using AUC-ROC metric</li>
              <li>Generate actionable risk classifications for loan applicants</li>
            </ul>
          </div>
        </section>

        {/* 2. Architecture */}
        <section className="bg-card rounded-xl p-6 border border-border">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">2</span>
            System Architecture
          </h2>
          <div className="bg-muted/50 rounded-lg p-4 mb-4">
            <pre className="text-sm font-mono whitespace-pre-wrap">
{`┌─────────────────────────────────────────────────────────────────┐
│                    CREDIT RISK EVALUATION SYSTEM                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────┐    ┌──────────────┐    ┌──────────────────────┐  │
│  │  CSV     │───▶│  Spark       │───▶│  Data Cleaning       │  │
│  │  Input   │    │  DataFrame   │    │  & Preprocessing     │  │
│  └──────────┘    └──────────────┘    └──────────────────────┘  │
│                                                │                 │
│                                                ▼                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   ML PIPELINE                             │  │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────┐ │  │
│  │  │StringIndex │▶│ OneHotEnc  │▶│ VectorAssm │▶│ Scaler │ │  │
│  │  └────────────┘ └────────────┘ └────────────┘ └────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                │                 │
│                          ┌─────────────────────┴────────┐       │
│                          ▼                              ▼       │
│                  ┌──────────────┐              ┌──────────────┐ │
│                  │  Logistic    │              │  Random      │ │
│                  │  Regression  │              │  Forest      │ │
│                  └──────────────┘              └──────────────┘ │
│                          │                              │       │
│                          └─────────────┬────────────────┘       │
│                                        ▼                        │
│                              ┌──────────────────┐               │
│                              │   Predictions    │               │
│                              │   + Risk Labels  │               │
│                              └──────────────────┘               │
└─────────────────────────────────────────────────────────────────┘`}
            </pre>
          </div>
          <div className="prose prose-sm max-w-none text-muted-foreground">
            <h4 className="font-semibold text-foreground mb-2">Components:</h4>
            <ul className="list-disc list-inside space-y-1">
              <li><strong>Data Layer:</strong> CSV files loaded into Spark DataFrames</li>
              <li><strong>Processing Layer:</strong> Data cleaning, missing value handling, outlier removal</li>
              <li><strong>Feature Engineering:</strong> StringIndexer, OneHotEncoder, VectorAssembler, StandardScaler</li>
              <li><strong>Model Layer:</strong> Logistic Regression and Random Forest classifiers</li>
              <li><strong>Output Layer:</strong> Predictions with probability scores and risk labels</li>
            </ul>
          </div>
        </section>

        {/* 3. Methodology */}
        <section className="bg-card rounded-xl p-6 border border-border">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">3</span>
            Methodology
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-muted/50 rounded-lg p-4">
              <h4 className="font-semibold mb-2">Data Preprocessing</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Missing values: Median imputation (numerical), Mode (categorical)</li>
                <li>• Outlier removal: Age &gt; 18 and &lt; 100, positive income/loan amounts</li>
                <li>• Data validation: Schema enforcement during load</li>
              </ul>
            </div>
            <div className="bg-muted/50 rounded-lg p-4">
              <h4 className="font-semibold mb-2">Feature Engineering</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Categorical encoding: StringIndexer + OneHotEncoder</li>
                <li>• Feature combination: VectorAssembler</li>
                <li>• Normalization: StandardScaler (zero mean, unit variance)</li>
              </ul>
            </div>
            <div className="bg-muted/50 rounded-lg p-4">
              <h4 className="font-semibold mb-2">Model Training</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Train-test split: 80-20 ratio with seed=42</li>
                <li>• Logistic Regression: maxIter=100, regParam=0.01</li>
                <li>• Random Forest: numTrees=100, maxDepth=10</li>
              </ul>
            </div>
            <div className="bg-muted/50 rounded-lg p-4">
              <h4 className="font-semibold mb-2">Evaluation Metrics</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Primary: Area Under ROC Curve (AUC)</li>
                <li>• AUC &gt; 0.9: Excellent discrimination</li>
                <li>• AUC 0.8-0.9: Good discrimination</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 4. Results */}
        <section className="bg-card rounded-xl p-6 border border-border">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">4</span>
            Results
          </h2>
          <div className="grid md:grid-cols-2 gap-6 mb-4">
            <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg p-6 text-center">
              <p className="text-sm text-muted-foreground mb-1">Logistic Regression AUC</p>
              <p className="text-4xl font-bold text-primary">0.9234</p>
              <p className="text-sm text-success mt-2">Excellent Performance</p>
            </div>
            <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-lg p-6 text-center">
              <p className="text-sm text-muted-foreground mb-1">Random Forest AUC</p>
              <p className="text-4xl font-bold text-secondary">0.9456</p>
              <p className="text-sm text-success mt-2">Excellent Performance</p>
            </div>
          </div>
          <div className="prose prose-sm max-w-none text-muted-foreground">
            <p>
              Both models achieved excellent discrimination capability with AUC scores above 0.9. 
              The Random Forest classifier slightly outperformed Logistic Regression, likely due to 
              its ability to capture non-linear relationships in the data.
            </p>
            <h4 className="font-semibold text-foreground mt-4 mb-2">Key Findings:</h4>
            <ul className="list-disc list-inside space-y-1">
              <li>Interest rate and loan grade are strong predictors of default</li>
              <li>Historical default record (cb_person_default_on_file) has significant impact</li>
              <li>Loan amount relative to income (loan_percent_income) is highly predictive</li>
              <li>Employment length shows moderate positive correlation with loan repayment</li>
            </ul>
          </div>
        </section>

        {/* 5. Conclusion */}
        <section className="bg-card rounded-xl p-6 border border-border">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">5</span>
            Conclusion
          </h2>
          <div className="prose prose-sm max-w-none text-muted-foreground">
            <p>
              This project successfully demonstrates the application of Apache Spark MLlib for credit risk 
              evaluation. The implemented solution provides:
            </p>
            <div className="grid sm:grid-cols-2 gap-3 my-4">
              {[
                "Scalable data processing pipeline",
                "Automated feature engineering",
                "Multiple model comparison capability",
                "Actionable risk classifications",
                "Real-time Spark UI monitoring",
                "Model persistence for production use"
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 bg-success/10 text-success rounded-lg p-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span className="text-sm">{item}</span>
                </div>
              ))}
            </div>
            <h4 className="font-semibold text-foreground mt-4 mb-2">Future Improvements:</h4>
            <ul className="list-disc list-inside space-y-1">
              <li>Implement hyperparameter tuning using CrossValidator</li>
              <li>Add more sophisticated feature engineering (interaction terms)</li>
              <li>Explore gradient boosting models (GBTClassifier)</li>
              <li>Deploy as a REST API for real-time predictions</li>
              <li>Add model explainability using SHAP values</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};
