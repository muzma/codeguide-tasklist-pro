import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TaskItem, Task } from './TaskItem';
import { AddTaskForm } from './AddTaskForm';
import { CheckCircle2, Circle, List, Loader2 } from 'lucide-react';

interface TaskListProps {
  tasks: Task[];
  isLoading: boolean;
  onAddTask: (data: { title: string; description?: string }) => void;
  onToggleComplete: (id: string, completed: boolean) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  isAddingTask?: boolean;
}

export function TaskList({
  tasks,
  isLoading,
  onAddTask,
  onToggleComplete,
  onEdit,
  onDelete,
  isAddingTask = false,
}: TaskListProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'completed'>('all');
  
  const filteredTasks = tasks.filter(task => {
    switch (activeTab) {
      case 'active':
        return !task.is_completed;
      case 'completed':
        return task.is_completed;
      default:
        return true;
    }
  });

  const activeTasks = tasks.filter(task => !task.is_completed);
  const completedTasks = tasks.filter(task => task.is_completed);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading Tasks
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with stats */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Tasks</h2>
          <div className="flex gap-2 mt-2">
            <Badge variant="secondary" className="gap-1">
              <Circle className="h-3 w-3" />
              {activeTasks.length} active
            </Badge>
            <Badge variant="secondary" className="gap-1">
              <CheckCircle2 className="h-3 w-3" />
              {completedTasks.length} completed
            </Badge>
          </div>
        </div>
      </div>

      {/* Add Task Form */}
      <AddTaskForm onSubmit={onAddTask} isLoading={isAddingTask} />

      {/* Task List */}
      {tasks.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <List className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No tasks yet</h3>
            <p className="text-muted-foreground text-center max-w-sm">
              Get started by adding your first task above. Tasks help you stay organized and focused.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all" className="gap-2">
              All ({tasks.length})
            </TabsTrigger>
            <TabsTrigger value="active" className="gap-2">
              Active ({activeTasks.length})
            </TabsTrigger>
            <TabsTrigger value="completed" className="gap-2">
              Completed ({completedTasks.length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="all" className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filteredTasks.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-8">
                    <p className="text-muted-foreground">No tasks found</p>
                  </CardContent>
                </Card>
              ) : (
                filteredTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggleComplete={onToggleComplete}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))
              )}
            </AnimatePresence>
          </TabsContent>
          
          <TabsContent value="active" className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filteredTasks.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-8">
                    <Circle className="h-8 w-8 text-muted-foreground mb-2" />
                    <p className="text-muted-foreground">No active tasks</p>
                  </CardContent>
                </Card>
              ) : (
                filteredTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggleComplete={onToggleComplete}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))
              )}
            </AnimatePresence>
          </TabsContent>
          
          <TabsContent value="completed" className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filteredTasks.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-8">
                    <CheckCircle2 className="h-8 w-8 text-muted-foreground mb-2" />
                    <p className="text-muted-foreground">No completed tasks</p>
                  </CardContent>
                </Card>
              ) : (
                filteredTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggleComplete={onToggleComplete}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))
              )}
            </AnimatePresence>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}