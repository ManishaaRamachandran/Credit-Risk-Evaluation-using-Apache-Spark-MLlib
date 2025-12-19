import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Upload, Download, FileText, Loader2, CheckCircle2, Play, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface BatchResult {
  id: string;
  name: string;
  creditScore: number;
  income: number;
  loanAmount: number;
  probability: number;
  risk: string;
}

interface CSVRow {
  applicant_id?: string;
  credit_score?: string;
  income?: string;
  loan_amount?: string;
  loan_term?: string;
  employment_length?: string;
  debt_to_income?: string;
  default_history?: string;
  loan_purpose?: string;
  [key: string]: string | undefined;
}

// Risk calculation based on CSV data
const calculateRisk = (row: CSVRow): { probability: number; risk: string } => {
  const creditScore = parseInt(row.credit_score || "0");
  const debtToIncome = parseFloat(row.debt_to_income || "0");
  const defaultHistory = row.default_history?.toLowerCase() === "yes" || row.default_history === "1";
  const income = parseFloat(row.income || "0");
  const loanAmount = parseFloat(row.loan_amount || "0");
  
  let riskScore = 0;
  
  // Credit score impact (0-40 points)
  if (creditScore < 550) riskScore += 40;
  else if (creditScore < 650) riskScore += 30;
  else if (creditScore < 700) riskScore += 20;
  else if (creditScore < 750) riskScore += 10;
  else riskScore += 5;
  
  // Debt to income impact (0-25 points)
  if (debtToIncome > 0.5) riskScore += 25;
  else if (debtToIncome > 0.4) riskScore += 20;
  else if (debtToIncome > 0.3) riskScore += 15;
  else if (debtToIncome > 0.2) riskScore += 10;
  else riskScore += 5;
  
  // Default history impact (0-25 points)
  if (defaultHistory) riskScore += 25;
  
  // Loan to income ratio (0-10 points)
  const loanToIncome = income > 0 ? loanAmount / income : 1;
  if (loanToIncome > 5) riskScore += 10;
  else if (loanToIncome > 3) riskScore += 7;
  else if (loanToIncome > 2) riskScore += 5;
  else riskScore += 2;
  
  const probability = Math.min(Math.max(riskScore, 1), 99);
  const risk = probability < 25 ? "Low" : probability < 50 ? "Medium" : "High";
  
  return { probability, risk };
};

const parseCSV = (text: string): CSVRow[] => {
  const lines = text.trim().split("\n");
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/\s+/g, "_"));
  
  return lines.slice(1).map(line => {
    const values = line.split(",").map(v => v.trim());
    const row: CSVRow = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || "";
    });
    return row;
  }).filter(row => Object.values(row).some(v => v !== ""));
};

