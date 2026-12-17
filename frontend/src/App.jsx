//components
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { Toaster } from '@/components/ui/sonner';
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import { Navigate } from "react-router-dom";

//pages
import TasksPage from "./pages/TasksPage";
import DashboardsPage from "./pages/DashboardsPage";
import ChatPage from "./pages/ChatPage";
import DocsPage from "./pages/DocsPage";
import WhiteboardsPage from "./pages/Whiteboardspage";
import GoalsPage from "./pages/GoalsPage";
import TeamPage from "./pages/teamPage";
import LoginPage from "./pages/LoginPage";
import BoardPage from './pages/BoardPage';
import HomeRedirect from "./components/HomeRedirect";


export default function App() {
  return (
  <AuthProvider>
    <Router>
      <Routes>

        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to ="/" replace/>} />

        <Route element={<ProtectedRoute />}>
         <Route element={<Layout />}>  
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/tasks/:boardId" element={<BoardPage />} />
            <Route path="dashboards" element={<DashboardsPage />} />
            <Route path="/docs/:folderName?" element={<DocsPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/whiteboards" element={<WhiteboardsPage/>} />
            <Route path="/goals" element={<GoalsPage />} />
            <Route path="/team" element={<TeamPage />} />
          </Route>
        </Route>
      </Routes>
    </Router>
    <Toaster richColors position="bottom-right" />
  </AuthProvider>
  );
}