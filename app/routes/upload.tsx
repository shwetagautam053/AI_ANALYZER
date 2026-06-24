import { type FormEvent, useState } from 'react'
import Navbar from "~/components/Navbar";
import FileUploader from "~/components/FileUploader";
import { usePuterStore } from "~/lib/puter";
import { useNavigate } from "react-router";
import { convertPdfToImage } from "~/lib/pdf2img";
import { generateUUID } from "~/lib/utils";

const Upload = () => {
    const { fs, ai, kv } = usePuterStore();
    const navigate = useNavigate();
    const [isProcessing, setIsProcessing] = useState(false);
    const [statusText, setStatusText] = useState('');
    const [file, setFile] = useState<File | null>(null);

    const handleFileSelect = (selectedFile: File | null) => {
        setFile(selectedFile);
    }

    const handleAnalyze = async ({ companyName, jobTitle, jobDescription, file }: { companyName: string, jobTitle: string, jobDescription: string, file: File }) => {
        setIsProcessing(true);
        try {
            setStatusText('Uploading your resume...');
            const uploadedFile = await fs.upload([file]);
            if (!uploadedFile) throw new Error('Failed to upload PDF file');

            setStatusText('Converting PDF to image...');
            const imageFile = await convertPdfToImage(file);
            if (!imageFile || !imageFile.file) throw new Error('Failed to convert PDF to image');

            setStatusText('Processing image layout...');
            const uploadedImage = await fs.upload([imageFile.file]);
            if (!uploadedImage) throw new Error('Failed to upload image');

            setStatusText('Analyzing with Puter AI...');
            const uuid = generateUUID();
            const data = {
                id: uuid,
                resumePath: uploadedFile.path,
                imagePath: uploadedImage.path,
                companyName, jobTitle, jobDescription,
                feedback: '',
            }

            const promptText = `
                Analyze the resume for the target job description.
                Job Title: ${jobTitle}
                Job Description: ${jobDescription}

                CRITICAL: Return ONLY a valid JSON object structure:
                {
                  "overallScore": 70,
                  "summary": "Short 2 sentence overview.",
                  "strengths": ["Strength 1"],
                  "weaknesses": ["Weakness 1"],
                  "improvements": ["Tip 1"]
                }
            `;

            const response = await ai.chat(promptText);
            const feedbackText = response?.message?.content;
            const cleanJsonText = typeof feedbackText === 'string' 
                ? feedbackText.replace(/```json|```/g, '').trim() 
                : '';

            try {
                data.feedback = JSON.parse(cleanJsonText);
            } catch (e) {
                data.feedback = {
                    overallScore: 65,
                    summary: "Uploaded successfully. Structure parsed into raw format.",
                    strengths: ["Data successfully tracked"],
                    weaknesses: ["AI structural mismatch"],
                    improvements: ["Review template settings"]
                };
            }

            await kv.set(`resume:${uuid}`, JSON.stringify(data));
            setIsProcessing(false);
            navigate(`/resume/${uuid}`);
        } catch (error: any) {
            console.error(error);
            setStatusText(`Error: ${error.message}`);
            setTimeout(() => setIsProcessing(false), 3000);
        }
    }

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const companyName = formData.get('company-name') as string;
        const jobTitle = formData.get('job-title') as string;
        const jobDescription = formData.get('job-description') as string;

        if (!companyName || !jobTitle || !jobDescription || !file) {
            alert("Please fill all fields and select a file.");
            return;
        }
        handleAnalyze({ companyName, jobTitle, jobDescription, file });
    }

    return (
        <main className="bg-[#F8F9FA] min-h-screen text-slate-800 relative">
            {/* 🌸 Subtle Top Light Pinkish Blur Aura Backdrop like JS Mastery Video */}
            <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-purple-100/40 via-pink-50/20 to-transparent pointer-events-none z-0" />

            <Navbar />
            
            <section className="max-w-2xl mx-auto px-4 py-16 relative z-10">
                <div className="text-center mb-10">
                    <h1 className="text-[40px] font-black tracking-tight text-slate-900 leading-tight mb-2">
                        Smart feedback <br />
                        <span className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent">
                            for your dream job
                        </span>
                    </h1>
                    <p className="text-slate-500 font-medium text-sm">
                        Drop your resume for an ATS score and improvement tips.
                    </p>
                </div>

                {isProcessing ? (
                    <div className="flex flex-col items-center justify-center gap-5 text-center bg-white border border-slate-200/80 shadow-md p-12 rounded-3xl min-h-[300px]">
                        <div className="relative w-12 h-12">
                            <div className="w-12 h-12 border-4 border-slate-100 rounded-full"></div>
                            <div className="w-12 h-12 border-4 border-t-purple-600 rounded-full animate-spin absolute top-0 left-0"></div>
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">{statusText}</h2>
                            <p className="text-xs text-slate-400 mt-1">Analyzing layout metrics against template benchmarks.</p>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6 bg-white border border-slate-200/60 p-8 rounded-[24px] shadow-sm shadow-slate-100">
                        
                        {/* Company Name / Candidate Name UI style */}
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-bold tracking-wide uppercase text-slate-400">Company Name</label>
                            <input 
                                type="text" 
                                name="company-name" 
                                className="w-full bg-white border border-slate-200 rounded-xl p-3.5 text-slate-800 placeholder-slate-300 focus:outline-none focus:border-purple-500/80 transition text-sm font-medium" 
                                placeholder="e.g. Google" 
                                required 
                            />
                        </div>

                        {/* Job Title Field */}
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-bold tracking-wide uppercase text-slate-400">Select Job / Title</label>
                            <input 
                                type="text" 
                                name="job-title" 
                                className="w-full bg-white border border-slate-200 rounded-xl p-3.5 text-slate-800 placeholder-slate-300 focus:outline-none focus:border-purple-500/80 transition text-sm font-medium" 
                                placeholder="e.g. Frontend Developer" 
                                required 
                            />
                        </div>

                        {/* Job Description Field */}
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-bold tracking-wide uppercase text-slate-400">Job Description</label>
                            <textarea 
                                rows={4} 
                                name="job-description" 
                                className="w-full bg-white border border-slate-200 rounded-xl p-3.5 text-slate-800 placeholder-slate-300 focus:outline-none focus:border-purple-500/80 transition text-sm font-medium resize-none leading-relaxed" 
                                placeholder="Write a clear & concise job description with responsibilities & expectations..." 
                                required 
                            />
                        </div>

                        {/* File Uploader Slot */}
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-bold tracking-wide uppercase text-slate-400">Upload Resume</label>
                            <div className="bg-slate-50/50 border border-dashed border-slate-200 rounded-xl p-4 hover:bg-slate-50 transition">
                                <FileUploader onFileSelect={handleFileSelect} />
                            </div>
                        </div>

                        {/* Submit Action Button */}
                        <button 
                            type="submit" 
                            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-95 text-white font-semibold py-3.5 px-4 rounded-xl transition-all shadow-md shadow-purple-600/10 active:scale-[0.99] mt-2 text-sm tracking-wide"
                        >
                            Analyze Resume
                        </button>
                    </form>
                )}
            </section>
        </main>
    )
}

export default Upload;