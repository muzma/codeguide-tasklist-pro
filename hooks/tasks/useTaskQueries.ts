import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Task } from '@/components/tasks';
import { toast } from '@/hooks/use-toast';

const API_BASE = '/api/tasks';

// Query keys
export const taskKeys = {
  all: ['tasks'] as const,
  lists: () => [...taskKeys.all, 'list'] as const,
  list: () => [...taskKeys.lists(), 'all'] as const,
  details: () => [...taskKeys.all, 'detail'] as const,
  detail: (id: string) => [...taskKeys.details(), id] as const,
};

// Fetch all tasks
export function useGetTasks() {
  return useQuery({
    queryKey: taskKeys.list(),
    queryFn: async (): Promise<Task[]> => {
      const response = await fetch(API_BASE);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch tasks');
      }
      
      const data = await response.json();
      return data.tasks;
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
  });
}

// Create new task
export function useAddTask() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: { title: string; description?: string }) => {
      const response = await fetch(API_BASE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to create task');
      }
      
      const result = await response.json();
      return result.task as Task;
    },
    onMutate: async (newTask) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: taskKeys.list() });
      
      // Snapshot the previous value
      const previousTasks = queryClient.getQueryData<Task[]>(taskKeys.list());
      
      // Optimistically update to the new value
      const optimisticTask: Task = {
        ...newTask,
        id: `temp-${Date.now()}`,
        user_id: 'current-user',
        is_completed: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      queryClient.setQueryData<Task[]>(taskKeys.list(), 
        previousTasks ? [optimisticTask, ...previousTasks] : [optimisticTask]
      );
      
      return { previousTasks };
    },
    onError: (error, variables, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousTasks) {
        queryClient.setQueryData(taskKeys.list(), context.previousTasks);
      }
      
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create task',
        variant: 'destructive',
      });
    },
    onSuccess: () => {
      toast({
        title: 'Success',
        description: 'Task created successfully',
      });
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: taskKeys.list() });
    },
  });
}

// Update task
export function useUpdateTask() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...updateData }: { id: string } & Partial<Task>) => {
      const response = await fetch(`${API_BASE}/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to update task');
      }
      
      const result = await response.json();
      return result.task as Task;
    },
    onMutate: async ({ id, ...updateData }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: taskKeys.list() });
      
      // Snapshot the previous value
      const previousTasks = queryClient.getQueryData<Task[]>(taskKeys.list());
      
      // Optimistically update to the new value
      if (previousTasks) {
        queryClient.setQueryData<Task[]>(taskKeys.list(), 
          previousTasks.map(task => 
            task.id === id 
              ? { ...task, ...updateData, updated_at: new Date().toISOString() }
              : task
          )
        );
      }
      
      return { previousTasks };
    },
    onError: (error, variables, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousTasks) {
        queryClient.setQueryData(taskKeys.list(), context.previousTasks);
      }
      
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update task',
        variant: 'destructive',
      });
    },
    onSuccess: (_, variables) => {
      const isToggleComplete = 'is_completed' in variables;
      toast({
        title: 'Success',
        description: isToggleComplete 
          ? (variables.is_completed ? 'Task marked as completed' : 'Task marked as active')
          : 'Task updated successfully',
      });
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: taskKeys.list() });
    },
  });
}

// Delete task
export function useDeleteTask() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`${API_BASE}/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to delete task');
      }
      
      return id;
    },
    onMutate: async (id) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: taskKeys.list() });
      
      // Snapshot the previous value
      const previousTasks = queryClient.getQueryData<Task[]>(taskKeys.list());
      
      // Optimistically remove the task
      if (previousTasks) {
        queryClient.setQueryData<Task[]>(taskKeys.list(), 
          previousTasks.filter(task => task.id !== id)
        );
      }
      
      return { previousTasks };
    },
    onError: (error, variables, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousTasks) {
        queryClient.setQueryData(taskKeys.list(), context.previousTasks);
      }
      
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete task',
        variant: 'destructive',
      });
    },
    onSuccess: () => {
      toast({
        title: 'Success',
        description: 'Task deleted successfully',
      });
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: taskKeys.list() });
    },
  });
}