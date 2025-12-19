import { useState } from "react";
import { Navigation } from "@/components/Navigation";
import { OverviewSection } from "@/components/sections/OverviewSection";
import { CodeSection } from "@/components/sections/CodeSection";
import { DatasetSection } from "@/components/sections/DatasetSection";
import { PipelineSection } from "@/components/sections/PipelineSection";
import { SparkUISection } from "@/components/sections/SparkUISection";
import { ReportSection } from "@/components/sections/ReportSection";
import { VivaSection } from "@/components/sections/VivaSection";
import { ResumeSection } from "@/components/sections/ResumeSection";

const Index = () => {
  const [activeSection, setActiveSection] = useState("overview");

  const renderSection = () => {
    switch (activeSection) {
      case "overview":
        return <OverviewSection />;
      case "code":
        return <CodeSection />;
      case "dataset":
        return <DatasetSection />;
      case "pipeline":
        return <PipelineSection />;
      case "sparkui":
        return <SparkUISection />;
      case "report":
        return <ReportSection />;
      case "viva":
        return <VivaSection />;
      case "resume":
        return <ResumeSection />;
      default:
        return <OverviewSection />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation activeSection={activeSection} onSectionChange={setActiveSection} />
      
      <main className="lg:ml-72 min-h-screen">
        <div className="max-w-5xl mx-auto p-6 lg:p-8 pt-16 lg:pt-8">
          {renderSection()}
        </div>
      </main>
    </div>
  );
};

export default Index;
