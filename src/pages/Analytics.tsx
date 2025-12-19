import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ArrowLeft, TrendingUp, Users, DollarSign, AlertTriangle, PieChart, BarChart3, Activity, CalendarIcon, Download, FileText, RefreshCw } from "lucide-react";
import { PieChart as RechartsPie, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend, AreaChart, Area } from "recharts";
import { format, subDays, startOfDay, endOfDay, isWithinInterval } from "date-fns";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface LoanApplication {
  id: string;
  applicant_name: string;
  credit_score: number;
  annual_income: number;
  loan_amount: number;
  loan_term: number;
  employment_length: number;
  debt_to_income: number;
  loan_purpose: string;
  created_at: string;
}

interface Prediction {
  id: string;
  loan_application_id: string;
  probability: number;
  risk_level: string;
  recommendation: string;
  factors: string[];
  created_at: string;
}

interface Analytics {
  totalApplications: number;
  totalLoanAmount: number;
  avgCreditScore: number;
  avgDTI: number;
  riskDistribution: { name: string; value: number; color: string }[];
  recommendationDistribution: { name: string; value: number; color: string }[];
  loanPurposeDistribution: { name: string; value: number }[];
  creditScoreDistribution: { range: string; count: number }[];
  monthlyTrend: { month: string; applications: number; totalAmount: number }[];
  avgProbabilityByPurpose: { purpose: string; avgProbability: number }[];
}

const RISK_COLORS = {
  Low: "hsl(145, 60%, 40%)",
  Medium: "hsl(35, 90%, 55%)",
  High: "hsl(0, 75%, 55%)"
};

const RECOMMENDATION_COLORS = {
  Approve: "hsl(145, 60%, 40%)",
  Review: "hsl(35, 90%, 55%)",
  Reject: "hsl(0, 75%, 55%)"
};

