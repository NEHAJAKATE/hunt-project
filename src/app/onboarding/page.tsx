"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { BrainHuntLogo } from "@/components/common/BrainHuntLogo";
import { useApp } from "@/context/AppContext";
import { 
  Cpu, 
  ArrowRight, 
  HardDrive, 
  Cloud, 
  Check
} from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const { addNewProject, theme } = useApp();
  const [step, setStep] = useState(1);
  const [selectedWorkflow, setSelectedWorkflow] = useState("gemini");
  const [selectedSource, setSelectedSource] = useState("local");
  const [projectName, setProjectName] = useState("my-first-brain");
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [calibrationProgress, setCalibrationProgress] = useState(0);

  const handleNextStep = () => {
    if (step === 2) {
      setStep(3);
      setIsCalibrating(true);
      const timer = setInterval(() => {
        setCalibrationProgress((prev) => {
          if (prev >= 100) {
            clearInterval(timer);
            setIsCalibrating(false);
            return 100;
          }
          return prev + 25;
        });
      }, 300);
    } else if (step === 3) {
      try {
        addNewProject(projectName, selectedSource === "local");
        router.push("/projects");
      } catch (error) {
        window.alert(error instanceof Error ? error.message : "Could not create the project.");
      }
    } else {
      setStep((prev) => prev + 1);
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col justify-between p-6 transition-colors duration-300 ${
        theme === "light"
          ? "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white via-[#faf7fd] to-[#f3e8ff] text-purple-950"
          : "bg-[#090514] text-slate-100"
      }`}
    >
      <header className="h-12 flex items-center justify-between max-w-3xl w-full mx-auto">
        <BrainHuntLogo />
        <span
          className={`text-xs font-mono font-medium ${
            theme === "light" ? "text-purple-600" : "text-purple-300"
          }`}
        >
          Step {step} of 3
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center py-10">
        <div
          className={`w-full max-w-xl rounded-3xl p-8 shadow-2xl space-y-6 transition-all duration-300 border ${
            theme === "light"
              ? "bg-white/95 border-purple-200/90 shadow-[0_20px_50px_-10px_rgba(147,51,234,0.12)] text-purple-950"
              : "bg-[#12082b] border-purple-800/70 shadow-2xl text-slate-100"
          }`}
        >
          {/* Progress bar in purple & lavender */}
          <div
            className={`w-full h-1.5 rounded-full overflow-hidden ${
              theme === "light" ? "bg-purple-100" : "bg-[#1c0d40]"
            }`}
          >
            <div
              className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            ></div>
          </div>

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h1
                  className={`text-xl font-bold mb-1 ${
                    theme === "light" ? "text-purple-950" : "text-white"
                  }`}
                >
                  AI integrations are not available yet
                </h1>
                <p
                  className={`text-xs ${
                    theme === "light" ? "text-purple-700/80" : "text-purple-200/70"
                  }`}
                >
                  Choose a display preference for this demo. No AI provider, CLI, or MCP connection will be configured.
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    id: "gemini",
                    name: "Google Gemini Free Tier",
                    desc: "Zero CLI required. Instant cloud summarization without credit card.",
                    badge: "Fastest Setup"
                  },
                  {
                    id: "mcp",
                    name: "Model Context Protocol (MCP)",
                    desc: "Direct connection for Cursor, Claude Desktop, and Continue over stdio.",
                    badge: "Local AI Tools"
                  },
                  {
                    id: "ollama",
                    name: "Ollama / Local LLM",
                    desc: "100% offline air-gapped reasoning on your GPU.",
                    badge: "Private"
                  }
                ].map((opt) => (
                  <div
                    key={opt.id}
                    onClick={() => setSelectedWorkflow(opt.id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                      selectedWorkflow === opt.id
                        ? theme === "light"
                          ? "bg-purple-50 border-purple-500 text-purple-950 shadow-sm"
                          : "bg-[#1f0f46] border-purple-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.25)]"
                        : theme === "light"
                        ? "bg-purple-50/30 hover:bg-purple-50/70 border-purple-200 text-purple-900"
                        : "bg-[#150a32] border-purple-900/50 hover:border-purple-700/60 text-purple-200"
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold flex items-center gap-2">
                        <span>{opt.name}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full border ${
                            theme === "light"
                              ? "bg-purple-100 text-purple-800 border-purple-200 font-medium"
                              : "bg-purple-900/60 text-purple-200 border-purple-700/50"
                          }`}
                        >
                          {opt.badge}
                        </span>
                      </div>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          theme === "light" ? "text-purple-700/75" : "text-purple-300/70"
                        }`}
                      >
                        {opt.desc}
                      </p>
                    </div>
                    {selectedWorkflow === opt.id && (
                      <Check
                        className={`w-4 h-4 shrink-0 ml-3 ${
                          theme === "light" ? "text-purple-600" : "text-purple-300"
                        }`}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h1
                  className={`text-xl font-bold mb-1 ${
                    theme === "light" ? "text-purple-950" : "text-white"
                  }`}
                >
                  Create your first Codebase Brain
                </h1>
                <p
                  className={`text-xs ${
                    theme === "light" ? "text-purple-700/80" : "text-purple-200/70"
                  }`}
                >
                  Give the sample project a name. Repository selection and AST indexing are not available in this prototype.
                </p>
              </div>

              <div>
                <label
                  className={`text-xs font-semibold block mb-1.5 ${
                    theme === "light" ? "text-purple-900" : "text-purple-200"
                  }`}
                >
                  Brain Identifier Name
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className={`w-full rounded-xl px-4 py-2.5 text-xs font-mono border focus:outline-hidden ${
                    theme === "light"
                      ? "bg-purple-50/50 border-purple-300 text-purple-950 focus:border-purple-600 focus:bg-white"
                      : "bg-[#160a36] border-purple-700/70 text-white focus:border-purple-400"
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div
                  onClick={() => setSelectedSource("local")}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all text-center ${
                    selectedSource === "local"
                      ? theme === "light"
                        ? "bg-purple-50 border-purple-500 shadow-sm"
                        : "bg-[#1f0f46] border-purple-500"
                      : theme === "light"
                      ? "bg-purple-50/30 hover:bg-purple-50/70 border-purple-200"
                      : "bg-[#150a32] border-purple-900/50 hover:border-purple-700/60"
                  }`}
                >
                  <HardDrive className="w-6 h-6 text-purple-500 mx-auto mb-2" />
                  <div
                    className={`text-xs font-semibold ${
                      theme === "light" ? "text-purple-950" : "text-white"
                    }`}
                  >
                    Local Source Code
                  </div>
                  <div
                    className={`text-[11px] mt-1 ${
                      theme === "light" ? "text-purple-700/80" : "text-purple-300/70"
                    }`}
                  >
                    Demo only; no folder access or file watcher
                  </div>
                </div>

                <div
                  onClick={() => setSelectedSource("cloud")}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all text-center ${
                    selectedSource === "cloud"
                      ? theme === "light"
                        ? "bg-purple-50 border-purple-500 shadow-sm"
                        : "bg-[#1f0f46] border-purple-500"
                      : theme === "light"
                      ? "bg-purple-50/30 hover:bg-purple-50/70 border-purple-200"
                      : "bg-[#150a32] border-purple-900/50 hover:border-purple-700/60"
                  }`}
                >
                  <Cloud className="w-6 h-6 text-purple-500 mx-auto mb-2" />
                  <div
                    className={`text-xs font-semibold ${
                      theme === "light" ? "text-purple-950" : "text-white"
                    }`}
                  >
                    Cloud Hosted Brain
                  </div>
                  <div
                    className={`text-[11px] mt-1 ${
                      theme === "light" ? "text-purple-700/80" : "text-purple-300/70"
                    }`}
                  >
                    Explorable without git clone
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5 text-center py-4">
              <div
                className={`w-16 h-16 rounded-2xl border mx-auto flex items-center justify-center transition-all ${
                  theme === "light"
                    ? "bg-purple-100 border-purple-300 text-purple-700 shadow-[0_4px_20px_rgba(147,51,234,0.15)]"
                    : "bg-[#1c0d40] border-purple-500/50 text-purple-300 shadow-[0_0_25px_rgba(168,85,247,0.35)]"
                }`}
              >
                <Cpu className="w-8 h-8 animate-pulse" />
              </div>

              <div>
                <h1
                  className={`text-xl font-bold mb-1 ${
                    theme === "light" ? "text-purple-950" : "text-white"
                  }`}
                >
                  {isCalibrating ? "Preparing sample project..." : "Sample project ready"}
                </h1>
                <p
                  className={`text-xs max-w-sm mx-auto ${
                    theme === "light" ? "text-purple-700/80" : "text-purple-200/70"
                  }`}
                >
                  {isCalibrating
                    ? "Preparing a sample project. No source files are read or indexed."
                    : "Sample project created. Repository indexing is not implemented."}
                </p>
              </div>

              <div
                className={`w-full h-2 rounded-full overflow-hidden max-w-md mx-auto ${
                  theme === "light" ? "bg-purple-100" : "bg-[#1c0d40]"
                }`}
              >
                <div
                  className="bg-emerald-500 h-full transition-all duration-300"
                  style={{ width: `${calibrationProgress}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Navigation CTA */}
          <div
            className={`flex justify-between items-center pt-4 border-t ${
              theme === "light" ? "border-purple-200/80" : "border-purple-900/50"
            }`}
          >
            {step > 1 && step < 3 ? (
              <button
                onClick={() => setStep((p) => p - 1)}
                className={`text-xs cursor-pointer font-medium ${
                  theme === "light" ? "text-purple-700 hover:text-purple-950" : "text-purple-300 hover:text-white"
                }`}
              >
                Back
              </button>
            ) : (
              <div></div>
            )}

            <button
              onClick={handleNextStep}
              disabled={isCalibrating}
              className="flex items-center gap-2 py-2 px-5 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white text-xs font-semibold shadow-md transition-all disabled:opacity-50 cursor-pointer"
            >
              <span>{step === 3 ? "Enter Workspace" : "Continue"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
