// src/App.tsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, TASKS_URL } from "./lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Trash2, Plus } from "lucide-react";
import { Toaster, toast } from "sonner";

const taskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  isCompleted: z.boolean().default(false),
});

type Task = {
  id: number;
  title: string;
  description?: string;
  isCompleted: boolean;
};

export default function App() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
  queryKey: ["tasks"],  // ← keep exactly like this
  queryFn: () => api.get(TASKS_URL).then((res) => res.data),
})

  const addMutation = useMutation({
    mutationFn: (data: { title: string; description?: string }) =>
      api.post(TASKS_URL, { ...data, isCompleted: false }),
    onSuccess: () => {
  queryClient.invalidateQueries({ queryKey: ["tasks"] }); // ← EXACT SAME KEY
  toast.success("Task added!");
  setOpen(false);
},
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isCompleted }: { id: number; isCompleted: boolean }) =>
      api.put(`${TASKS_URL}/${id}`, { id, isCompleted: !isCompleted }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`${TASKS_URL}/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task deleted!");
    },
  });

  const form = useForm<{ title: string; description?: string }>({
    resolver: zodResolver(taskSchema.omit({ isCompleted: true })),
    defaultValues: { title: "", description: "" },
  });

  const onSubmit = (data: { title: string; description?: string }) => {
    addMutation.mutate(data);
    form.reset();
  };

  return (
    <>
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-bold">My Tasks</h1>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" /> Add Task
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Task</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Title</FormLabel>
                          <FormControl>
                            <Input placeholder="Buy milk..." {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Input placeholder="Add details..." {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full">
                      Add Task
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          {isLoading ? (
            <div className="text-center text-muted-foreground">Loading...</div>
          ) : tasks.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-xl text-muted-foreground">No tasks yet. Add one!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {tasks.map((task) => (
                <Card key={task.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={task.isCompleted}
                        onCheckedChange={() =>
                          toggleMutation.mutate({ id: task.id, isCompleted: task.isCompleted })
                        }
                      />
                      <div>
                        <span
                          className={`text-lg block ${
                            task.isCompleted ? "line-through text-muted-foreground" : ""
                          }`}
                        >
                          {task.title}
                        </span>
                        {task.description && (
                          <span className="text-sm text-muted-foreground">{task.description}</span>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(task.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
      <Toaster />
    </>
  );
}