const Analytics = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: subDays(new Date(), 30),
    to: new Date()
  });
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const calculateAnalytics = useCallback((apps: LoanApplication[], preds: Prediction[]) => {
    // Filter by date range
    const filteredApps = apps.filter(app => {
      const appDate = new Date(app.created_at);
      if (dateRange.from && dateRange.to) {
        return isWithinInterval(appDate, { 
          start: startOfDay(dateRange.from), 
          end: endOfDay(dateRange.to) 
        });
      }
      return true;
    });

    const filteredPreds = preds.filter(pred => {
      const app = apps.find(a => a.id === pred.loan_application_id);
      if (!app) return false;
      const appDate = new Date(app.created_at);
      if (dateRange.from && dateRange.to) {
        return isWithinInterval(appDate, { 
          start: startOfDay(dateRange.from), 
          end: endOfDay(dateRange.to) 
        });
      }
      return true;
    });

    const totalApplications = filteredApps.length;
    const totalLoanAmount = filteredApps.reduce((sum, app) => sum + Number(app.loan_amount), 0);
    const avgCreditScore = filteredApps.length > 0
      ? Math.round(filteredApps.reduce((sum, app) => sum + app.credit_score, 0) / filteredApps.length)
      : 0;
    const avgDTI = filteredApps.length > 0
      ? Math.round((filteredApps.reduce((sum, app) => sum + Number(app.debt_to_income), 0) / filteredApps.length) * 100) / 100
      : 0;

    // Risk distribution
    const riskCounts = filteredPreds.reduce((acc, pred) => {
      acc[pred.risk_level] = (acc[pred.risk_level] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const riskDistribution = Object.entries(riskCounts).map(([name, value]) => ({
      name,
      value,
      color: RISK_COLORS[name as keyof typeof RISK_COLORS] || "hsl(220, 70%, 45%)"
    }));

    // Recommendation distribution
    const recCounts = filteredPreds.reduce((acc, pred) => {
      acc[pred.recommendation] = (acc[pred.recommendation] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const recommendationDistribution = Object.entries(recCounts).map(([name, value]) => ({
      name,
      value,
      color: RECOMMENDATION_COLORS[name as keyof typeof RECOMMENDATION_COLORS] || "hsl(220, 70%, 45%)"
    }));

    // Loan purpose distribution
    const purposeCounts = filteredApps.reduce((acc, app) => {
      acc[app.loan_purpose] = (acc[app.loan_purpose] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const loanPurposeDistribution = Object.entries(purposeCounts).map(([name, value]) => ({
      name,
      value
    }));

    // Credit score distribution
    const creditRanges = [
      { range: "300-579", min: 300, max: 579, count: 0 },
      { range: "580-669", min: 580, max: 669, count: 0 },
      { range: "670-739", min: 670, max: 739, count: 0 },
      { range: "740-799", min: 740, max: 799, count: 0 },
      { range: "800-850", min: 800, max: 850, count: 0 }
    ];

    filteredApps.forEach(app => {
      const range = creditRanges.find(r => app.credit_score >= r.min && app.credit_score <= r.max);
      if (range) range.count++;
    });

    const creditScoreDistribution = creditRanges.map(r => ({
      range: r.range,
      count: r.count
    }));

    // Monthly trend
    const monthlyData: Record<string, { applications: number; totalAmount: number }> = {};
    filteredApps.forEach(app => {
      const month = new Date(app.created_at).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      if (!monthlyData[month]) {
        monthlyData[month] = { applications: 0, totalAmount: 0 };
      }
      monthlyData[month].applications++;
      monthlyData[month].totalAmount += Number(app.loan_amount);
    });

    const monthlyTrend = Object.entries(monthlyData).map(([month, data]) => ({
      month,
      applications: data.applications,
      totalAmount: data.totalAmount
    }));

    // Average probability by purpose
    const purposeProbabilities: Record<string, { total: number; count: number }> = {};
    filteredPreds.forEach(pred => {
      const app = filteredApps.find(a => a.id === pred.loan_application_id);
      if (app) {
        if (!purposeProbabilities[app.loan_purpose]) {
          purposeProbabilities[app.loan_purpose] = { total: 0, count: 0 };
        }
        purposeProbabilities[app.loan_purpose].total += Number(pred.probability);
        purposeProbabilities[app.loan_purpose].count++;
      }
    });

    const avgProbabilityByPurpose = Object.entries(purposeProbabilities).map(([purpose, data]) => ({
      purpose,
      avgProbability: Math.round((data.total / data.count) * 100)
    }));

    setAnalytics({
      totalApplications,
      totalLoanAmount,
      avgCreditScore,
      avgDTI,
      riskDistribution,
      recommendationDistribution,
      loanPurposeDistribution,
      creditScoreDistribution,
      monthlyTrend,
      avgProbabilityByPurpose
    });
  }, [dateRange]);

  const fetchData = useCallback(async () => {
    if (!user) return;

    try {
      const { data: apps, error: appsError } = await supabase
        .from("loan_applications")
        .select("*");

      if (appsError) throw appsError;

      const { data: preds, error: predsError } = await supabase
        .from("predictions")
        .select("*");

      if (predsError) throw predsError;

      setApplications(apps as LoanApplication[]);
      setPredictions(preds as Prediction[]);
      calculateAnalytics(apps as LoanApplication[], preds as Prediction[]);
      setLastUpdate(new Date());
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  }, [user, calculateAnalytics]);

  // Initial fetch and real-time subscription
  useEffect(() => {
    fetchData();

    // Set up real-time subscriptions
    const applicationsChannel = supabase
      .channel('analytics-applications')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'loan_applications' },
        () => {
          fetchData();
          toast({
            title: "Data Updated",
            description: "Analytics refreshed with new loan application data."
          });
        }
      )
      .subscribe();

    const predictionsChannel = supabase
      .channel('analytics-predictions')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'predictions' },
        () => {
          fetchData();
          toast({
            title: "Data Updated",
            description: "Analytics refreshed with new prediction data."
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(applicationsChannel);
      supabase.removeChannel(predictionsChannel);
    };
  }, [fetchData, toast]);

  // Recalculate when date range changes
  useEffect(() => {
    if (applications.length > 0) {
      calculateAnalytics(applications, predictions);
    }
  }, [dateRange, applications, predictions, calculateAnalytics]);

  const exportToCSV = () => {
    if (!applications.length) return;

    const headers = ['Applicant Name', 'Credit Score', 'Annual Income', 'Loan Amount', 'Loan Term', 'Employment Length', 'DTI', 'Loan Purpose', 'Created At'];
    const csvContent = [
      headers.join(','),
      ...applications.map(app => [
        `"${app.applicant_name}"`,
        app.credit_score,
        app.annual_income,
        app.loan_amount,
        app.loan_term,
        app.employment_length,
        app.debt_to_income,
        `"${app.loan_purpose}"`,
        `"${new Date(app.created_at).toLocaleDateString()}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `analytics_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
    
    toast({
      title: "Export Complete",
      description: "CSV file has been downloaded."
    });
  };

  const exportToPDF = () => {
    // Generate a printable HTML report
    const reportHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Credit Risk Analytics Report</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; }
          h1 { color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px; }
          .stats { display: flex; gap: 20px; margin: 20px 0; }
          .stat-card { background: #f5f5f5; padding: 20px; border-radius: 8px; flex: 1; }
          .stat-value { font-size: 24px; font-weight: bold; color: #007bff; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
          th { background: #007bff; color: white; }
          tr:nth-child(even) { background: #f9f9f9; }
          .footer { margin-top: 40px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <h1>Credit Risk Analytics Report</h1>
        <p>Generated: ${format(new Date(), 'PPpp')}</p>
        <p>Date Range: ${dateRange.from ? format(dateRange.from, 'PP') : 'All'} - ${dateRange.to ? format(dateRange.to, 'PP') : 'All'}</p>
        
        <div class="stats">
          <div class="stat-card">
            <div class="stat-value">${analytics?.totalApplications || 0}</div>
            <div>Total Applications</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">$${(analytics?.totalLoanAmount || 0).toLocaleString()}</div>
            <div>Total Loan Volume</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${analytics?.avgCreditScore || 0}</div>
            <div>Avg Credit Score</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${analytics?.avgDTI || 0}%</div>
            <div>Avg DTI Ratio</div>
          </div>
        </div>

        <h2>Applications Data</h2>
        <table>
          <thead>
            <tr>
              <th>Applicant</th>
              <th>Credit Score</th>
              <th>Loan Amount</th>
              <th>Purpose</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            ${applications.slice(0, 50).map(app => `
              <tr>
                <td>${app.applicant_name}</td>
                <td>${app.credit_score}</td>
                <td>$${Number(app.loan_amount).toLocaleString()}</td>
                <td>${app.loan_purpose}</td>
                <td>${new Date(app.created_at).toLocaleDateString()}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        
        <div class="footer">
          <p>Credit Risk Predictor - Confidential Report</p>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(reportHTML);
      printWindow.document.close();
      printWindow.print();
    }

    toast({
      title: "PDF Report",
      description: "Print dialog opened. Save as PDF to download."
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold gradient-text">Database Analytics</h1>
              <p className="text-sm text-muted-foreground">Comprehensive insights from your loan data</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Activity className="h-4 w-4 text-primary animate-pulse" />
              <span>Last updated: {format(lastUpdate, 'HH:mm:ss')}</span>
            </div>
            <Button variant="outline" size="sm" onClick={fetchData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Filters and Export */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("w-[280px] justify-start text-left font-normal")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "LLL dd, y")} - {format(dateRange.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(dateRange.from, "LLL dd, y")
                    )
                  ) : (
                    <span>Pick a date range</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-popover" align="start">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={dateRange.from}
                  selected={{ from: dateRange.from, to: dateRange.to }}
                  onSelect={(range) => setDateRange({ from: range?.from, to: range?.to })}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
            <Button variant="ghost" size="sm" onClick={() => setDateRange({ from: subDays(new Date(), 7), to: new Date() })}>
              Last 7 days
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setDateRange({ from: subDays(new Date(), 30), to: new Date() })}>
              Last 30 days
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setDateRange({ from: undefined, to: undefined })}>
              All time
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={exportToCSV}>
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
            <Button variant="outline" onClick={exportToPDF}>
              <FileText className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </div>

        {!analytics || analytics.totalApplications === 0 ? (
          <Card className="p-8 text-center">
            <PieChart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No Data Available</h2>
            <p className="text-muted-foreground mb-4">Start by adding some loan applications to see analytics.</p>
            <Button onClick={() => navigate("/")}>Go to Dashboard</Button>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics.totalApplications}</div>
                  <p className="text-xs text-muted-foreground">Loan applications processed</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Total Loan Volume</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(analytics.totalLoanAmount)}</div>
                  <p className="text-xs text-muted-foreground">Combined loan amounts</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Avg Credit Score</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics.avgCreditScore}</div>
                  <p className="text-xs text-muted-foreground">Average applicant score</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Avg DTI Ratio</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics.avgDTI}%</div>
                  <p className="text-xs text-muted-foreground">Debt-to-income ratio</p>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5 text-primary" />
                    Risk Distribution
                  </CardTitle>
                  <CardDescription>Breakdown by risk level</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPie>
                        <Pie
                          data={analytics.riskDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {analytics.riskDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </RechartsPie>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                    Credit Score Distribution
                  </CardTitle>
                  <CardDescription>Applicants by credit score range</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.creditScoreDistribution}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="range" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                        />
                        <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5 text-primary" />
                    Recommendation Breakdown
                  </CardTitle>
                  <CardDescription>Approve, Review, or Reject</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPie>
                        <Pie
                          data={analytics.recommendationDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {analytics.recommendationDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </RechartsPie>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                    Loan Purpose Distribution
                  </CardTitle>
                  <CardDescription>Applications by purpose</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.loanPurposeDistribution} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <YAxis dataKey="name" type="category" tick={{ fill: 'hsl(var(--muted-foreground))' }} width={100} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                        />
                        <Bar dataKey="value" fill="hsl(var(--secondary))" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row 3 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Application Trends
                  </CardTitle>
                  <CardDescription>Monthly applications and loan volume</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analytics.monthlyTrend}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                        />
                        <Legend />
                        <Area
                          type="monotone"
                          dataKey="applications"
                          stroke="hsl(var(--primary))"
                          fill="hsl(var(--primary) / 0.2)"
                          name="Applications"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-primary" />
                    Default Risk by Purpose
                  </CardTitle>
                  <CardDescription>Average default probability per loan purpose</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.avgProbabilityByPurpose}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                        <XAxis dataKey="purpose" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} domain={[0, 100]} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                          formatter={(value: number) => [`${value}%`, 'Avg Risk']}
                        />
                        <Bar
                          dataKey="avgProbability"
                          fill="hsl(0, 75%, 55%)"
                          radius={[4, 4, 0, 0]}
                          name="Avg Default Probability"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Analytics;
