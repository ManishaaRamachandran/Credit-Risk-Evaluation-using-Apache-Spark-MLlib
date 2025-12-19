import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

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
  risk_level: "Low" | "Medium" | "High";
  recommendation: "Approve" | "Review" | "Reject";
  factors: string[];
  created_at: string;
}

interface ApplicationWithPrediction extends LoanApplication {
  prediction?: Prediction;
}

export const useLoanApplications = () => {
  const [applications, setApplications] = useState<ApplicationWithPrediction[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchApplications = async () => {
    if (!user) {
      setApplications([]);
      setLoading(false);
      return;
    }

    try {
      const { data: apps, error: appsError } = await supabase
        .from("loan_applications")
        .select("*")
        .order("created_at", { ascending: false });

      if (appsError) throw appsError;

      const { data: preds, error: predsError } = await supabase
        .from("predictions")
        .select("*");

      if (predsError) throw predsError;

      const combined = (apps || []).map((app) => ({
        ...app,
        prediction: preds?.find((p) => p.loan_application_id === app.id) as Prediction | undefined
      }));

      setApplications(combined);
    } catch (error) {
      console.error("Error fetching applications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [user]);

  const createApplication = async (
    formData: Omit<LoanApplication, "id" | "created_at" | "user_id">,
    predictionData: Omit<Prediction, "id" | "loan_application_id" | "created_at" | "user_id">
  ) => {
    if (!user) throw new Error("User not authenticated");

    // Insert loan application
    const { data: app, error: appError } = await supabase
      .from("loan_applications")
      .insert({
        user_id: user.id,
        applicant_name: formData.applicant_name,
        credit_score: formData.credit_score,
        annual_income: formData.annual_income,
        loan_amount: formData.loan_amount,
        loan_term: formData.loan_term,
        employment_length: formData.employment_length,
        debt_to_income: formData.debt_to_income,
        loan_purpose: formData.loan_purpose
      })
      .select()
      .single();

    if (appError) throw appError;

    // Insert prediction
    const { error: predError } = await supabase
      .from("predictions")
      .insert({
        user_id: user.id,
        loan_application_id: app.id,
        probability: predictionData.probability,
        risk_level: predictionData.risk_level,
        recommendation: predictionData.recommendation,
        factors: predictionData.factors
      });

    if (predError) throw predError;

    await fetchApplications();
    return app;
  };

  return { applications, loading, createApplication, refetch: fetchApplications };
};
