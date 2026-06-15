import { useQuery } from "@tanstack/react-query";
import { getGraph } from "../api/graphApi";

export const useGraph = (appId: string) =>
  useQuery({
    queryKey: [
      "graph",
      appId,
    ],

  queryFn: () =>
    getGraph(appId),

  enabled: !!appId,
});