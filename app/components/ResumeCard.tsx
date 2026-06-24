import { Link } from "react-router";
import ScoreCircle from "~/components/ScoreCircle";
import { useEffect, useState } from "react";
import { usePuterStore } from "~/lib/puter";

// Type definitions safely handled
interface Resume {
    id: string;
    companyName?: string;
    jobTitle?: string;
    imagePath: string;
    feedback?: any;
}

const ResumeCard = ({ resume }: { resume: Resume }) => {
    const { id, companyName, jobTitle, feedback, imagePath } = resume;
    const { fs } = usePuterStore();
    const [resumeUrl, setResumeUrl] = useState('');

    useEffect(() => {
        let isMounted = true;
        const loadResume = async () => {
            try {
                if (!imagePath) return;
                const blob = await fs.read(imagePath);
                if (!blob) return;
                let url = URL.createObjectURL(blob);
                if (isMounted) setResumeUrl(url);
            } catch (error) {
                console.error("Failed to load resume image:", error);
            }
        }

        loadResume();
        return () => {
            isMounted = false;
        };
    }, [imagePath]);

    // 🛠️ Safe Extraction for overallScore (Fixes the crash)
    let finalScore = 0;
    if (feedback) {
        if (typeof feedback === 'string') {
            try {
                const parsed = JSON.parse(feedback);
                finalScore = parsed?.overallScore || 0;
            } catch (e) {
                console.error("Error parsing feedback string in card", e);
            }
        } else if (typeof feedback === 'object') {
            finalScore = feedback?.overallScore || 0;
        }
    }

    return (
        <Link to={`/resume/${id}`} className="resume-card animate-in fade-in duration-1000">
            <div className="resume-card-header">
                <div className="flex flex-col gap-2 max-w-[70%]">
                    {companyName ? (
                        <h2 className="!text-black font-bold break-words line-clamp-1">{companyName}</h2>
                    ) : null}
                    {jobTitle ? (
                        <h3 className="text-lg break-words text-gray-500 line-clamp-1">{jobTitle}</h3>
                    ) : null}
                    {!companyName && !jobTitle && (
                        <h2 className="!text-black font-bold">Resume Analysis</h2>
                    )}
                </div>
                <div className="flex-shrink-0">
                    {/* Safe dynamic score passed instead of direct property access */}
                    <ScoreCircle score={finalScore} />
                </div>
            </div>
            
            {resumeUrl && (
                <div className="gradient-border animate-in fade-in duration-1000">
                    <div className="w-full h-full">
                        <img
                            src={resumeUrl}
                            alt="resume thumbnail"
                            className="w-full h-[350px] max-sm:h-[200px] object-cover object-top"
                        />
                    </div>
                </div>
            )}
        </Link>
    )
}

export default ResumeCard;