import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { usePuterStore } from "~/lib/puter";
import Navbar from "~/components/Navbar";

interface FeedbackData {
    overallScore: number;
    summary: string;
    strengths: string[];
    weaknesses: string[];
    improvements: string[];
}

interface ResumeData {
    id: string;
    companyName: string;
    jobTitle: string;
    jobDescription: string;
    feedback: FeedbackData | string;
}

const ResumeReview = () => {
    const { id } = useParams();
    const { kv } = usePuterStore();
    const [data, setData] = useState<ResumeData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchResumeData = async () => {
            if (!id) return;
            try {
                const storedData = await kv.get(`resume:${id}`);
                if (storedData) {
                    setData(JSON.parse(storedData));
                }
            } catch (error) {
                console.error("Error fetching resume data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchResumeData();
    }, [id, kv]);

    if (loading) {
        return (
            <main className="bg-[#F8F9FA] min-h-screen flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-slate-200 border-t-purple-600 rounded-full animate-spin"></div>
            </main>
        );
    }

    if (!data) {
        return (
            <main className="bg-[#F8F9FA] min-h-screen text-slate-800">
                <Navbar />
                <div className="max-w-xl mx-auto text-center py-20 px-4">
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">No Analysis Found</h2>
                    <p className="text-slate-500 mb-6">The requested resume record could not be retrieved.</p>
                    <Link to="/upload" className="bg-purple-600 text-white px-5 py-2.5 rounded-xl font-medium shadow-sm hover:opacity-95 transition">
                        Upload New Resume
                    </Link>
                </div>
            </main>
        );
    }

    // Safely parse feedback object
    let feedback: FeedbackData = {
        overallScore: 0,
        summary: "No summary provided.",
        strengths: [],
        weaknesses: [],
        improvements: []
    };

    if (data.feedback) {
        if (typeof data.feedback === "string") {
            try {
                feedback = JSON.parse(data.feedback);
            } catch (e) {
                // fallback
            }
        } else {
            feedback = data.feedback;
        }
    }

    const score = feedback.overallScore || 0;

    return (
        <main className="bg-[#F8F9FA] min-h-screen text-slate-800 relative">
            {/* Soft Ambient light background blob */}
            <div className="absolute top-0 left-0 right-0 h-[450px] bg-gradient-to-b from-purple-100/30 via-pink-50/10 to-transparent pointer-events-none z-0" />

            <Navbar />

            <section className="max-w-5xl mx-auto px-4 py-12 relative z-10">
                
                {/* 🔙 Back navigation link */}
                <div className="mb-6">
                    <Link to="/" className="inline-flex items-center text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-purple-600 transition gap-1.5">
                        ← Back to Dashboard
                    </Link>
                </div>

                {/* Header Profile Summary Grid */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white border border-slate-200/60 rounded-3xl p-8 shadow-sm shadow-slate-100 mb-8 gap-6">
                    <div>
                        <span className="text-xs font-bold tracking-widest uppercase text-purple-600 bg-purple-50 px-3 py-1 rounded-full">
                            {data.companyName || "Target Company"}
                        </span>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight mt-2">
                            {data.jobTitle || "Job Title"}
                        </h1>
                        <p className="text-slate-400 text-xs font-medium mt-1">
                            ID Reference: <span className="font-mono text-slate-500">{data.id.substring(0, 8)}...</span>
                        </p>
                    </div>

                    {/* Score Badge container */}
                    <div className="flex items-center gap-4 bg-slate-50 border border-slate-100 rounded-2xl p-4 min-w-[200px] justify-between">
                        <div>
                            <p className="text-[11px] font-bold tracking-wider uppercase text-slate-400">ATS Score</p>
                            <p className="text-xs text-slate-500 font-medium mt-0.5">Based on target metrics</p>
                        </div>
                        <div className="text-right">
                            <span className="text-4xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                                {score}
                            </span>
                            <span className="text-slate-400 text-sm font-semibold">/100</span>
                        </div>
                    </div>
                </div>

                {/* Main Content Sections split */}
                <div className="grid grid-cols-1 gap-6">
                    
                    {/* 1. AI Analysis Summary Card */}
                    <div className="bg-white border border-slate-200/60 rounded-2xl p-7 shadow-sm shadow-slate-100">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                            <span className="w-1.5 h-3.5 bg-blue-500 rounded-full"></span>
                            AI Analysis Summary
                        </h3>
                        <p className="text-slate-600 text-sm font-medium leading-relaxed">
                            {feedback.summary || "Summary could not be structured by AI."}
                        </p>
                    </div>

                    {/* 2. Key Strengths & Weaknesses side-by-side row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        {/* Strengths box */}
                        <div className="bg-white border border-slate-200/60 rounded-2xl p-7 shadow-sm shadow-slate-100">
                            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                Key Strengths
                            </h3>
                            {feedback.strengths && feedback.strengths.length > 0 ? (
                                <ul className="flex flex-col gap-2.5">
                                    {feedback.strengths.map((item, idx) => (
                                        <li key={idx} className="text-slate-600 text-sm font-medium flex items-start gap-2">
                                            <span className="text-emerald-500 mt-0.5">✓</span>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-slate-400 text-xs italic font-medium">No direct strengths identified.</p>
                            )}
                        </div>

                        {/* Weaknesses / Areas of Improvement box */}
                        <div className="bg-white border border-slate-200/60 rounded-2xl p-7 shadow-sm shadow-slate-100">
                            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                                Missing Keywords / Weaknesses
                            </h3>
                            {feedback.weaknesses && feedback.weaknesses.length > 0 ? (
                                <ul className="flex flex-col gap-2.5">
                                    {feedback.weaknesses.map((item, idx) => (
                                        <li key={idx} className="text-slate-600 text-sm font-medium flex items-start gap-2">
                                            <span className="text-rose-500 mt-0.5">•</span>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-slate-400 text-xs italic font-medium">No major missing criteria noted.</p>
                            )}
                        </div>

                    </div>

                    {/* 3. Actionable Tips to Improve */}
                    <div className="bg-white border border-slate-200/60 rounded-2xl p-7 shadow-sm shadow-slate-100">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                            <span className="w-1.5 h-3.5 bg-purple-500 rounded-full"></span>
                            Actionable Tips to Improve
                        </h3>
                        {feedback.improvements && feedback.improvements.length > 0 ? (
                            <ol className="flex flex-col gap-3 list-decimal pl-4">
                                {feedback.improvements.map((item, idx) => (
                                    <li key={idx} className="text-slate-600 text-sm font-medium leading-relaxed pl-1 marker:text-purple-600 marker:font-bold">
                                        {item}
                                    </li>
                                ))}
                            </ol>
                        ) : (
                            <p className="text-slate-400 text-xs italic font-medium">No custom recommendations provided.</p>
                        )}
                    </div>

                </div>

            </section>
        </main>
    );
};

export default ResumeReview;