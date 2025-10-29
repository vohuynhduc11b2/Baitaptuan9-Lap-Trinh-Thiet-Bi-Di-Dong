import React, { createContext, useState, useEffect } from "react";
import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("tasks.db");
const API_URL = "https://68cac60b430c4476c34ae5c5.mockapi.io/product";

// Kiểu dữ liệu
export interface Task {
  id: string;
  title: string;
}

interface TaskContextType {
  tasks: Task[];
  fetchTasks: () => void;
  addTask: (text: string) => void;
  updateTask: (id: string, newText: string) => void;
  deleteTask: (id: string) => void;
  editingTask: Task | null;
  setEditingTask: (task: Task | null) => void;
  userName: string;
  setUserName: (name: string) => void;
}

export const TaskContext = createContext<TaskContextType>({} as TaskContextType);

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [userName, setUserName] = useState("");
  
  const fetchTasks =async () => {
      try {
     const res = await fetch(API_URL);
    const data = await res.json();
    setTasks(data);
    } catch (error) {
     console.error("Error fetching tasks:", error);
    }
    try {
      const result = db.getAllSync("SELECT * FROM tasks");
      setTasks(result.map((r: any) => ({ id: String(r.id), title: r.title })));
    } catch (err) {
      console.error("Error fetching tasks:", err);
    }
  };

  useEffect(() => {
    db.execSync(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT
      );
    `);
    fetchTasks();
  }, []);


  const addTask = (text: string) => {
    if (!text.trim()) return;
    try {
      db.runSync("INSERT INTO tasks (title) VALUES (?);", [text]);
      fetchTasks();
    } catch (err) {
      console.error("Error adding task:", err);
    }
  };

  const updateTask = (id: string, newText: string) => {
    try {
      db.runSync("UPDATE tasks SET title = ? WHERE id = ?;", [newText, id]);
      fetchTasks();
    } catch (err) {
      console.error("Error updating task:", err);
    }
  };

  const deleteTask = (id: string) => {
    try {
      db.runSync("DELETE FROM tasks WHERE id = ?;", [id]);
      fetchTasks();
    } catch (err) {
      console.error("Error deleting task:", err);
    }
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        fetchTasks,
        addTask,
        updateTask,
        deleteTask,
        editingTask,
        setEditingTask,
        userName,
        setUserName,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};
