// src/lib/api.ts
import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:5108", // your API port
});

export const TASKS_URL = "/api/TodoTasks";