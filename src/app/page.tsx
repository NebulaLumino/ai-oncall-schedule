"use client";
import { useState } from "react";
function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("## ")) return <h2 key={i} className="text-xl font-bold text-white mt-7 mb-3">{trimmed.replace("## ","")}</h2>;
    if (trimmed.startsWith("### ")) return <h3 key={i} className="text-base font-bold text-amber-300 mt-4 mb-2">{trimmed.replace("### ","")}</h3>;
    if (trimmed.startsWith("- ")) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1 list-disc">{trimmed.replace("- ","")}</li>;
    if (/^\d+\.\s/.test(trimmed)) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1">{trimmed.replace(/^\d+\.\s/,"")}</li>;
    if (trimmed === "") return <div key={i} className="h-2" />;
    return <p key={i} className="text-slate-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
  });
}
export default function Home() {
  const [members, setMembers] = useState("");
  const [rotation, setRotation] = useState("weekly");
  const [startDate, setStartDate] = useState("");
  const [coverage, setCoverage] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const generate = async () => {
    if (!members.trim()) { setError("Enter team members."); return; }
    setLoading(true); setError(""); setResult(""); setDone(false);
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ members, rotation, startDate, coverage }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Generation failed."); return; }
      setResult(data.result); setDone(true);
    } catch { setError("Failed to connect."); } finally { setLoading(false); }
  };
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-950/80 backdrop-blur"><div className="max-w-4xl mx-auto px-6 py-5 flex items-center gap-3"><span className="text-3xl">📅</span><div><h1 className="text-xl font-bold text-white">On-Call Schedule Generator</h1><p className="text-xs text-slate-400">Balanced rotations · Timezone-aware · DeepSeek</p></div></div></header>
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div className="text-center"><h2 className="text-3xl font-extrabold text-white">Generate On-Call Schedules 📅</h2><p className="text-slate-400 text-sm max-w-md mx-auto mt-1">Enter team members and requirements → get balanced rotation schedules with handoff notes.</p></div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-5">
          <div><label className="text-white font-semibold text-sm block mb-2">👥 Team Members * (one per line with timezone)</label><textarea value={members} onChange={(e) => setMembers(e.target.value)} rows={6} placeholder={"Alice Chen - alice@company.com - US/Pacific (PST)\nBob Martinez - bob@company.com - US/Eastern (EST)\nCarol Singh - carol@company.com - Europe/London (GMT)\nDavid Kim - david@company.com - Asia/Tokyo (JST)" } className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-white font-semibold text-sm block mb-2">🔄 Rotation Type</label><select value={rotation} onChange={(e) => setRotation(e.target.value)} className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"><option value="weekly" className="bg-slate-900">Weekly</option><option value="bi-weekly" className="bg-slate-900">Bi-weekly</option><option value="monthly" className="bg-slate-900">Monthly</option></select></div>
            <div><label className="text-white font-semibold text-sm block mb-2">📅 Start Date</label><input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" /></div>
          </div>
          <div><label className="text-white font-semibold text-sm block mb-2">🕐 Coverage Hours / Notes</label><input value={coverage} onChange={(e) => setCoverage(e.target.value)} placeholder="e.g. 24/7 coverage, primary + secondary on-call" className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400" /></div>
          {error && <div className="bg-red-900/30 border border-red-500/30 rounded-xl px-4 py-3 text-red-300 text-sm">{error}</div>}
          <button onClick={generate} disabled={loading} className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 disabled:from-slate-600 disabled:to-slate-600 text-white font-bold py-3 rounded-xl transition-all">{loading ? "Generating..." : "Generate Schedule 📅"}</button>
        </div>
        {done && result && <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4"><div className="flex items-center justify-between"><h3 className="text-white font-bold text-lg">📄 Generated Schedule</h3><button onClick={() => navigator.clipboard.writeText(result)} className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold px-4 py-2 rounded-lg text-sm transition-all">Copy 📋</button></div><div className="space-y-1">{renderMarkdown(result)}</div></div>}
      </div>
    </main>
  );
}
