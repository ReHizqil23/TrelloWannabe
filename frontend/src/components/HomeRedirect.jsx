import { Navigate } from "react-router-dom";
import LandingPage from "@/pages/LandingPage";
import { useAuth } from "@/hooks/useAuth";

export default function HomeRedirect() {
    const { token, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center font-bold">
                Memuat...
            </div>
        )
    }

    return token ? <Navigate to="/dashboards" replace /> : <LandingPage/>;
}