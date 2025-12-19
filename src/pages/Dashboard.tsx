import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Activity, LogOut, BarChart3, User, Lock } from "lucide-react";
import { MetricsCards } from "@/components/dashboard/MetricsCards";
import { RiskDistributionChart } from "@/components/dashboard/RiskDistributionChart";
import { DefaultRateChart } from "@/components/dashboard/DefaultRateChart";
import { FeatureImportanceChart } from "@/components/dashboard/FeatureImportanceChart";
import { ROCCurveChart } from "@/components/dashboard/ROCCurveChart";
import { RecentPredictions } from "@/components/dashboard/RecentPredictions";
import { LoanApplicationForm } from "@/components/dashboard/LoanApplicationForm";
import { BatchProcessing } from "@/components/dashboard/BatchProcessing";
import { SparkMonitor } from "@/components/dashboard/SparkMonitor";
import { ModelPerformance } from "@/components/dashboard/ModelPerformance";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRole } from "@/hooks/useUserRole";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const { user, signOut } = useAuth();
  const { 
    role, 
    profile, 
    loading: roleLoading,
    canAccessBatchProcessing,
    canAccessSparkMonitor,
    canAccessModelInfo
  } = useUserRole();
  const navigate = useNavigate();

  const getRoleDisplayName = (role: string | null) => {
    const names: Record<string, string> = {
      data_analyst: "Data Analyst",
      risk_manager: "Risk Manager",
      credit_officer: "Credit Officer",
      admin: "Admin",
      other: "Other"
    };
    return role ? names[role] || role : null;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                <Activity className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Credit Risk Predictor</h1>
                <p className="text-xs text-muted-foreground">Banking Risk Analysis Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="gap-1.5">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                Model Active
              </Badge>
              {role && (
                <Badge variant="secondary">
                  {getRoleDisplayName(role)}
                </Badge>
              )}
              <span className="text-sm text-muted-foreground hidden sm:inline">
                {profile?.full_name || user?.email}
              </span>
              <Button variant="outline" size="sm" onClick={() => navigate("/profile")} className="gap-2">
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Profile</span>
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate("/analytics")} className="gap-2">
                <BarChart3 className="h-4 w-4" />
                <span className="hidden sm:inline">Analytics</span>
              </Button>
              <Button variant="ghost" size="sm" onClick={signOut}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="predict">New Prediction</TabsTrigger>
            <TabsTrigger value="batch" disabled={!canAccessBatchProcessing}>
              {!canAccessBatchProcessing && <Lock className="h-3 w-3 mr-1" />}
              Batch Process
            </TabsTrigger>
            <TabsTrigger value="spark" disabled={!canAccessSparkMonitor}>
              {!canAccessSparkMonitor && <Lock className="h-3 w-3 mr-1" />}
              Spark Monitor
            </TabsTrigger>
            <TabsTrigger value="model" disabled={!canAccessModelInfo}>
              {!canAccessModelInfo && <Lock className="h-3 w-3 mr-1" />}
              Model Info
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <MetricsCards />

            {/* Charts Row 1 */}
            <div className="grid gap-6 md:grid-cols-2">
              <RiskDistributionChart />
              <DefaultRateChart />
            </div>

            {/* Charts Row 2 */}
            <div className="grid gap-6 md:grid-cols-2">
              <FeatureImportanceChart />
              <ROCCurveChart />
            </div>

            {/* Recent Predictions */}
            <RecentPredictions />
          </TabsContent>

          <TabsContent value="predict">
            <LoanApplicationForm />
          </TabsContent>

          <TabsContent value="batch">
            {canAccessBatchProcessing ? (
              <BatchProcessing />
            ) : (
              <RestrictedAccess feature="Batch Processing" />
            )}
          </TabsContent>

          <TabsContent value="spark">
            {canAccessSparkMonitor ? (
              <SparkMonitor />
            ) : (
              <RestrictedAccess feature="Spark Monitor" />
            )}
          </TabsContent>

          <TabsContent value="model">
            {canAccessModelInfo ? (
              <ModelPerformance />
            ) : (
              <RestrictedAccess feature="Model Information" />
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

const RestrictedAccess = ({ feature }: { feature: string }) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <Lock className="h-5 w-5 text-muted-foreground" />
        Access Restricted
      </CardTitle>
      <CardDescription>
        You don't have permission to access {feature}
      </CardDescription>
    </CardHeader>
    <CardContent>
      <p className="text-sm text-muted-foreground">
        Contact your administrator to request access to this feature.
      </p>
    </CardContent>
  </Card>
);

export default Dashboard;
