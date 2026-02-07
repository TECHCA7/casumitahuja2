import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { Plus, Calendar, User, Trash2, Edit, CheckCircle } from "lucide-react";
import { format } from "date-fns";

interface Task {
  id: string;
  title: string;
  description: string | null;
  assigned_to: string | null;
  created_by: string;
  priority: string;
  status: string;
  due_date: string | null;
  client_id: string | null;
  created_at: string;
}

interface StaffMember {
  id: string;
  full_name: string | null;
}

const DUMMY_STAFF: StaffMember[] = [
  { id: "demo-user-001", full_name: "CA Sumit Ahuja" },
  { id: "staff-1", full_name: "Ravi Kumar" },
  { id: "staff-2", full_name: "Priya Singh" },
];

const DUMMY_TASKS: Task[] = [
  {
    id: "task-001",
    title: "File ITR for Rajesh Sharma",
    description: "Complete ITR filing for AY 2025-26",
    assigned_to: "staff-1",
    created_by: "demo-user-001",
    priority: "high",
    status: "pending",
    due_date: "2026-03-31",
    client_id: "client-001",
    created_at: "2026-01-10T10:00:00Z",
  },
  {
    id: "task-002",
    title: "Prepare Audit Report - Priya Enterprises",
    description: "Statutory audit for FY 2025-26",
    assigned_to: "demo-user-001",
    created_by: "demo-user-001",
    priority: "urgent",
    status: "pending",
    due_date: "2026-02-28",
    client_id: "client-002",
    created_at: "2026-01-15T14:00:00Z",
  },
  {
    id: "task-003",
    title: "GST Return Filing - Jan 2026",
    description: "File GSTR-3B for all clients",
    assigned_to: "staff-2",
    created_by: "demo-user-001",
    priority: "medium",
    status: "completed",
    due_date: "2026-02-20",
    client_id: null,
    created_at: "2026-01-20T09:00:00Z",
  },
];

export default function OfficeTasks() {
  const { user } = useAuth();
  const { isAdmin } = useUserRole();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    assigned_to: "",
    priority: "medium",
    due_date: "",
  });

  useEffect(() => {
    if (user) {
      setTimeout(() => {
        setTasks(DUMMY_TASKS);
        setStaffMembers(DUMMY_STAFF);
        setLoading(false);
      }, 200);
    }
  }, [user, isAdmin]);

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      toast({ title: "Title is required", variant: "destructive" });
      return;
    }

    const taskData = {
      title: formData.title,
      description: formData.description || null,
      assigned_to: isAdmin ? (formData.assigned_to || null) : user?.id || null,
      priority: formData.priority,
      due_date: formData.due_date || null,
    };

    if (editingTask) {
      setTasks(tasks.map(t => t.id === editingTask.id ? { ...t, ...taskData } : t));
      toast({ title: "Task updated successfully" });
    } else {
      const newTask: Task = {
        ...taskData,
        id: "task-" + Date.now(),
        created_by: user?.id || "",
        status: "pending",
        client_id: null,
        created_at: new Date().toISOString(),
      };
      setTasks([newTask, ...tasks]);
      toast({ title: "Task created successfully" });
    }

    resetForm();
    setIsDialogOpen(false);
  };

  const handleDelete = async (id: string) => {
    const taskToDelete = tasks.find(t => t.id === id);
    if (!taskToDelete) return;

    if (!isAdmin && taskToDelete.created_by !== user?.id) {
      toast({ title: "You can only delete your own tasks", variant: "destructive" });
      return;
    }
    setTasks(tasks.filter(t => t.id !== id));
    toast({ title: "Task deleted" });
  };

  const toggleStatus = async (task: Task) => {
    const canToggle = isAdmin || task.assigned_to === user?.id;
    if (!canToggle) {
      toast({ title: "You can only update status of tasks assigned to you", variant: "destructive" });
      return;
    }
    const newStatus = task.status === "completed" ? "pending" : "completed";
    setTasks(tasks.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
  };

  const resetForm = () => {
    setFormData({ title: "", description: "", assigned_to: "", priority: "medium", due_date: "" });
    setEditingTask(null);
  };

  const openEditDialog = (task: Task) => {
    if (!isAdmin && task.created_by !== user?.id) {
      toast({ title: "You can only edit your own tasks", variant: "destructive" });
      return;
    }
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || "",
      assigned_to: task.assigned_to || "",
      priority: task.priority,
      due_date: task.due_date || "",
    });
    setIsDialogOpen(true);
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === "all") return true;
    if (filter === "my") return task.assigned_to === user?.id;
    return task.status === filter;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-red-500";
      case "high": return "bg-orange-500";
      case "medium": return "bg-yellow-500";
      case "low": return "bg-green-500";
      default: return "bg-gray-500";
    }
  };

  const getStaffName = (id: string | null) => {
    if (!id) return "Unassigned";
    const staff = staffMembers.find((s) => s.id === id);
    return staff?.full_name || "Unknown";
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Office Tasks</h1>
          <p className="text-muted-foreground mt-1">Manage and assign work to staff members</p>
        </div>

        <div className="flex gap-2">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tasks</SelectItem>
              <SelectItem value="my">My Tasks</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>

          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                New Task
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingTask ? "Edit Task" : "Create New Task"}</DialogTitle>
                <DialogDescription>Fill in the details for the task</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label>Title *</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Task title"
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Task description"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {isAdmin && (
                    <div>
                      <Label>Assign To</Label>
                      <Select value={formData.assigned_to} onValueChange={(v) => setFormData({ ...formData, assigned_to: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select staff" />
                        </SelectTrigger>
                        <SelectContent>
                          {staffMembers.map((staff) => (
                            <SelectItem key={staff.id} value={staff.id}>
                              {staff.full_name || "Unnamed"}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <div className={isAdmin ? "" : "col-span-2"}>
                    <Label>Priority</Label>
                    <Select value={formData.priority} onValueChange={(v) => setFormData({ ...formData, priority: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label>Due Date</Label>
                  <Input
                    type="date"
                    value={formData.due_date}
                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  />
                </div>
                <Button onClick={handleSubmit} className="w-full">
                  {editingTask ? "Update Task" : "Create Task"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8">Loading tasks...</div>
      ) : filteredTasks.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>No tasks found. Create your first task!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredTasks.map((task) => (
            <Card key={task.id} className={task.status === "completed" ? "bg-muted/30" : ""}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleStatus(task)}
                      disabled={!isAdmin && task.assigned_to !== user?.id}
                      className="transition-transform active:scale-95 focus:outline-none"
                      title={task.status === "completed" ? "Mark as pending" : "Mark as completed"}
                    >
                      {task.status === "completed" ? (
                        <CheckCircle className="w-6 h-6 text-white fill-green-600" />
                      ) : (
                        <div className="w-6 h-6 rounded-full border-2 border-muted-foreground hover:border-green-600 transition-colors" />
                      )}
                    </button>
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle className={`text-lg ${task.status === "completed" ? "text-muted-foreground line-through" : ""}`}>
                          {task.title}
                        </CardTitle>
                        {task.status === "completed" && (
                          <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-100">
                            Completed
                          </Badge>
                        )}
                      </div>
                      {task.description && (
                        <CardDescription className="mt-1">{task.description}</CardDescription>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={`${getPriorityColor(task.priority)} text-white`}>
                      {task.priority}
                    </Badge>
                    {(isAdmin || task.created_by === user?.id) && (
                      <>
                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(task)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(task.id)}>
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    {getStaffName(task.assigned_to)}
                  </div>
                  {task.due_date && (
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {format(new Date(task.due_date), "MMM dd, yyyy")}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
