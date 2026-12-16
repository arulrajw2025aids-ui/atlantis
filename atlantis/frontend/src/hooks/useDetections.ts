import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api";

export function useDashboard() {
  return useQuery({ queryKey: ["dashboard"], queryFn: api.getDashboard });
}

export function useDetections(params?: { object_type?: string; priority?: string }) {
  return useQuery({
    queryKey: ["detections", params],
    queryFn: () => api.getDetections(params),
  });
}

export function useSurveys() {
  return useQuery({ queryKey: ["surveys"], queryFn: api.getSurveys });
}
