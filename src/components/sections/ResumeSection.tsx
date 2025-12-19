import { User, Copy, Check, Briefcase, GraduationCap } from "lucide-react";
import { useState } from "react";

const resumeDescriptions = {
  detailed: `Credit Risk Evaluation System using Apache Spark MLlib
• Developed an end-to-end machine learning pipeline for predicting loan default risk using PySpark
• Implemented data preprocessing including missing value imputation, outlier removal, and feature scaling
• Engineered features using StringIndexer, OneHotEncoder, and VectorAssembler for categorical/numerical data
• Trained and compared Logistic Regression and Random Forest classifiers achieving AUC-ROC of 0.94
• Optimized Spark performance using DataFrame caching and monitored jobs via Spark Web UI
• Generated risk classifications with probability scores for banking risk analysis applications
Technologies: Apache Spark, PySpark, Spark MLlib, Python, Pandas`,

  concise: `Credit Risk Evaluation | PySpark, Spark MLlib
Built ML pipeline for loan default prediction achieving 0.94 AUC-ROC. Implemented feature engineering with StringIndexer/OneHotEncoder, trained Logistic Regression & Random Forest models, and optimized Spark performance with caching.`,

  bullet: `• Engineered credit risk ML pipeline using PySpark MLlib for loan default prediction
• Achieved 0.94 AUC-ROC with Logistic Regression and Random Forest classifiers
• Implemented feature engineering: StringIndexer, OneHotEncoder, VectorAssembler, StandardScaler
• Optimized Spark jobs using DataFrame caching, monitored via Spark Web UI (Jobs, DAG, Storage)
• Processed CSV data with missing value handling and outlier removal for clean training data`,

  skills: [
    "Apache Spark",
    "PySpark",
    "Spark MLlib",
    "Machine Learning",
    "Feature Engineering",
    "Logistic Regression",
    "Random Forest",
    "Data Preprocessing",
    "Python",
    "Big Data Analytics"
  ]
};

export const ResumeSection = () => {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyToClipboard = async (text: string, field: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold flex items-center gap-3">
        <User className="w-8 h-8 text-primary" />
        Resume-Ready Description
      </h1>

      <div className="bg-card rounded-xl p-6 border border-border">
        <p className="text-muted-foreground">
          Use these pre-written descriptions for your resume, LinkedIn profile, or portfolio.
          Click the copy button to copy the text.
        </p>
      </div>

      {/* Detailed Description */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Briefcase className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">Detailed Description (Resume)</h3>
          </div>
          <button
            onClick={() => copyToClipboard(resumeDescriptions.detailed, 'detailed')}
            className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
          >
            {copiedField === 'detailed' ? (
              <>
                <Check className="w-4 h-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy
              </>
            )}
          </button>
        </div>
        <div className="p-6">
          <pre className="whitespace-pre-wrap text-sm text-muted-foreground font-sans">
            {resumeDescriptions.detailed}
          </pre>
        </div>
      </div>

      {/* Concise Description */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GraduationCap className="w-5 h-5 text-secondary" />
            <h3 className="font-semibold">One-Liner (LinkedIn/Portfolio)</h3>
          </div>
          <button
            onClick={() => copyToClipboard(resumeDescriptions.concise, 'concise')}
            className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg bg-secondary/10 text-secondary hover:bg-secondary/20 transition-colors"
          >
            {copiedField === 'concise' ? (
              <>
                <Check className="w-4 h-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy
              </>
            )}
          </button>
        </div>
        <div className="p-6">
          <p className="text-sm text-muted-foreground">
            {resumeDescriptions.concise}
          </p>
        </div>
      </div>

      {/* Bullet Points */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold">Bullet Points (ATS-Friendly)</h3>
          <button
            onClick={() => copyToClipboard(resumeDescriptions.bullet, 'bullet')}
            className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg bg-muted text-muted-foreground hover:bg-muted/80 transition-colors"
          >
            {copiedField === 'bullet' ? (
              <>
                <Check className="w-4 h-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy
              </>
            )}
          </button>
        </div>
        <div className="p-6">
          <pre className="whitespace-pre-wrap text-sm text-muted-foreground font-sans">
            {resumeDescriptions.bullet}
          </pre>
        </div>
      </div>

      {/* Skills */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <h3 className="font-semibold mb-4">Related Skills (Add to Skills Section)</h3>
        <div className="flex flex-wrap gap-2">
          {resumeDescriptions.skills.map((skill, index) => (
            <span
              key={index}
              className="px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm cursor-pointer hover:bg-primary/20 transition-colors"
              onClick={() => copyToClipboard(skill, `skill-${index}`)}
            >
              {copiedField === `skill-${index}` ? '✓ Copied' : skill}
            </span>
          ))}
        </div>
      </div>

      {/* Interview Tips */}
      <div className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-xl p-6 border border-accent/20">
        <h3 className="font-semibold mb-4 text-accent">Interview Talking Points</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>• <strong>Why Spark?</strong> "Chose Spark for its distributed computing capabilities and in-memory processing, essential for handling large-scale banking data."</li>
          <li>• <strong>Model Choice:</strong> "Started with Logistic Regression as a baseline due to its interpretability, then compared with Random Forest for non-linear patterns."</li>
          <li>• <strong>Feature Engineering:</strong> "Implemented a complete pipeline with encoding for categorical variables and scaling for numerical features to ensure optimal model performance."</li>
          <li>• <strong>Business Impact:</strong> "The model helps banks automate credit decisions, reducing manual review time and identifying high-risk applicants early."</li>
        </ul>
      </div>
    </div>
  );
};
