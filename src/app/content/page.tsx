"use client";

import { useState } from "react";
import { useGlobalContext } from "@/contexts";
import { useRouter } from "next/navigation";

export default function ContentListPage() {
  const { contentList, setContentList } = useGlobalContext();
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | "published" | "draft">("all");
  const handleCreate = () => {
    const newContent = {
      id: Date.now().toString(),
      title: "Untitled",
      status: "draft" as const,
      content: "",
      image: null as { src: string; alt: string } | null, // ✅ เก็บแค่รูปเดียว
      updatedAt: new Date().toISOString().split("T")[0],
    };
    setContentList([...contentList, newContent]);
    router.push(`/editor/${newContent.id}`);
  };

  const filteredContents = contentList.filter((item) => {
    const matchTitle = item.title.toLowerCase().includes(search.toLowerCase());
    const matchStatus = status === "all" || item.status === status;
    return matchTitle && matchStatus;
  });

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Content List</h1>
        <button
          onClick={handleCreate}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md shadow hover:bg-blue-700"
        >
          + Create
        </button>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <input
          type="text"
          placeholder="Search by title..."
          className="flex-1 border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="w-44 border border-gray-300 rounded-md px-3 py-2 text-sm"
          value={status}
          onChange={(e) =>
            setStatus(e.target.value as "all" | "published" | "draft")
          }
        >
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left text-sm font-semibold">
                Title
              </th>
              <th className="px-4 py-2 text-left text-sm font-semibold">
                Status
              </th>
              <th className="px-4 py-2 text-left text-sm font-semibold">
                Updated At
              </th>
              <th className="px-4 py-2 text-left text-sm font-semibold">
                Image
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredContents.length > 0 ? (
              filteredContents.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => router.push(`/editor/${item.id}`)}
                >
                  <td className="px-4 py-2 text-sm">{item.title}</td>
                  <td className="px-4 py-2 text-sm">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        item.status === "published"
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-sm text-gray-600">
                    {item.updatedAt}
                  </td>
                  <td className="px-4 py-2">
                    {item.image && (
                      <img
                        src={item.image.src || ""}
                        alt={item.image.alt || ""}
                        className="w-12 h-12 object-cover rounded"
                      />
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-sm">
                  No content found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
