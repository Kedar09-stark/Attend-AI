import { useState, useEffect } from "react";
import { Search, Filter, Download } from "lucide-react";
import { toast } from "sonner";

interface AttendanceRecord {
  id: number;
  student_id: string;
  student_name: string;
  department: string;
  date: string;
  time: string;
  status: string;
}

interface ApiResponse {
  count: number;
  page: number;
  limit: number;
  results: AttendanceRecord[];
}

const API_BASE_URL = "http://localhost:8000/api/attendance";

export function AttendanceRecords() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recordsPerPage = 10;

  // Fetch attendance records
  const fetchRecords = async (page: number = 1, search: string = "", date: string = "") => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.append("page", page.toString());
      params.append("limit", recordsPerPage.toString());
      if (search) params.append("search", search);
      if (date) params.append("date", date);

      const response = await fetch(`${API_BASE_URL}/?${params}`);
      if (!response.ok) {
        throw new Error("Failed to fetch attendance records");
      }
      const data: ApiResponse = await response.json();
      setRecords(data.results);
      setTotalRecords(data.count);
      setCurrentPage(page);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An error occurred";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Fetch records on component mount
  useEffect(() => {
    fetchRecords(1);
  }, []);

  // Handle search
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  // Handle date filter
  const handleDateFilter = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilterDate(e.target.value);
    setCurrentPage(1);
  };

  // Apply filters and search
  const applyFilters = () => {
    fetchRecords(1, searchTerm, filterDate);
  };

  // Handle export
  const handleExport = () => {
    if (records.length === 0) {
      toast.error("No records to export");
      return;
    }

    try {
      // Create CSV header
      const headers = ["Student ID", "Name", "Department", "Date", "Time", "Status"];
      
      // Create CSV rows
      const rows = records.map((record) => [
        record.student_id,
        record.student_name,
        record.department,
        record.date,
        record.time,
        record.status,
      ]);

      // Combine headers and rows
      const csv = [
        headers.join(","),
        ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
      ].join("\n");

      // Create blob and download
      const blob = new Blob([csv], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `attendance_records_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success("Export complete! Check your downloads.");
    } catch (err) {
      toast.error("Failed to export records");
    }
  };

  const totalPages = Math.ceil(totalRecords / recordsPerPage);

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      fetchRecords(currentPage - 1, searchTerm, filterDate);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      fetchRecords(currentPage + 1, searchTerm, filterDate);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-zinc-900 mb-1">Attendance Records</h2>
          <p className="text-zinc-500">View and manage attendance history</p>
        </div>
        <button
          onClick={handleExport}
          disabled={loading || records.length === 0}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download className="w-5 h-5" />
          Export
        </button>
      </div>

      <div className="bg-white rounded-lg border border-zinc-200">
        <div className="p-6 border-b border-zinc-200">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
              <input
                type="text"
                placeholder="Search by student name or ID..."
                value={searchTerm}
                onChange={handleSearch}
                className="w-full pl-10 pr-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-zinc-500" />
              <input
                type="date"
                value={filterDate}
                onChange={handleDateFilter}
                className="px-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={applyFilters}
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              Search
            </button>
          </div>
        </div>

        {error && (
          <div className="p-6 border-b border-zinc-200 bg-red-50">
            <p className="text-red-600">Error: {error}</p>
          </div>
        )}

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-6 text-center text-zinc-600">
              <p>Loading records...</p>
            </div>
          ) : records.length === 0 ? (
            <div className="p-6 text-center text-zinc-600">
              <p>No attendance records found</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr>
                  <th className="px-6 py-3 text-left text-zinc-700">Student ID</th>
                  <th className="px-6 py-3 text-left text-zinc-700">Name</th>
                  <th className="px-6 py-3 text-left text-zinc-700">Department</th>
                  <th className="px-6 py-3 text-left text-zinc-700">Date</th>
                  <th className="px-6 py-3 text-left text-zinc-700">Time</th>
                  <th className="px-6 py-3 text-left text-zinc-700">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {records.map((record) => (
                  <tr key={`${record.id}-${record.date}`} className="hover:bg-zinc-50">
                    <td className="px-6 py-4 text-zinc-900">{record.student_id}</td>
                    <td className="px-6 py-4 text-zinc-900">{record.student_name}</td>
                    <td className="px-6 py-4 text-zinc-600">{record.department}</td>
                    <td className="px-6 py-4 text-zinc-600">{record.date}</td>
                    <td className="px-6 py-4 text-zinc-600">{record.time}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full capitalize ${
                          record.status.toLowerCase() === "present"
                            ? "bg-green-50 text-green-600"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="p-6 border-t border-zinc-200 flex items-center justify-between">
          <div className="text-zinc-600">
            Showing {records.length} of {totalRecords} records
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePreviousPage}
              disabled={currentPage === 1 || loading}
              className="px-4 py-2 border border-zinc-300 rounded-lg text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => fetchRecords(page, searchTerm, filterDate)}
                disabled={loading}
                className={`px-4 py-2 rounded-lg ${
                  currentPage === page
                    ? "bg-blue-600 text-white"
                    : "border border-zinc-300 text-zinc-700 hover:bg-zinc-50"
                } disabled:opacity-50`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages || loading}
              className="px-4 py-2 border border-zinc-300 rounded-lg text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
