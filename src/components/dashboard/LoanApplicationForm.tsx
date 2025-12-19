import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle2, AlertTriangle, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLoanApplications } from "@/hooks/useLoanApplications";

interface PredictionResult {
  probability: number;
  risk: "Low" | "Medium" | "High";
  recommendation: "Approve" | "Review" | "Reject";
  factors: string[];
}

export const LoanApplicationForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const { toast } = useToast();
  const { createApplication } = useLoanApplications();

  const [formData, setFormData] = useState({
    applicantName: "",
    creditScore: "",
    income: "",
    loanAmount: "",
    loanTerm: "",
    employmentLength: "",
    debtToIncome: "",
    loanPurpose: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const score = parseInt(formData.creditScore) || 650;
    const dti = parseFloat(formData.debtToIncome) || 30;
    
    // Mock prediction based on inputs
    let probability = 50;
    probability -= (score - 600) * 0.1;
    probability += (dti - 30) * 0.8;
    probability = Math.max(1, Math.min(99, probability));
    
    const risk = probability < 25 ? "Low" : probability < 50 ? "Medium" : "High";
    const recommendation = probability < 30 ? "Approve" : probability < 60 ? "Review" : "Reject";
    
    const factors: string[] = [];
    if (score < 650) factors.push("Credit score below average");
    if (score >= 750) factors.push("Excellent credit history");
    if (dti > 40) factors.push("High debt-to-income ratio");
    if (dti < 25) factors.push("Healthy debt-to-income ratio");
    if (parseInt(formData.employmentLength) >= 5) factors.push("Stable employment history");

    try {
      await createApplication(
        {
          applicant_name: formData.applicantName,
          credit_score: parseInt(formData.creditScore),
          annual_income: parseFloat(formData.income),
          loan_amount: parseFloat(formData.loanAmount),
          loan_term: parseInt(formData.loanTerm),
          employment_length: parseInt(formData.employmentLength),
          debt_to_income: parseFloat(formData.debtToIncome),
          loan_purpose: formData.loanPurpose
        },
        {
          probability: Math.round(probability),
          risk_level: risk,
          recommendation,
          factors
        }
      );

      setResult({ probability: Math.round(probability), risk, recommendation, factors });
      
      toast({
        title: "Prediction Complete",
        description: `Risk assessment saved for ${formData.applicantName}`
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save application. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>New Loan Application</CardTitle>
          <CardDescription>Enter applicant details for risk assessment</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Applicant Name</Label>
                <Input 
                  id="name" 
                  placeholder="John Smith"
                  value={formData.applicantName}
                  onChange={(e) => setFormData({...formData, applicantName: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="credit">Credit Score</Label>
                <Input 
                  id="credit" 
                  type="number" 
                  placeholder="720"
                  min="300"
                  max="850"
                  value={formData.creditScore}
                  onChange={(e) => setFormData({...formData, creditScore: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="income">Annual Income (₹)</Label>
                <Input 
                  id="income" 
                  type="number" 
                  placeholder="750000"
                  value={formData.income}
                  onChange={(e) => setFormData({...formData, income: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount">Loan Amount (₹)</Label>
                <Input 
                  id="amount" 
                  type="number" 
                  placeholder="350000"
                  value={formData.loanAmount}
                  onChange={(e) => setFormData({...formData, loanAmount: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="term">Loan Term</Label>
                <Select 
                  value={formData.loanTerm}
                  onValueChange={(value) => setFormData({...formData, loanTerm: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select term" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="12">12 months</SelectItem>
                    <SelectItem value="24">24 months</SelectItem>
                    <SelectItem value="36">36 months</SelectItem>
                    <SelectItem value="48">48 months</SelectItem>
                    <SelectItem value="60">60 months</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="employment">Employment Length (years)</Label>
                <Input 
                  id="employment" 
                  type="number" 
                  placeholder="5"
                  value={formData.employmentLength}
                  onChange={(e) => setFormData({...formData, employmentLength: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="dti">Debt-to-Income Ratio (%)</Label>
                <Input 
                  id="dti" 
                  type="number" 
                  placeholder="28"
                  step="0.1"
                  value={formData.debtToIncome}
                  onChange={(e) => setFormData({...formData, debtToIncome: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="purpose">Loan Purpose</Label>
                <Select 
                  value={formData.loanPurpose}
                  onValueChange={(value) => setFormData({...formData, loanPurpose: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select purpose" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="home">Home Improvement</SelectItem>
                    <SelectItem value="debt">Debt Consolidation</SelectItem>
                    <SelectItem value="business">Business</SelectItem>
                    <SelectItem value="education">Education</SelectItem>
                    <SelectItem value="medical">Medical</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing Risk...
                </>
              ) : (
                <>
                  <TrendingUp className="mr-2 h-4 w-4" />
                  Evaluate Risk
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Results Card */}
      <Card className={result ? "border-primary/50" : ""}>
        <CardHeader>
          <CardTitle>Risk Assessment Result</CardTitle>
          <CardDescription>Prediction output and recommendation</CardDescription>
        </CardHeader>
        <CardContent>
          {!result ? (
            <div className="flex flex-col items-center justify-center h-[400px] text-center text-muted-foreground">
              <TrendingUp className="h-12 w-12 mb-4 opacity-50" />
              <p>Submit an application to see risk assessment</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Risk Score Display */}
              <div className="text-center p-6 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 border">
                <p className="text-sm text-muted-foreground mb-2">Default Probability</p>
                <p className={`text-5xl font-bold ${
                  result.probability < 25 ? "text-green-500" : 
                  result.probability < 50 ? "text-yellow-500" : "text-red-500"
                }`}>
                  {result.probability}%
                </p>
                <Badge 
                  className={`mt-3 text-lg px-4 py-1 ${
                    result.risk === "Low" ? "bg-green-500/10 text-green-500" :
                    result.risk === "Medium" ? "bg-yellow-500/10 text-yellow-500" :
                    "bg-red-500/10 text-red-500"
                  }`}
                >
                  {result.risk} Risk
                </Badge>
              </div>

              {/* Recommendation */}
              <div className={`p-4 rounded-lg border ${
                result.recommendation === "Approve" ? "bg-green-500/10 border-green-500/30" :
                result.recommendation === "Review" ? "bg-yellow-500/10 border-yellow-500/30" :
                "bg-red-500/10 border-red-500/30"
              }`}>
                <div className="flex items-center gap-2">
                  {result.recommendation === "Approve" ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  ) : (
                    <AlertTriangle className={`h-5 w-5 ${
                      result.recommendation === "Review" ? "text-yellow-500" : "text-red-500"
                    }`} />
                  )}
                  <span className="font-semibold">Recommendation: {result.recommendation}</span>
                </div>
              </div>

              {/* Key Factors */}
              <div>
                <p className="text-sm font-medium mb-2">Key Factors</p>
                <ul className="space-y-2">
                  {result.factors.map((factor, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      {factor}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
