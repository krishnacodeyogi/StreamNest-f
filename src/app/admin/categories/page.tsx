"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Plus } from "lucide-react";
import type { Category } from "@/types";

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [newCategory, setNewCategory] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => adminApi.getCategories().then((r) => r.data.data),
  });

  const createMutation = useMutation({
    mutationFn: () => adminApi.createCategory({ name: newCategory }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      setNewCategory("");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteCategory(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-categories"] }),
  });

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Categories</h1>

      <div className="flex gap-2 mb-6">
        <Input
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          placeholder="New category name"
          onKeyDown={(e) => e.key === "Enter" && newCategory && createMutation.mutate()}
        />
        <Button variant="primary" onClick={() => newCategory && createMutation.mutate()} disabled={createMutation.isPending}>
          <Plus size={16} className="mr-1" /> Add
        </Button>
      </div>

      {isLoading ? (
        <p className="text-zinc-500">Loading...</p>
      ) : (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
          {data?.categories?.map((cat: Category) => (
            <div key={cat._id} className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 last:border-0">
              <div>
                <p className="font-medium">{cat.name}</p>
                <p className="text-xs text-zinc-500">/{cat.slug}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => confirm("Delete category?") && deleteMutation.mutate(cat._id)}
                className="text-red-400 hover:text-red-300"
              >
                <Trash2 size={15} />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
