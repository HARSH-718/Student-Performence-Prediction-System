import { useState, useEffect, useRef } from "react";
import {
  GraduationCap,
  BookOpen,
  Clock3,
  TrendingUp,
  ClipboardCheck,
  Moon,
  Wifi,
  Users,
  Sparkles,
  RotateCcw,
  ListChecks,
  CheckCircle2,
  XCircle,
  Percent,
  ShieldCheck,
  Activity,
  Layers,
} from "lucide-react";

import "./index.css";

// Smoothly animates a number from its previous value to a new target.
function useCountUp(target, duration = 700) {
  const [value, setValue] = useState(target);
  const prevRef = useRef(target);
  const frameRef = useRef();

  useEffect(() => {
    const start = prevRef.current;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      setValue(start + (target - start) * eased);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        prevRef.current = target;
      }
    };

    frameRef.current = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameRef.current);
  }, [target, duration]);

  return value;
}

function App() {
  // =========================================================
  // DEFAULT FORM DATA
  // =========================================================

  const defaultFormData = {
    study_hours: "",
    attendance: "",
    previous_score: "",
    assignment_score: "",
    sleep_hours: "",
    internet_access: "1",
    extra_classes: "1",
  };

  // =========================================================
  // LOAD FORM DATA FROM LOCAL STORAGE
  // =========================================================

  const [formData, setFormData] = useState(() => {
    try {
      const savedFormData = localStorage.getItem("studentFormData");

      return savedFormData
        ? JSON.parse(savedFormData)
        : defaultFormData;
    } catch (error) {
      console.error("Error loading form data:", error);
      return defaultFormData;
    }
  });

  // =========================================================
  // LOAD LAST RESULT FROM LOCAL STORAGE
  // =========================================================

  const [result, setResult] = useState(() => {
    try {
      const savedResult = localStorage.getItem(
        "studentPredictionResult"
      );

      return savedResult
        ? JSON.parse(savedResult)
        : null;
    } catch (error) {
      console.error("Error loading prediction result:", error);
      return null;
    }
  });

  // =========================================================
  // LOAD HISTORY FROM LOCAL STORAGE
  // =========================================================

  const [history, setHistory] = useState(() => {
    try {
      const savedHistory = localStorage.getItem(
        "studentPredictionHistory"
      );

      return savedHistory
        ? JSON.parse(savedHistory)
        : [];
    } catch (error) {
      console.error("Error loading prediction history:", error);
      return [];
    }
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [justAddedId, setJustAddedId] = useState(null);

  // =========================================================
  // SAVE FORM DATA AUTOMATICALLY
  // =========================================================

  useEffect(() => {
    try {
      localStorage.setItem(
        "studentFormData",
        JSON.stringify(formData)
      );
    } catch (error) {
      console.error("Error saving form data:", error);
    }
  }, [formData]);

  // =========================================================
  // SAVE LAST PREDICTION RESULT AUTOMATICALLY
  // =========================================================

  useEffect(() => {
    try {
      if (result) {
        localStorage.setItem(
          "studentPredictionResult",
          JSON.stringify(result)
        );
      } else {
        localStorage.removeItem("studentPredictionResult");
      }
    } catch (error) {
      console.error("Error saving prediction result:", error);
    }
  }, [result]);

  // =========================================================
  // SAVE HISTORY AUTOMATICALLY
  // =========================================================

  useEffect(() => {
    try {
      localStorage.setItem(
        "studentPredictionHistory",
        JSON.stringify(history)
      );
    } catch (error) {
      console.error("Error saving prediction history:", error);
    }
  }, [history]);

  // =========================================================
  // HANDLE INPUT CHANGE
  // =========================================================

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  // =========================================================
  // HANDLE PREDICTION
  // =========================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setResult(null);
    setError("");

    // FRONTEND VALIDATION

    if (formData.study_hours === "") {
      setError("Please enter study hours.");
      return;
    }

    if (
      Number(formData.study_hours) < 0 ||
      Number(formData.study_hours) > 24
    ) {
      setError("Study hours must be between 0 and 24.");
      return;
    }

    if (formData.attendance === "") {
      setError("Please enter attendance.");
      return;
    }

    if (
      Number(formData.attendance) < 0 ||
      Number(formData.attendance) > 100
    ) {
      setError("Attendance must be between 0 and 100.");
      return;
    }

    if (formData.previous_score === "") {
      setError("Please enter previous score.");
      return;
    }

    if (
      Number(formData.previous_score) < 0 ||
      Number(formData.previous_score) > 100
    ) {
      setError("Previous score must be between 0 and 100.");
      return;
    }

    if (formData.assignment_score === "") {
      setError("Please enter assignment score.");
      return;
    }

    if (
      Number(formData.assignment_score) < 0 ||
      Number(formData.assignment_score) > 100
    ) {
      setError("Assignment score must be between 0 and 100.");
      return;
    }

    if (formData.sleep_hours === "") {
      setError("Please enter sleep hours.");
      return;
    }

    if (
      Number(formData.sleep_hours) < 0 ||
      Number(formData.sleep_hours) > 24
    ) {
      setError("Sleep hours must be between 0 and 24.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/predict",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            study_hours: Number(formData.study_hours),
            attendance: Number(formData.attendance),
            previous_score: Number(formData.previous_score),
            assignment_score: Number(formData.assignment_score),
            sleep_hours: Number(formData.sleep_hours),
            internet_access: Number(formData.internet_access),
            extra_classes: Number(formData.extra_classes),
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Prediction failed");
      }

      const data = await response.json();

      // SAVE RESULT TO STATE
      setResult(data);

      // CREATE HISTORY RECORD
      const newPrediction = {
        id: Date.now(),

        prediction: data.prediction,

        confidence: data.confidence,

        study_hours: formData.study_hours,

        attendance: formData.attendance,

        previous_score: formData.previous_score,

        assignment_score: formData.assignment_score,

        sleep_hours: formData.sleep_hours,

        internet_access:
          formData.internet_access === "1"
            ? "Yes"
            : "No",

        extra_classes:
          formData.extra_classes === "1"
            ? "Yes"
            : "No",

        date: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      };

      // ADD NEW PREDICTION
      setHistory((prev) => [
        newPrediction,
        ...prev,
      ]);

      setJustAddedId(newPrediction.id);

      setTimeout(() => {
        setJustAddedId(null);
      }, 1800);
    } catch (err) {
      setError(
        "Unable to connect with prediction server. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // STATISTICS
  // =========================================================

  const totalPredictions = history.length;

  const passCount = history.filter(
    (item) => item.prediction === "PASS"
  ).length;

  const failCount = history.filter(
    (item) => item.prediction === "FAIL"
  ).length;

  const passRateNum =
    totalPredictions > 0
      ? (passCount / totalPredictions) * 100
      : 0;

  // =========================================================
  // ANIMATED STATISTICS
  // =========================================================

  const totalAnim = useCountUp(totalPredictions);

  const passAnim = useCountUp(passCount);

  const failAnim = useCountUp(failCount);

  const rateAnim = useCountUp(passRateNum);

  // =========================================================
  // RESET FORM ONLY
  // =========================================================

  const resetForm = () => {
    setFormData(defaultFormData);

    setResult(null);

    setError("");
  };

  // =========================================================
  // CONFIDENCE
  // =========================================================

  const R = 70;

  const CIRC = 2 * Math.PI * R;

  const confidence = result
    ? Number(result.confidence)
    : 0;

  const confidenceAnim = useCountUp(
    confidence,
    1000
  );

  const dashOffset =
    CIRC - (CIRC * confidenceAnim) / 100;

  const isPass =
    result?.prediction === "PASS";

  return (
    <div className="relative min-h-screen overflow-hidden bg-surface text-ink font-body pb-16 selection:bg-indigo-500 selection:text-white">

      {/* PART 2 STARTS HERE */}

      {/* AMBIENT BACKGROUND GLOWS */}

      <div className="pointer-events-none absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-indigo-500/10 blur-[130px] animate-float" />

      <div className="pointer-events-none absolute top-1/3 -right-32 w-[450px] h-[450px] rounded-full bg-cyan-500/10 blur-[140px] animate-float-slow" />

      {/* HEADER */}

      <header className="sticky top-0 z-30 flex items-center justify-between px-6 md:px-12 py-4 bg-surface/80 backdrop-blur-xl border-b border-border/60 shadow-xs animate-fade-in-down">

        <div className="flex items-center gap-3.5">

          <div className="relative group">

            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-xl blur-sm opacity-70 group-hover:opacity-100 transition duration-300" />

            <div className="relative w-11 h-11 rounded-xl bg-card border border-border/80 flex items-center justify-center text-primary shadow-sm">
              <GraduationCap
                size={22}
                className="text-indigo-400"
              />
            </div>

          </div>

          <div>

            <div className="flex items-center gap-2">

              <h2 className="font-display font-bold text-lg text-ink tracking-tight">
                Student
                <span className="text-indigo-400">
                  Predict
                </span>
              </h2>

              <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-md">
                AI v2.4
              </span>

            </div>

            <span className="text-xs text-muted">
              Advanced Neural Performance Engine
            </span>

          </div>

        </div>

        <div className="flex items-center gap-3">

          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-400 bg-card border border-border/80 px-3 py-1.5 rounded-full shadow-2xs">

            <Activity
              size={13}
              className="text-indigo-400 animate-pulse"
            />

            <span>
              Inference Latency: ~42ms
            </span>

          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3.5 py-1.5 shadow-2xs">

            <span className="relative flex h-2 w-2">

              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />

              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />

            </span>

            System Operational

          </div>

        </div>

      </header>

      <main className="relative max-w-7xl mx-auto px-6 md:px-12 pt-8">

        {/* HERO */}

        <section className="text-center py-10 max-w-3xl mx-auto animate-fade-in-up">

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-card border border-border text-xs font-medium text-indigo-300 mb-4 shadow-2xs">

            <Sparkles
              size={14}
              className="text-indigo-400"
            />

            <span>
              Machine Learning Powered Student Success Analytics
            </span>

          </div>

          <h1 className="font-display font-bold text-3xl md:text-5xl text-ink mb-4 tracking-tight leading-tight">

            Predict Academic Outcomes with{" "}

            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Precision Intelligence
            </span>

          </h1>

          <p className="text-muted text-sm md:text-base leading-relaxed max-w-2xl mx-auto">

            Input student metrics including study patterns, attendance records,
            and baseline evaluations to generate high-confidence performance
            forecasts instantly.

          </p>

        </section>

        {/* METRICS */}

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10 animate-fade-in-up [animation-delay:60ms]">

          {[
            {
              label: "Total Predictions",
              value: Math.round(totalAnim),
              suffix: "",
              Icon: ListChecks,
              tint: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
            },
            {
              label: "Pass",
              value: Math.round(passAnim),
              suffix: "",
              Icon: CheckCircle2,
              tint: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
            },
            {
              label: "Fail",
              value: Math.round(failAnim),
              suffix: "",
              Icon: XCircle,
              tint: "bg-rose-500/10 text-rose-400 border-rose-500/20",
            },
            {
              label: "Overall Pass Rate",
              value: rateAnim.toFixed(1),
              suffix: "%",
              Icon: Percent,
              tint: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
            },
          ].map((s) => (

            <div
              key={s.label}
              className="group relative bg-card border border-border/80 rounded-2xl p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-500/5"
            >

              <div className="flex items-center justify-between mb-3">

                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  {s.label}
                </span>

                <div
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center ${s.tint} transition-transform duration-300 group-hover:scale-110`}
                >
                  <s.Icon size={18} />
                </div>

              </div>

              <h2 className="font-display text-3xl font-bold text-ink tabular-nums">

                {s.value}

                {s.suffix}

              </h2>

            </div>

          ))}

        </section>

        {/* FORM + RESULT */}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">

          {/* FORM PANEL */}

          <section className="lg:col-span-7 bg-card border border-border/80 rounded-2xl p-6 md:p-8 shadow-sm transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/5 animate-fade-in-up [animation-delay:120ms]">

            <div className="flex items-center justify-between pb-5 mb-6 border-b border-border/80">

              <div>

                <h3 className="font-display font-bold text-lg text-ink tracking-tight">
                  Student Record Parameters
                </h3>

                <p className="text-xs text-muted mt-0.5">
                  Provide complete inputs for higher prediction accuracy
                </p>

              </div>

              <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">

                <BookOpen size={18} />

              </div>

            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                {/* STUDY HOURS */}

                <div className="flex flex-col gap-1.5">

                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">

                    <Clock3
                      size={13}
                      className="text-indigo-400"
                    />

                    Study Hours (Daily)

                  </label>

                  <input
                    type="number"
                    step="0.1"
                    name="study_hours"
                    value={formData.study_hours}
                    onChange={handleChange}
                    placeholder="e.g. 6.5"
                    min="0"
                    max="24"
                    required
                    className="bg-surface/50 border border-border rounded-xl px-4 py-3 text-sm text-ink placeholder-slate-600 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 hover:border-slate-600 transition-all duration-200"
                  />

                </div>

                {/* ATTENDANCE */}

                <div className="flex flex-col gap-1.5">

                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">

                    <TrendingUp
                      size={13}
                      className="text-indigo-400"
                    />

                    Attendance Rate (%)

                  </label>

                  <input
                    type="number"
                    name="attendance"
                    value={formData.attendance}
                    onChange={handleChange}
                    placeholder="e.g. 88"
                    min="0"
                    max="100"
                    required
                    className="bg-surface/50 border border-border rounded-xl px-4 py-3 text-sm text-ink placeholder-slate-600 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 hover:border-slate-600 transition-all duration-200"
                  />

                </div>

                {/* PREVIOUS SCORE */}

                <div className="flex flex-col gap-1.5">

                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">

                    <ShieldCheck
                      size={13}
                      className="text-indigo-400"
                    />

                    Previous Exam Score

                  </label>

                  <input
                    type="number"
                    name="previous_score"
                    value={formData.previous_score}
                    onChange={handleChange}
                    placeholder="e.g. 75"
                    min="0"
                    max="100"
                    required
                    className="bg-surface/50 border border-border rounded-xl px-4 py-3 text-sm text-ink placeholder-slate-600 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 hover:border-slate-600 transition-all duration-200"
                  />

                </div>

                {/* ASSIGNMENT */}

                <div className="flex flex-col gap-1.5">

                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">

                    <ClipboardCheck
                      size={13}
                      className="text-indigo-400"
                    />

                    Assignment Score

                  </label>

                  <input
                    type="number"
                    name="assignment_score"
                    value={formData.assignment_score}
                    onChange={handleChange}
                    placeholder="e.g. 82"
                    min="0"
                    max="100"
                    required
                    className="bg-surface/50 border border-border rounded-xl px-4 py-3 text-sm text-ink placeholder-slate-600 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 hover:border-slate-600 transition-all duration-200"
                  />

                </div>

                {/* SLEEP */}

                <div className="flex flex-col gap-1.5">

                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">

                    <Moon
                      size={13}
                      className="text-indigo-400"
                    />

                    Sleep Hours (Daily)

                  </label>

                  <input
                    type="number"
                    step="0.1"
                    name="sleep_hours"
                    value={formData.sleep_hours}
                    onChange={handleChange}
                    placeholder="e.g. 7.5"
                    min="0"
                    max="24"
                    required
                    className="bg-surface/50 border border-border rounded-xl px-4 py-3 text-sm text-ink placeholder-slate-600 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 hover:border-slate-600 transition-all duration-200"
                  />

                </div>

                {/* INTERNET */}

                <div className="flex flex-col gap-1.5">

                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">

                    <Wifi
                      size={13}
                      className="text-indigo-400"
                    />

                    Internet Access

                  </label>

                  <select
                    name="internet_access"
                    value={formData.internet_access}
                    onChange={handleChange}
                    className="bg-surface/50 border border-border rounded-xl px-4 py-3 text-sm text-ink outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 hover:border-slate-600 transition-all duration-200 cursor-pointer"
                  >

                    <option value="1">
                      Available (Yes)
                    </option>

                    <option value="0">
                      Not Available (No)
                    </option>

                  </select>

                </div>

                {/* EXTRA CLASSES */}

                <div className="flex flex-col gap-1.5 sm:col-span-2">

                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">

                    <Users
                      size={13}
                      className="text-indigo-400"
                    />

                    Enrolled in Extra Tuition / Classes

                  </label>

                  <select
                    name="extra_classes"
                    value={formData.extra_classes}
                    onChange={handleChange}
                    className="bg-surface/50 border border-border rounded-xl px-4 py-3 text-sm text-ink outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 hover:border-slate-600 transition-all duration-200 cursor-pointer"
                  >

                    <option value="1">
                      Enrolled (Yes)
                    </option>

                    <option value="0">
                      Not Enrolled (No)
                    </option>

                  </select>

                </div>

              </div>

              {/* ERROR */}

              {error && (

                <div className="px-4 py-3 bg-rose-500/10 border border-rose-500/20 border-l-4 border-l-rose-500 text-rose-400 text-xs rounded-xl animate-shake">

                  {error}

                </div>

              )}

              {/* BUTTONS */}

              <div className="flex items-center gap-3 pt-2">

                <button
                  type="button"
                  onClick={resetForm}
                  className="cursor-pointer flex items-center justify-center gap-2 border border-border/80 text-muted bg-surface/40 rounded-xl px-5 py-3.5 text-sm font-medium hover:border-slate-600 hover:bg-surface hover:text-ink active:scale-95 transition-all duration-200"
                >

                  <RotateCcw size={15} />

                  Reset

                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="cursor-pointer group relative flex-1 flex items-center justify-center gap-2 overflow-hidden bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 text-white font-semibold rounded-xl py-3.5 text-sm shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 transition-all duration-200"
                >

                  <span className="pointer-events-none absolute inset-0 -translate-x-full skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

                  <Sparkles
                    size={16}
                    className="relative"
                  />

                  <span className="relative">

                    {loading
                      ? "Running Neural Inference..."
                      : "Execute Prediction"}

                  </span>

                </button>

              </div>

            </form>

          </section>

          {/* RESULT PANEL */}

          <section className="lg:col-span-5 bg-card border border-border/80 rounded-2xl p-6 md:p-8 flex flex-col justify-between shadow-sm transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/5 animate-fade-in-up [animation-delay:160ms]">

            <div>

              <div className="flex items-center justify-between pb-5 mb-6 border-b border-border/80">

                <div>

                  <h3 className="font-display font-bold text-lg text-ink tracking-tight">
                    Inference Output
                  </h3>

                  <p className="text-xs text-muted mt-0.5">
                    Real-time predictive telemetry
                  </p>

                </div>

                <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">

                  <Layers size={18} />

                </div>

              </div>

            </div>

            {/* EMPTY STATE */}

            {!result && !loading && (

              <div className="flex-1 flex flex-col items-center justify-center text-center py-12">

                <div className="w-20 h-20 rounded-2xl bg-surface border border-border flex items-center justify-center text-slate-600 mb-4 shadow-inner">

                  <GraduationCap
                    size={32}
                    className="text-slate-500"
                  />

                </div>

                <h3 className="font-display font-bold text-base text-ink mb-1">
                  Awaiting Telemetry
                </h3>

                <p className="text-xs text-muted max-w-[260px] leading-relaxed">

                  Submit student academic records to compute algorithmic
                  performance prediction.

                </p>

              </div>

            )}

            {/* LOADING */}

            {loading && (

              <div className="flex-1 flex flex-col items-center justify-center text-center py-12">

                <div className="relative w-16 h-16 mb-5">

                  <div className="absolute inset-0 rounded-full border-2 border-border" />

                  <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-indigo-500 animate-spin" />

                  <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-cyan-400 animate-spin [animation-duration:1.2s] [animation-direction:reverse]" />

                </div>

                <h3 className="font-display font-bold text-base text-ink mb-1">
                  Evaluating Neural Weights...
                </h3>

                <p className="text-xs text-muted">

                  Analyzing performance metrics against standard dataset
                  vectors.

                </p>

              </div>

            )}

            {/* RESULT */}

            {result && (

              <div className="flex-1 flex flex-col items-center justify-center text-center py-4">

                <div className="relative w-[160px] h-[160px] mb-6">

                  {isPass && (

                    <>

                      <span className="absolute inset-0 rounded-full border border-emerald-500/40 animate-pulse-ring" />

                      <span className="absolute inset-0 rounded-full border border-emerald-500/30 animate-pulse-ring [animation-delay:0.8s]" />

                    </>

                  )}

                  <svg
                    viewBox="0 0 160 160"
                    className="w-full h-full -rotate-90"
                  >

                    <circle
                      cx="80"
                      cy="80"
                      r={R}
                      fill="none"
                      stroke="#1e2230"
                      strokeWidth="10"
                    />

                    <circle
                      cx="80"
                      cy="80"
                      r={R}
                      fill="none"
                      stroke={
                        isPass
                          ? "#10b981"
                          : "#f43f5e"
                      }
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={CIRC}
                      strokeDashoffset={dashOffset}
                      style={{
                        transition:
                          "stroke-dashoffset 1s cubic-bezier(0.22,1,0.36,1)",
                      }}
                    />

                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center">

                    <span className="font-display text-3xl font-bold text-ink tabular-nums">

                      {Math.round(confidenceAnim)}%

                    </span>

                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted mt-0.5">

                      Confidence

                    </span>

                  </div>

                </div>

                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted mb-1">
                  Final Model Judgment
                </span>

                <h2
                  className={`font-display text-3xl font-black tracking-tight mb-3 animate-pop-in ${
                    isPass
                      ? "bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent"
                      : "text-rose-500"
                  }`}
                >

                  {result.prediction}

                </h2>

                <p className="text-xs text-muted max-w-[280px] leading-relaxed bg-surface/50 border border-border/60 p-3 rounded-xl">

                  {isPass
                    ? "Model indicates strong trajectory. Student exhibits high probability of course completion."
                    : "At-risk warning: Student metrics suggest requirement for immediate tutoring and intervention."}

                </p>

              </div>

            )}

            <div className="pt-4 border-t border-border/80 flex items-center justify-between text-[11px] text-muted">

              <span>
                Model: Gradient Boosting Classifier
              </span>

              <span className="text-indigo-400 font-medium">
                Secure Endpoint
              </span>

            </div>

          </section>

        </div>

        {/* HISTORY */}

        <section className="bg-card border border-border/80 rounded-2xl p-6 md:p-8 shadow-sm transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/5 animate-fade-in-up [animation-delay:200ms]">

          <div className="flex items-center justify-between pb-5 mb-6 border-b border-border/80">

            <div>

              <h3 className="font-display font-bold text-lg text-ink tracking-tight">
                Recent Prediction Audit Trail
              </h3>

              <p className="text-xs text-muted mt-0.5">
                Chronological log of queries performed in this session
              </p>

            </div>

            <span className="text-xs font-medium px-3 py-1 rounded-full bg-surface border border-border text-muted">

              {history.length} Records Logged

            </span>

          </div>

          {history.length === 0 ? (

            <div className="text-center py-10 text-xs text-muted">

              No historical predictions recorded in current session state.

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full text-left text-xs border-collapse">

                <thead>

                  <tr className="border-b border-border/80 text-muted uppercase tracking-wider text-[10px]">

                    <th className="px-4 py-3 font-semibold">
                      Timestamp
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Attendance
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Prev Score
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Assignment
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Outcome
                    </th>

                    <th className="px-4 py-3 font-semibold">
                      Confidence
                    </th>

                  </tr>

                </thead>

                <tbody className="divide-y divide-border/60">

                  {history.map((item) => (

                    <tr
                      key={item.id}
                      className={`transition-all duration-200 hover:bg-indigo-500/5 ${
                        item.id === justAddedId
                          ? "bg-indigo-500/10 animate-fade-in-up"
                          : ""
                      }`}
                    >

                      <td className="px-4 py-3.5 text-muted font-mono">
                        {item.date}
                      </td>

                      <td className="px-4 py-3.5 font-medium text-ink">
                        {item.attendance}%
                      </td>

                      <td className="px-4 py-3.5 font-medium text-ink">
                        {item.previous_score}
                      </td>

                      <td className="px-4 py-3.5 font-medium text-ink">
                        {item.assignment_score}
                      </td>

                      <td className="px-4 py-3.5">

                        <span
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold tracking-wide ${
                            item.prediction === "PASS"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                          }`}
                        >

                          {item.prediction}

                        </span>

                      </td>

                      <td className="px-4 py-3.5 font-semibold text-ink">
                        {item.confidence}%
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </main>

      {/* FOOTER */}

      <footer className="relative text-center text-xs text-muted pt-10 border-t border-border/40 mt-12">

        <p>
          StudentPredict Enterprise System • Secured Machine Learning
          Intelligence
        </p>

      </footer>

    </div>
  );
}

export default App;