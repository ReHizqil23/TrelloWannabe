import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

export default function DashboardsPage() {
  const { data: tasks = [], isLoading: loadTasks } = useFetch('/api/tasks');
  const { data: team = [] } = useFetch('/api/team');
  const { data: boards = [] } = useFetch('/api/boards');
  const { data: goals = [] } = useFetch('/api/goals');

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.column_name === 'Ready').length;
  const progress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return (
    <div className="p-8 w-full">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-[#2a2e34]">Dashboard Overview</h1>
        <p className="text-sm text-gray-500 mt-1">Pantau produktivitas dan data tim kamu di sini.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Boards</CardDescription>
            <CardTitle className="text-3xl">{boards.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" size="sm">
              <Link to="/tasks">Lihat semua</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Tasks</CardDescription>
            <CardTitle className="text-3xl">{totalTasks}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">{completedTasks} selesai di kolom Ready</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Team Members</CardDescription>
            <CardTitle className="text-3xl">{team.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" size="sm">
              <Link to="/team">Lihat tim</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Goals</CardDescription>
            <CardTitle className="text-3xl">{goals.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" size="sm">
              <Link to="/goals">Lihat goals</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Task Completion</CardTitle>
            <CardDescription>
              {completedTasks} dari {totalTasks} tugas selesai
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={progress} />
            <div className="text-sm font-bold text-[#2a2e34]">{progress}%</div>
            {loadTasks && (
              <p className="text-xs text-blue-500 font-bold animate-pulse">Memuat data...</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Goals Progress</CardTitle>
            <CardDescription>Progress tiap goals</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {goals.length === 0 ? (
              <p className="text-sm text-gray-500 italic">Belum ada goals.</p>
            ) : (
              goals.slice(0, 5).map((g) => (
                <div key={g.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-gray-700">{g.title}</span>
                    <span className="text-gray-500">{g.progress || 0}%</span>
                  </div>
                  <Progress value={Number(g.progress) || 0} />
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}