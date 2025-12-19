import { 
  Target, Database, Cpu, BarChart3, Shield, 
  CheckCircle2, ArrowRight 
} from "lucide-react";

export const OverviewSection = () => {
  const features = [
    { icon: Database, title: "Data Processing", desc: "Load & clean CSV data with Spark DataFrames" },
    { icon: Cpu, title: "Feature Engineering", desc: "StringIndexer, OneHotEncoder, VectorAssembler" },
    { icon: Target, title: "ML Training", desc: "Logistic Regression & Random Forest classifiers" },
    { icon: BarChart3, title: "Model Evaluation", desc: "AUC-ROC metrics for performance assessment" },
    { icon: Shield, title: "Risk Classification", desc: "Low/High risk labels with probability scores" },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10 p-8 border border-border">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <Cpu className="w-4 h-4" />
            Apache Spark MLlib
          </div>
          <h1 className="text-4xl font-bold mb-4">
            Credit Risk Evaluation
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mb-6">
            A complete end-to-end machine learning project using PySpark to predict loan default risk 
            for banking risk analysis applications.
          </p>
          <div className="flex flex-wrap gap-3">
            <span className="px-3 py-1 rounded-full bg-primary text-primary-foreground text-sm">PySpark</span>
            <span className="px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-sm">Spark MLlib</span>
            <span className="px-3 py-1 rounded-full bg-accent text-accent-foreground text-sm">Logistic Regression</span>
          </div>
        </div>
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute -left-10 -bottom-10 w-48 h-48 bg-secondary/5 rounded-full blur-3xl" />
      </div>

      {/* Problem Statement */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-card rounded-xl p-6 border border-border">
          <h2 className="section-header">
            <Target className="w-6 h-6 text-primary" />
            Problem Statement
          </h2>
          <p className="text-muted-foreground">
            Predict whether a loan applicant will default using historical data. 
            The model classifies applicants as "Low Risk" or "High Risk" with an associated probability score.
          </p>
        </div>

        <div className="bg-card rounded-xl p-6 border border-border">
          <h2 className="section-header">
            <BarChart3 className="w-6 h-6 text-secondary" />
            Use Case
          </h2>
          <p className="text-muted-foreground">
            Banking Risk Analysis - Help financial institutions make informed lending decisions 
            by automating credit risk assessment using machine learning.
          </p>
        </div>
      </div>

      {/* Features Grid */}
      <div className="bg-card rounded-xl p-6 border border-border">
        <h2 className="section-header mb-6">
          <CheckCircle2 className="w-6 h-6 text-success" />
          Project Components
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
              >
                <Icon className="w-8 h-8 text-primary mb-3" />
                <h3 className="font-medium mb-1">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Input/Output */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-card rounded-xl p-6 border border-border">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <ArrowRight className="w-5 h-5 text-primary" />
            Input Format
          </h3>
          <p className="text-muted-foreground text-sm">
            CSV file containing loan applicant details including:
          </p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            <li>• Loan ID, Age, Income, Employment Length</li>
            <li>• Home Ownership, Loan Amount, Interest Rate</li>
            <li>• Credit History Length, Intent, Grade</li>
          </ul>
        </div>

        <div className="bg-card rounded-xl p-6 border border-border">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <ArrowRight className="w-5 h-5 text-secondary" />
            Expected Output
          </h3>
          <p className="text-muted-foreground text-sm">
            For each applicant:
          </p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            <li>• Loan ID identifier</li>
            <li>• Probability score (0.0 - 1.0)</li>
            <li>• Prediction (0 or 1)</li>
            <li>• Risk Label ("Low Risk" / "High Risk")</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
