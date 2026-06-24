import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route("auth", "routes/auth.tsx"),
    route("wipe", "routes/wipe.tsx"),
    
    // 👑 CRITICAL FIX: "upload" ko strictly dynamic ":id" se PEHLE rakhein
    route("upload", "routes/upload.tsx"),
    
    // Dynamic route hamesha sabse niche hona chahiye
    route("resume/:id", "routes/resume.tsx"),
] satisfies RouteConfig;