import { PriorityBoard } from "@/components/priority/PriorityBoard";
import { useTeams, useTasks } from "@/hooks/useApi";

const Index = () => {
  const { data: teams = [], isLoading: teamsLoading, error: teamsError } = useTeams();
  const { data: tasks = [], isLoading: tasksLoading, error: tasksError } = useTasks();

  if (teamsLoading || tasksLoading) {
    return (
      <div className="min-h-screen bg-gradient-board flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (teamsError || tasksError) {
    return (
      <div className="min-h-screen bg-gradient-board flex items-center justify-center">
        <div className="text-lg text-red-500">
          Error loading data: {(teamsError || tasksError)?.message}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-board">
      <PriorityBoard teams={teams} tasks={tasks} />
    </div>
  );
};

export default Index;
