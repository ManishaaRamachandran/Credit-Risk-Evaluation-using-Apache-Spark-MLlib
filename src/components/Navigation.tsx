import { useState } from "react";
import { 
  Code, Database, FileText, BookOpen, HelpCircle, 
  User, ChevronRight, Menu, X, Sparkles, Activity
} from "lucide-react";

interface NavigationProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const navItems = [
  { id: "overview", label: "Project Overview", icon: Sparkles },
  { id: "code", label: "PySpark Code", icon: Code },
  { id: "dataset", label: "Sample Dataset", icon: Database },
  { id: "pipeline", label: "ML Pipeline", icon: Activity },
  { id: "sparkui", label: "Spark Web UI", icon: FileText },
  { id: "report", label: "Project Report", icon: BookOpen },
  { id: "viva", label: "Viva Questions", icon: HelpCircle },
  { id: "resume", label: "Resume Description", icon: User },
];

export const Navigation = ({ activeSection, onSectionChange }: NavigationProps) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-card border border-border shadow-lg"
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full w-72 bg-card border-r border-border z-40 transform transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-semibold text-foreground">Credit Risk</h1>
              <p className="text-xs text-muted-foreground">PySpark ML Project</p>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSectionChange(item.id);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="flex-1 text-left">{item.label}</span>
                  {isActive && <ChevronRight className="w-4 h-4" />}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-border">
          <div className="text-xs text-muted-foreground">
            <p>Spark Web UI:</p>
            <a 
              href="http://Manisha:4040" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              http://Manisha:4040
            </a>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-foreground/20 backdrop-blur-sm z-30"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </>
  );
};
