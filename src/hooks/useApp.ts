import { useQuery } from "@tanstack/react-query";
import { getApps } from "../api/graphApi";
export const useApps = () =>
useQuery({
  queryKey: ["apps"],
  queryFn: getApps,
});