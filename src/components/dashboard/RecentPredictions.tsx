import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2 } from "lucide-react";
import { useLoanApplications } from "@/hooks/useLoanApplications";

const getRiskBadge = (risk: string) => {
  switch (risk) {
    case "Low":
      return <Badge className="bg-green-500/10 text-green-500 hover:bg-green-500/20">Low Risk</Badge>;
    case "Medium":
      return <Badge className="bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20">Medium Risk</Badge>;
    case "High":
      return <Badge className="bg-red-500/10 text-red-500 hover:bg-red-500/20">High Risk</Badge>;
    default:
      return <Badge variant="outline">{risk}</Badge>;
  }
};

const getProgressColor = (probability: number) => {
  if (probability < 25) return "bg-green-500";
  if (probability < 50) return "bg-yellow-500";
  return "bg-red-500";
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0
  }).format(amount);
};

const formatLoanId = (id: string) => {
  return `LN-${id.slice(0, 8).toUpperCase()}`;
};

export const RecentPredictions = () => {
  const { applications, loading } = useLoanApplications();

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Predictions</CardTitle>
          <CardDescription>Latest loan application risk assessments</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-40">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (applications.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Predictions</CardTitle>
          <CardDescription>Latest loan application risk assessments</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-40 text-muted-foreground">
          No loan applications yet. Submit a new application to get started.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Predictions</CardTitle>
        <CardDescription>Latest loan application risk assessments</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Loan ID</TableHead>
              <TableHead>Applicant</TableHead>
              <TableHead>Credit Score</TableHead>
              <TableHead>Loan Amount</TableHead>
              <TableHead>Default Probability</TableHead>
              <TableHead>Risk Level</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applications.slice(0, 10).map((app) => (
              <TableRow key={app.id}>
                <TableCell className="font-mono text-sm">{formatLoanId(app.id)}</TableCell>
                <TableCell className="font-medium">{app.applicant_name}</TableCell>
                <TableCell>{app.credit_score}</TableCell>
                <TableCell>{formatCurrency(app.loan_amount)}</TableCell>
                <TableCell>
                  {app.prediction ? (
                    <div className="flex items-center gap-2 min-w-[120px]">
                      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                        <div 
                          className={`h-full ${getProgressColor(app.prediction.probability)} transition-all`}
                          style={{ width: `${app.prediction.probability}%` }}
                        />
                      </div>
                      <span className="text-sm text-muted-foreground w-10">{app.prediction.probability}%</span>
                    </div>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>
                  {app.prediction ? getRiskBadge(app.prediction.risk_level) : <span className="text-muted-foreground">—</span>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