export const BatchProcessing = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<BatchResult[]>([]);
  const [fileUploaded, setFileUploaded] = useState(false);
  const [fileName, setFileName] = useState("");
  const [recordCount, setRecordCount] = useState(0);
  const [csvData, setCsvData] = useState<CSVRow[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.name.endsWith('.csv')) {
        toast({
          title: "Invalid File",
          description: "Please select a CSV file",
          variant: "destructive"
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const parsedData = parseCSV(text);
        
        if (parsedData.length === 0) {
          toast({
            title: "Empty or Invalid CSV",
            description: "The CSV file has no valid data rows",
            variant: "destructive"
          });
          return;
        }

        setCsvData(parsedData);
        setFileName(file.name);
        setRecordCount(parsedData.length);
        setFileUploaded(true);
        setResults([]);
        
        toast({
          title: "File Uploaded",
          description: `${file.name} loaded with ${parsedData.length} records`
        });
      };
      
      reader.onerror = () => {
        toast({
          title: "Error Reading File",
          description: "Failed to read the CSV file",
          variant: "destructive"
        });
      };
      
      reader.readAsText(file);
    }
  };

  const handleProcess = async () => {
    if (csvData.length === 0) return;
    
    setIsProcessing(true);
    setProgress(0);
    setResults([]);

    const processedResults: BatchResult[] = [];
    const totalRecords = csvData.length;

    for (let i = 0; i < totalRecords; i++) {
      const row = csvData[i];
      const { probability, risk } = calculateRisk(row);
      
      processedResults.push({
        id: row.applicant_id || `APP-${String(i + 1).padStart(3, "0")}`,
        name: row.name || `Applicant ${i + 1}`,
        creditScore: parseInt(row.credit_score || "0"),
        income: parseFloat(row.income || "0"),
        loanAmount: parseFloat(row.loan_amount || "0"),
        probability,
        risk
      });

      // Update progress
      const currentProgress = ((i + 1) / totalRecords) * 100;
      setProgress(currentProgress);
      
      // Small delay for visual feedback
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    setResults(processedResults);
    setIsProcessing(false);
    
    const highRiskCount = processedResults.filter(r => r.risk === "High").length;
    const lowRiskCount = processedResults.filter(r => r.risk === "Low").length;
    
    toast({
      title: "Batch Processing Complete",
      description: `${totalRecords} applications processed: ${lowRiskCount} Low, ${processedResults.length - lowRiskCount - highRiskCount} Medium, ${highRiskCount} High risk`
    });
  };

  const handleReset = () => {
    setFileUploaded(false);
    setFileName("");
    setRecordCount(0);
    setCsvData([]);
    setResults([]);
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleExport = () => {
    const csv = [
      "ID,Name,Credit Score,Income,Loan Amount,Default Probability,Risk Level",
      ...results.map(r => `${r.id},${r.name},${r.creditScore},${r.income},${r.loanAmount},${r.probability}%,${r.risk}`)
    ].join("\n");
    
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "batch_predictions.csv";
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: "Export Complete",
      description: "Results downloaded as batch_predictions.csv"
    });
  };

  const getRiskBadge = (risk: string) => {
    const colors: Record<string, string> = {
      Low: "bg-green-500/10 text-green-500",
      Medium: "bg-yellow-500/10 text-yellow-500",
      High: "bg-red-500/10 text-red-500"
    };
    return <Badge className={colors[risk]}>{risk}</Badge>;
  };

  const getStats = () => {
    if (results.length === 0) return null;
    const avgProbability = results.reduce((sum, r) => sum + r.probability, 0) / results.length;
    const highRisk = results.filter(r => r.risk === "High").length;
    const mediumRisk = results.filter(r => r.risk === "Medium").length;
    const lowRisk = results.filter(r => r.risk === "Low").length;
    return { avgProbability, highRisk, mediumRisk, lowRisk };
  };

  const stats = getStats();

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle>Batch Processing</CardTitle>
          <CardDescription>
            Upload CSV file with columns: applicant_id, credit_score, income, loan_amount, debt_to_income, default_history
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg bg-muted/30">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            {fileUploaded ? (
              <div className="text-center">
                <p className="font-medium text-foreground">{fileName}</p>
                <p className="text-sm text-muted-foreground">{recordCount} records ready for processing</p>
                <Badge variant="outline" className="mt-2">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Uploaded
                </Badge>
                <Button variant="ghost" size="sm" className="mt-2" onClick={handleReset}>
                  Upload Different File
                </Button>
              </div>
            ) : (
              <>
                <p className="text-muted-foreground mb-4">Click to select a CSV file from your system</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="csv-file-input"
                />
                <Button variant="outline" asChild>
                  <label htmlFor="csv-file-input" className="cursor-pointer">
                    <Upload className="h-4 w-4 mr-2" />
                    Select CSV File
                  </label>
                </Button>
              </>
            )}
          </div>

          {fileUploaded && (
            <div className="mt-6 space-y-4">
              {isProcessing && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Processing applications...</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} />
                </div>
              )}
              
              <div className="flex gap-3">
                <Button onClick={handleProcess} disabled={isProcessing}>
                  {isProcessing ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Play className="h-4 w-4 mr-2" />
                  )}
                  {isProcessing ? "Processing..." : "Start Batch Processing"}
                </Button>
                {results.length > 0 && (
                  <Button variant="outline" onClick={handleExport}>
                    <Download className="h-4 w-4 mr-2" />
                    Export Results
                  </Button>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary Statistics */}
      {stats && (
        <Card>
          <CardHeader>
            <CardTitle>Analysis Summary</CardTitle>
            <CardDescription>Risk distribution from uploaded dataset</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-lg bg-muted/50 text-center">
                <p className="text-2xl font-bold">{results.length}</p>
                <p className="text-sm text-muted-foreground">Total Applications</p>
              </div>
              <div className="p-4 rounded-lg bg-green-500/10 text-center">
                <p className="text-2xl font-bold text-green-500">{stats.lowRisk}</p>
                <p className="text-sm text-muted-foreground">Low Risk</p>
              </div>
              <div className="p-4 rounded-lg bg-yellow-500/10 text-center">
                <p className="text-2xl font-bold text-yellow-500">{stats.mediumRisk}</p>
                <p className="text-sm text-muted-foreground">Medium Risk</p>
              </div>
              <div className="p-4 rounded-lg bg-red-500/10 text-center">
                <p className="text-2xl font-bold text-red-500">{stats.highRisk}</p>
                <p className="text-sm text-muted-foreground">High Risk</p>
              </div>
            </div>
            <div className="mt-4 p-4 rounded-lg border">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Average Default Probability: <span className="font-medium text-foreground">{stats.avgProbability.toFixed(1)}%</span>
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results Table */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Batch Results</CardTitle>
            <CardDescription>Risk assessment for all uploaded applications</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Application ID</TableHead>
                  <TableHead>Credit Score</TableHead>
                  <TableHead>Income</TableHead>
                  <TableHead>Loan Amount</TableHead>
                  <TableHead>Default Probability</TableHead>
                  <TableHead>Risk Level</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((result) => (
                  <TableRow key={result.id}>
                    <TableCell className="font-mono">{result.id}</TableCell>
                    <TableCell>{result.creditScore}</TableCell>
                    <TableCell>${result.income.toLocaleString()}</TableCell>
                    <TableCell>${result.loanAmount.toLocaleString()}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${
                              result.probability < 25 ? "bg-green-500" :
                              result.probability < 50 ? "bg-yellow-500" : "bg-red-500"
                            }`}
                            style={{ width: `${result.probability}%` }}
                          />
                        </div>
                        <span className="text-sm">{result.probability}%</span>
                      </div>
                    </TableCell>
                    <TableCell>{getRiskBadge(result.risk)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
