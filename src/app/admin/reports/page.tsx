"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { timeAgo } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import type { Report } from "@/types";

export default function AdminReportsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-reports-list"],
    queryFn: () => adminApi.getReports({ limit: 50 }).then((r) => r.data.data),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => adminApi.updateReport(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-reports-list"] }),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Reports ({data?.pagination?.total || 0})</h1>
      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800 text-left text-sm font-medium text-zinc-400">
                <th className="px-4 py-3">Report</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3 hidden md:table-cell">Status</th>
                <th className="px-4 py-3 hidden lg:table-cell">Date</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.reports?.map((report: Report) => (
                <tr key={report._id} className="border-b border-zinc-800 hover:bg-zinc-800/50">
                  <td className="px-4 py-3">
                    <p className="text-sm capitalize">{report.targetType}</p>
                    <p className="text-xs text-zinc-500">by {(report.reportedBy as any)?.username}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-zinc-400 capitalize">{report.reason.replace("_", " ")}</span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                      report.status === "pending" ? "bg-yellow-500/20 text-yellow-400" :
                      report.status === "actioned" ? "bg-red-500/20 text-red-400" :
                      "bg-zinc-700 text-zinc-400"
                    }`}>{report.status}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-500 hidden lg:table-cell">{timeAgo(report.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {report.status === "pending" && (
                        <>
                          <Button variant="outline" size="sm" onClick={() => updateMutation.mutate({ id: report._id, status: "dismissed" })}>Dismiss</Button>
                          <Button variant="destructive" size="sm" onClick={() => updateMutation.mutate({ id: report._id, status: "actioned" })}>Action</Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
