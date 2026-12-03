import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Swal from "sweetalert2";
import {
  FaArrowRight,
  FaCalendarDays,
  FaClock,
  FaLocationDot,
  FaMagnifyingGlass,
  FaPenToSquare,
  FaPlus,
  FaStethoscope,
  FaTrash,
  FaUserDoctor,
  FaXmark,
} from "react-icons/fa6";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

const ManageDoctor = () => {
  const axiosSecure = useAxiosSecure();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: doctors = [], refetch, isLoading } = useQuery({
    queryKey: ["doctors"],
    queryFn: async () => {
      const res = await axiosSecure.get("/doctors");
      return res.data;
    },
  });

  const filteredDoctors = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return doctors;
    return doctors.filter((doctor) => {
      return (
        doctor.name?.toLowerCase().includes(query) ||
        doctor.specialize?.toLowerCase().includes(query) ||
        doctor.location?.toLowerCase().includes(query) ||
        doctor.email?.toLowerCase().includes(query)
      );
    });
  }, [doctors, searchTerm]);

  const handleDelete = (doctor) => {
    Swal.fire({
      title: "Delete this doctor?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      const res = await axiosSecure.delete(`/doctors/${doctor._id}`);
      if (res.data.deletedCount > 0) {
        refetch();
        Swal.fire({
          title: "Deleted!",
          text: `${doctor.name} has been deleted.`,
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
            <FaUserDoctor />
          </span>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">
              Manage Doctors
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Update profiles and schedules for {doctors.length} doctors.
            </p>
          </div>
        </div>
        <Link
          to="/dashboard/addADoctor"
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition-all duration-300 hover:-translate-y-0.5 dark:shadow-blue-900/30"
        >
          <FaPlus className="text-xs" /> Add Doctor
        </Link>
      </div>

      <div className="rounded-3xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-5">
        <div className="relative w-full sm:max-w-md">
          <FaMagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search doctors by name, speciality, location..."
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
      </div>

      {!isLoading && (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Showing{" "}
          <span className="font-bold text-slate-700 dark:text-white">
            {filteredDoctors.length}
          </span>{" "}
          {filteredDoctors.length === 1 ? "doctor" : "doctors"}
        </p>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="h-96 animate-pulse rounded-3xl border border-slate-100 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
            />
          ))}
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white py-16 text-center dark:border-slate-700 dark:bg-slate-800/40">
          <FaUserDoctor className="text-5xl text-slate-300 dark:text-slate-600" />
          <p className="mt-4 text-base font-semibold text-slate-600 dark:text-slate-300">
            {doctors.length === 0 ? "No doctors added yet" : "No doctors found"}
          </p>
          <p className="mt-1 text-sm text-slate-400">
            {doctors.length === 0
              ? "Add your first doctor profile to get started."
              : "Try a different search term."}
          </p>
          {doctors.length === 0 && (
            <Link
              to="/dashboard/addADoctor"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:-translate-y-0.5 dark:shadow-blue-900/30"
            >
              Add Doctor <FaArrowRight className="text-xs" />
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredDoctors.map((doctor) => (
            <article
              key={doctor._id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg shadow-slate-200/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30"
            >
              <div className="relative h-52 overflow-hidden bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-slate-700 dark:to-slate-800">
                {doctor.image ? (
                  <img
                    src={doctor.image}
                    alt={doctor.name}
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-300 dark:text-slate-600">
                    <FaUserDoctor className="text-6xl" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-transparent to-transparent" />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-blue-700 shadow-sm backdrop-blur dark:text-blue-400">
                  <FaStethoscope />
                  {doctor.specialize || "Consultant"}
                </span>
                <div className="absolute inset-x-4 bottom-3">
                  <h3 className="line-clamp-1 text-lg font-bold text-white drop-shadow">
                    {doctor.name}
                  </h3>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <p className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                  {doctor.email || "No email linked"}
                </p>

                <div className="mt-4 space-y-2.5 border-t border-dashed border-slate-200 pt-4 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">
                  <p className="flex items-start gap-2.5">
                    <FaLocationDot className="mt-0.5 shrink-0 text-blue-500" />
                    <span className="line-clamp-1">
                      {doctor.location || "Location not specified"}
                    </span>
                  </p>
                  <p className="flex items-start gap-2.5">
                    <FaCalendarDays className="mt-0.5 shrink-0 text-blue-500" />
                    <span className="line-clamp-1">
                      {doctor.availableOn || "Days not specified"}
                    </span>
                  </p>
                  <p className="flex items-start gap-2.5">
                    <FaClock className="mt-0.5 shrink-0 text-blue-500" />
                    <span className="line-clamp-1">
                      {doctor.availableTime || "Time not specified"}
                    </span>
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-700">
                  <Link
                    to={`/dashboard/updateDoctorInfo/${doctor._id}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-400"
                  >
                    <FaPenToSquare /> Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(doctor)}
                    className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-400"
                  >
                    <FaTrash /> Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default ManageDoctor;
