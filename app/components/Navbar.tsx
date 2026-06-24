import { Link } from "react-router";

const Navbar = () => {
    return (
        <header className="w-full border-b border-neutral-800 bg-neutral-950/50 backdrop-blur-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                
                {/* 🚀 Logo / Brand Name */}
                <div className="flex items-center">
                    <Link to="/" className="text-xl font-black tracking-wider text-white flex items-center gap-2">
                        <span className="bg-gradient-to-r from-blue-500 to-purple-600 px-2.5 py-1 rounded-xl text-sm font-bold">AI</span>
                        RESUMIND
                    </Link>
                </div>

                {/* 🛠️ Navigation Menu & Buttons */}
                <nav className="flex items-center gap-4">
                    {/* Dashboard/Home Link */}
                    <Link 
                        to="/" 
                        className="text-sm font-medium text-neutral-400 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-neutral-900"
                    >
                        Dashboard
                    </Link>

                    {/* 🔥 CRITICAL FIX: "Upload Resume" Button pointing strictly to /upload */}
                    <Link 
                        to="/upload" 
                        className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow-md shadow-blue-600/20 active:scale-95"
                    >
                        Upload Resume
                    </Link>
                </nav>

            </div>
        </header>
    );
};

export default Navbar;