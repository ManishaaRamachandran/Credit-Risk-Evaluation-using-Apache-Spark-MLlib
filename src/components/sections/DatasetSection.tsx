import { CodeBlock } from "../CodeBlock";
import { Database, Download, Info } from "lucide-react";

const csvData = `loan_id,person_age,person_income,person_emp_length,person_home_ownership,loan_intent,loan_grade,loan_amnt,loan_int_rate,loan_percent_income,cb_person_default_on_file,cb_person_cred_hist_length,loan_status
LOAN001,25,45000,3.0,RENT,EDUCATION,B,5000,10.99,0.11,N,4,0
LOAN002,32,72000,8.0,MORTGAGE,HOMEIMPROVEMENT,A,15000,7.14,0.21,N,12,0
LOAN003,28,38000,2.0,RENT,MEDICAL,C,8000,13.49,0.21,Y,3,1
LOAN004,45,95000,15.0,OWN,DEBTCONSOLIDATION,A,25000,6.54,0.26,N,20,0
LOAN005,23,32000,1.0,RENT,PERSONAL,D,4000,15.96,0.13,N,2,1
LOAN006,35,58000,6.0,MORTGAGE,VENTURE,B,12000,10.37,0.21,N,8,0
LOAN007,29,42000,4.0,RENT,EDUCATION,C,7000,12.87,0.17,Y,5,1
LOAN008,52,120000,25.0,OWN,HOMEIMPROVEMENT,A,35000,5.42,0.29,N,28,0
LOAN009,27,35000,2.0,RENT,MEDICAL,D,6000,16.02,0.17,Y,3,1
LOAN010,38,68000,10.0,MORTGAGE,DEBTCONSOLIDATION,B,18000,9.63,0.26,N,15,0
LOAN011,24,28000,0.5,RENT,PERSONAL,E,3000,18.49,0.11,Y,1,1
LOAN012,41,85000,12.0,OWN,VENTURE,A,22000,6.91,0.26,N,18,0
LOAN013,30,48000,5.0,RENT,EDUCATION,B,9000,10.65,0.19,N,6,0
LOAN014,26,33000,1.5,RENT,MEDICAL,C,5500,14.08,0.17,Y,2,1
LOAN015,55,135000,30.0,OWN,HOMEIMPROVEMENT,A,40000,5.21,0.30,N,32,0
LOAN016,22,25000,0.0,RENT,PERSONAL,F,2500,20.23,0.10,Y,1,1
LOAN017,34,62000,7.0,MORTGAGE,DEBTCONSOLIDATION,B,14000,9.89,0.23,N,10,0
LOAN018,43,92000,18.0,OWN,VENTURE,A,28000,6.32,0.30,N,22,0
LOAN019,31,52000,6.0,RENT,EDUCATION,B,10000,10.42,0.19,N,7,0
LOAN020,48,105000,20.0,MORTGAGE,HOMEIMPROVEMENT,A,32000,5.87,0.30,N,25,0`;

const schemaExplanation = [
  { column: "loan_id", type: "String", description: "Unique identifier for each loan application" },
  { column: "person_age", type: "Integer", description: "Age of the loan applicant in years" },
  { column: "person_income", type: "Integer", description: "Annual income of the applicant in USD" },
  { column: "person_emp_length", type: "Double", description: "Employment length in years" },
  { column: "person_home_ownership", type: "String", description: "Home ownership status (RENT, MORTGAGE, OWN)" },
  { column: "loan_intent", type: "String", description: "Purpose of the loan (EDUCATION, MEDICAL, etc.)" },
  { column: "loan_grade", type: "String", description: "Loan grade assigned (A-G, A being best)" },
  { column: "loan_amnt", type: "Integer", description: "Loan amount requested in USD" },
  { column: "loan_int_rate", type: "Double", description: "Interest rate of the loan (%)" },
  { column: "loan_percent_income", type: "Double", description: "Loan amount as % of annual income" },
  { column: "cb_person_default_on_file", type: "String", description: "Historical default record (Y/N)" },
  { column: "cb_person_cred_hist_length", type: "Integer", description: "Credit history length in years" },
  { column: "loan_status", type: "Integer", description: "Target variable: 0=No Default, 1=Default" },
];

export const DatasetSection = () => {
  const downloadCSV = () => {
    const blob = new Blob([csvData], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "credit_risk_data.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Database className="w-8 h-8 text-primary" />
          Sample Dataset
        </h1>
        <button
          onClick={downloadCSV}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
        >
          <Download className="w-4 h-4" />
          Download CSV
        </button>
      </div>

      <div className="bg-card rounded-xl p-6 border border-border">
        <div className="flex items-start gap-3 mb-4">
          <Info className="w-5 h-5 text-primary mt-0.5" />
          <div>
            <h3 className="font-semibold">Dataset Information</h3>
            <p className="text-sm text-muted-foreground mt-1">
              This sample dataset contains 20 loan applications with various features for credit risk prediction.
              The <code className="bg-muted px-1 rounded">loan_status</code> column is the target variable.
            </p>
          </div>
        </div>
      </div>

      <CodeBlock code={csvData} language="csv" title="credit_risk_data.csv" />

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="font-semibold">Schema Explanation</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Column Name</th>
                <th>Data Type</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {schemaExplanation.map((row, index) => (
                <tr key={index}>
                  <td className="font-mono text-primary">{row.column}</td>
                  <td className="text-muted-foreground">{row.type}</td>
                  <td>{row.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-card rounded-xl p-6 border border-border">
          <h3 className="font-semibold mb-3">Categorical Features</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between">
              <span className="text-muted-foreground">Home Ownership:</span>
              <span>RENT, MORTGAGE, OWN</span>
            </li>
            <li className="flex justify-between">
              <span className="text-muted-foreground">Loan Intent:</span>
              <span>EDUCATION, MEDICAL, etc.</span>
            </li>
            <li className="flex justify-between">
              <span className="text-muted-foreground">Loan Grade:</span>
              <span>A, B, C, D, E, F, G</span>
            </li>
            <li className="flex justify-between">
              <span className="text-muted-foreground">Default on File:</span>
              <span>Y, N</span>
            </li>
          </ul>
        </div>

        <div className="bg-card rounded-xl p-6 border border-border">
          <h3 className="font-semibold mb-3">Target Distribution</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>No Default (0)</span>
                <span className="text-success">60%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-success w-[60%]" />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Default (1)</span>
                <span className="text-destructive">40%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-destructive w-[40%]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
