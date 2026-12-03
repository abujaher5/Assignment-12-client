import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Swal from "sweetalert2";
import {
  FaArrowRight,
  FaHeartPulse,
  FaMagnifyingGlass,
  FaMicroscope,
  FaPenToSquare,
  FaPlus,
  FaTrash,
  FaVial,
  FaXRay,
  FaXmark,
} from "react-icons/fa6";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

const categoryMeta = {
  pathology: {
    label: "Pathology",
    icon: <FaMicroscope />,
    badge: "text-blue-700 dark:text-blue-400",
  },
  radiology: {
    label: "Radiology",
    icon: <FaXRay />,
    badge: "text-violet-700 dark:text-violet-400",
  },
  imaginary: {
    label: "Imaging",
    icon: <FaHeartPulse />,
    badge: "text-rose-700 dark:text-rose-400",
  },
};

const categoryPills = [
  { value: "All", label: "All Tests" },
  { value: "pathology", label: "Pathology" },
  { value: "radiology", label: "Radiology" },
  { value: "imaginary", label: "Imaging" },
];

const ManageTests = () => {
  const axiosSecure = useAxiosSecure();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const { data: tests = [], refetch, isLoading } = useQuery({
    queryKey: ["tests"],
    queryFn: async () => {
      const res = await axiosSecure.get("/tests");
      return res.data;
    },
  });

  const filteredTests = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return tests.filter((test) => {
      const matchesCategory =
        categoryFilter === "All" || test.category === categoryFilter;
      const matchesSearch =
        !query ||
        test.name?.toLowerCase().includes(query) ||
        test.testDetails?.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [tests, searchTerm, categoryFilter]);

  const handleDelete = (test) => {
    Swal.fire({
      title: "Delete this test?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      const res = await axiosSecure.delete(`/tests/${test._id}`);
      if (res.data.deletedCount > 0) {
        refetch();
        Swal.fire({
          title: "Deleted!",
          text: `${test.name} has been deleted.`,
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    });
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-xl text-white shadow-lg shadow-blue-200 dark:shadow-blue-900/30">
            <FaVial />
          </span>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">
              Manage Tests
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Update pricing and details across {tests.length} diagnostic tests.
            </p>
          </div>
        </div>
        <Link
          to="/dashboard/addATest"
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition-all duration-300 hover:-translate-y-0.5 dark:shadow-blue-900/30"
        >
          <FaPlus className="text-xs" /> Add Test
        </Link>
      </div>

      <div className="space-y-4 rounded-3xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-5">
        <div className="relative w-full sm:max-w-md">
          <FaMagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search tests by name or details..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-11 pr-10 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-blue-50 focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-900/40 dark:text-white dark:focus:bg-slate-900 dark:focus:ring-blue-500/20"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
            >
              <FaXmark />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {categoryPills.map((pill) => (
            <button
              key={pill.value}
              type="button"
              onClick={() => setCategoryFilter(pill.value)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 ${
                categoryFilter === pill.value
                  ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-200 dark:shadow-blue-900/30"
                  : "bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-600 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {!isLoading && (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Showing{" "}
          <span className="font-bold text-slate-700 dark:text-white">
            {filteredTests.length}
          </span>{" "}
          {filteredTests.length === 1 ? "test" : "tests"}
        </p>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="h-80 animate-pulse rounded-3xl border border-slate-100 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
            />
          ))}
        </div>
      ) : filteredTests.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white py-16 text-center dark:border-slate-700 dark:bg-slate-800/40">
          <FaVial className="text-5xl text-slate-300 dark:text-slate-600" />
          <p className="mt-4 text-base font-semibold text-slate-600 dark:text-slate-300">
            {tests.length === 0 ? "No tests added yet" : "No tests found"}
          </p>
          <p className="mt-1 text-sm text-slate-400">
            {tests.length === 0
              ? "Add your first diagnostic test to get started."
              : "Try a different search term or category."}
          </p>
          {tests.length === 0 && (
            <Link
              to="/dashboard/addATest"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:-translate-y-0.5 dark:shadow-blue-900/30"
            >
              Add Test <FaArrowRight className="text-xs" />
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredTests.map((test) => {
            const meta = categoryMeta[test.category] || {
              label: test.category || "General",
              icon: <FaVial />,
              badge: "text-slate-700 dark:text-slate-300",
            };
            return (
              <article
                key={test._id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg shadow-slate-200/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30"
              >
                <div className="relative h-44 overflow-hidden bg-slate-100 dark:bg-slate-900/40">
                  <img
                    src={test.image}
                    alt={test.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent" />
                  <span
                    className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold shadow-sm backdrop-blur ${meta.badge}`}
                  >
                    {meta.icon}
                    {meta.label}
                  </span>
                  <span className="absolute bottom-3 right-3 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white shadow-md">
                    ৳ {test.price}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-1 text-base font-bold text-slate-800 dark:text-white">
                    {test.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-slate-500 dark:text-slate-400">
                    {test.testDetails || "No description added."}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-700">
                    <Link
                      to={`/dashboard/updateTestInfo/${test._id}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-400"
                    >
                      <FaPenToSquare /> Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(test)}
                      className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-400"
                    >
                      <FaTrash /> Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default ManageTests;
