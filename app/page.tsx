"use client"

import { Hero } from '@/components/ui/animated-hero'
import { TaskList } from '@/components/tasks'
import { useGetTasks, useAddTask, useUpdateTask, useDeleteTask } from '@/hooks/tasks/useTaskQueries'
import { useUser } from '@clerk/nextjs'
import { Task } from '@/components/tasks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckSquare, ListTodo, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export default function Home() {
  const { isSignedIn, isLoaded } = useUser()
  
  // Task queries and mutations
  const { data: tasks = [], isLoading } = useGetTasks()
  const addTaskMutation = useAddTask()
  const updateTaskMutation = useUpdateTask()
  const deleteTaskMutation = useDeleteTask()

  const handleAddTask = (data: { title: string; description?: string }) => {
    addTaskMutation.mutate(data)
  }

  const handleToggleComplete = (id: string, completed: boolean) => {
    updateTaskMutation.mutate({ 
      id, 
      is_completed: completed 
    })
  }

  const handleEdit = (task: Task) => {
    // For now, we'll implement basic editing
    const newTitle = prompt('Edit task title:', task.title)
    if (newTitle && newTitle !== task.title) {
      updateTaskMutation.mutate({ 
        id: task.id, 
        title: newTitle 
      })
    }
  }

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTaskMutation.mutate(id)
    }
  }

  // Show loading state while Clerk auth is loading
  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  // If user is not signed in, show landing page
  if (!isSignedIn) {
    return (
      <div className="w-full">
        <Hero />
        
        {/* Features section */}
        <div className="container mx-auto py-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className="text-center">
              <CardHeader>
                <CheckSquare className="h-12 w-12 mx-auto mb-4 text-primary" />
                <CardTitle>Task Management</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Create, organize, and track your tasks with our intuitive task management system. 
                  Mark tasks as complete and stay productive.
                </p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardHeader>
                <ListTodo className="h-12 w-12 mx-auto mb-4 text-primary" />
                <CardTitle>Full-Stack Experience</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Built with modern technologies including Next.js, Supabase, and Clerk for a 
                  secure and scalable application experience.
                </p>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardHeader>
                <ArrowRight className="h-12 w-12 mx-auto mb-4 text-primary" />
                <CardTitle>Get Started</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Ready to boost your productivity? Sign in to start managing your tasks today.
                </p>
                <Link href="/sign-in">
                  <Button className="w-full">
                    Sign In to Continue
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  // User is signed in - show task management interface
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My Tasks</h1>
          <p className="text-muted-foreground">
            Manage your tasks and stay organized with our simple task management tool.
          </p>
        </div>
        
        <TaskList
          tasks={tasks}
          isLoading={isLoading}
          onAddTask={handleAddTask}
          onToggleComplete={handleToggleComplete}
          onEdit={handleEdit}
          onDelete={handleDelete}
          isAddingTask={addTaskMutation.isPending}
        />
      </div>
    </div>
  )
}