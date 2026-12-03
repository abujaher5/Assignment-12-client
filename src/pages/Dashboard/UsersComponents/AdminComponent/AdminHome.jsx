import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Swal from "sweetalert2";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  FaArrowRight,
  FaCalendarCheck,
  FaCircleCheck,
  FaCircleXmark,
  FaClock,
  FaFileInvoiceDollar,
  FaInbox,
  FaMicroscope,
  FaPlus,
  FaTriangleExclamation,
  FaUserDoctor,
  FaUsers,
  FaVial,
} from "react-icons/fa6";
import useAuth from "../../../../hooks/useAuth";
import useAxiosSecure from "../../../../hooks/useAxiosSecure";

const statusStyles = {
  pending:
    "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  confirmed:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  completed: "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
  cancelled: "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
};

const paymentStyles = {
  Paid: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  Unpaid: "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
};

const statusColors = {
  Pending: "#f59e0b",
  Confirmed: "#10b981",
  Completed: "#3b82f6",
  Cancelled: "#f43f5e",
};

const quickActions = [
  {
    to: "/dashboard/addATest",
    label: "Add Test",
    icon: <FaPlus />,
    tone: "from-blue-600 to-cyan-500",
  },
  {
    to: "/dashboard/addADoctor",
    label: "Add Doctor",
    icon: <FaUserDoctor />,
    tone: "from-violet-500 to-purple-500",
  },
  {
    to: "/dashboard/manageTests",
    label: "Manage Tests",
    icon: <FaVial />,
    tone: "from-emerald-500 to-teal-500",
  },
  {
    to: "/dashboard/manageDoctors",
    label: "Manage Doctors",
    icon: <FaMicroscope />,
    tone: "from-fuchsia-500 to-pink-500",
  },
  {
    to: "/dashboard/allUsers",
    label: "All Users",
    icon: <FaUsers />,
    tone: "from-amber-500 to-orange-500",
  },
  {
    to: "/dashboard/doctorRequests",
    label: "Doctor Requests",
    icon: <FaCalendarCheck />,
    tone: "from-sky-500 to-blue-600",
  },
];

const getWeekTrend = (appointments) => {
  const days = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    days.push({
      label: date.toLocaleDateString("en-US", { weekday: "short" }),
      time: date.getTime(),
      appointments: 0,
    });
  }

  appointments.forEach((appointment) => {
    if (!appointment.createdAt) return;
    const created = new Date(appointment.createdAt);
    if (Number.isNaN(created.getTime())) return;
    created.setHours(0, 0, 0, 0);
    const bucket = days.find((day) => day.time === created.getTime());
    if (bucket) bucket.appointments += 1;
  });

  return days;
};

const AdminHome = () => {
  const axiosSecure = useAxiosSecure();
  const { user } = useAuth();

  const {
    data: users = [],
    isLoading: isUsersLoading,
    refetch: refetchUsers,
  } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const res = await axiosSecure.get("/users");
      return res.data;
    },
  });

  const {
    data: appointments = [],
    isLoading: isAppointmentsLoading,
    refetch: refetchAppointments,
  } = useQuery({
    queryKey: ["allAppointments"],
    queryFn: async () => {
      const res = await axiosSecure.get("/allAppointments");
      return res.data;
    },
  });

  const { data: doctors = [], isLoading: isDoctorsLoading } = useQuery({
    queryKey: ["doctors"],
    queryFn: async () => {
      const res = await axiosSecure.get("/doctors");
      return res.data;
    },
  });

  const { data: tests = [], isLoading: isTestsLoading } = useQuery({
    queryKey: ["tests"],
    queryFn: async () => {
      const res = await axiosSecure.get("/tests");
      return res.data;
    },
  });

  const {
    data: requests = [],
    isLoading: isRequestsLoading,
    refetch: refetchRequests,
  } = useQuery({
    queryKey: ["doctorRequests"],
    queryFn: async () => {
      const res = await axiosSecure.get("/users/doctorRequests/all");
      return res.data;
    },
  });

  const isLoading =
    isAppointmentsLoading ||
    isDoctorsLoading ||
    isTestsLoading ||
    isUsersLoading ||
    isRequestsLoading;

  const patientCount = useMemo(
    () => users.filter((item) => !item.role || item.role === "User").length,
    [users],
  );

  const paidCount = useMemo(
    () =>
      appointments.filter((item) => item.paymentStatus === "Paid").length,
    [appointments],
  );

  const unpaidCount = appointments.length - paidCount;

  const statusData = useMemo(() => {
    const counts = { pending: 0, confirmed: 0, completed: 0, cancelled: 0 };
    appointments.forEach((appointment) => {
      const key = appointment.status || "pending";
      if (counts[key] !== undefined) counts[key] += 1;
      else counts.pending += 1;
    });

    return [
      { name: "Pending", value: counts.pending },
      { name: "Confirmed", value: counts.confirmed },
      { name: "Completed", value: counts.completed },
      { name: "Cancelled", value: counts.cancelled },
    ].filter((item) => item.value > 0);
  }, [appointments]);

  const trendData = useMemo(() => getWeekTrend(appointments), [appointments]);

  const recentAppointments = useMemo(
    () =>
      [...appointments]
        .sort(
          (a, b) =>
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime(),
        )
        .slice(0, 5),
    [appointments],
  );

  const topDoctors = useMemo(() => {
    const map = {};
    appointments.forEach((appointment) => {
      const key = appointment.doctorName || "Unassigned";
      if (!map[key]) {
        map[key] = {
          name: key,
          image: appointment.image,
          specialize: appointment.specialize,
          count: 0,
        };
      }
      map[key].count += 1;
    });
    return Object.values(map)
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
  }, [appointments]);

  const doctorEmails = useMemo(
    () => new Set(doctors.map((doctor) => doctor.email)),
    [doctors],
  );

  const stats = [
    {
      label: "Total Patients",
      value: patientCount,
      icon: <FaUsers />,
      tone: "from-blue-600 to-cyan-500",
    },
    {
      label: "Appointments",
      value: appointments.length,
      icon: <FaCalendarCheck />,
      tone: "from-violet-500 to-purple-500",
    },
    {
      label: "Doctors",
      value: doctors.length,
      icon: <FaUserDoctor />,
      tone: "from-cyan-500 to-teal-500",
    },
    {
      label: "Available Tests",
      value: tests.length,
      icon: <FaVial />,
      tone: "from-fuchsia-500 to-pink-500",
    },
    {
      label: "Pending Requests",
      value: requests.length,
      icon: <FaClock />,
      tone: "from-amber-500 to-orange-500",
    },
    {
      label: "Unpaid Bills",
      value: unpaidCount,
      icon: <FaFileInvoiceDollar />,
      tone: "from-rose-500 to-red-500",
    },
  ];

  const handleRequest = (request, status) => {
    Swal.fire({
      title: status === "approved" ? "Approve request?" : "Reject request?",
      text:
        status === "approved"
          ? `${request.name} will get doctor access.`
          : `${request.name}'s request will be rejected.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: status === "approved" ? "#2563eb" : "#e11d48",
      confirmButtonText: status === "approved" ? "Yes, approve" : "Yes, reject",
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      const res = await axiosSecure.patch(
        `/users/doctorRequest/${request._id}`,
        { status },
      );
      if (res.data.modifiedCount > 0) {
        refetchRequests();
        refetchUsers();
        refetchAppointments();
        Swal.fire({
          position: "top-end",
          icon: "success",
          title:
            status === "approved"
              ? `${request.name} is now a doctor.`
              : "Request rejected.",
          showConfirmButton: false,
          timer: 1500,
        });
      }
    });
  };

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">
              Welcome back, {user?.displayName || "Administrator"}
            </h2>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
              Admin
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Operations overview for Famous Diagnostic Center &middot; {today}
          </p>
        </div>
        <Link
          to="/dashboard/addATest"
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition-all duration-300 hover:-translate-y-0.5 dark:shadow-blue-900/30"
        >
          <FaPlus className="text-xs" /> Add New Test
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-3xl border border-slate-100 bg-white p-5 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30"
          >
            <div className="flex items-center justify-between">
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${stat.tone} text-lg text-white`}
              >
                {stat.icon}
              </span>
              <span className="text-2xl font-extrabold text-slate-800 dark:text-white">
                {isLoading ? "-" : stat.value}
              </span>
            </div>
            <p className="mt-4 text-sm font-semibold text-slate-500 dark:text-slate-400">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white">
                Appointments This Week
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                New bookings received over the last 7 days
              </p>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              {trendData.reduce((total, day) => total + day.appointments, 0)}{" "}
              bookings
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="appointmentsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e2e8f0",
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="appointments"
                  stroke="#2563eb"
                  strokeWidth={3}
                  fill="url(#appointmentsFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30">
          <h3 className="text-base font-bold text-slate-800 dark:text-white">
            Appointment Status
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Current distribution across all bookings
          </p>

          {isAppointmentsLoading ? (
            <div className="mt-4 h-56 animate-pulse rounded-2xl bg-slate-200/60 dark:bg-slate-700" />
          ) : statusData.length === 0 ? (
            <div className="flex h-56 flex-col items-center justify-center text-center">
              <FaCalendarCheck className="text-4xl text-slate-300 dark:text-slate-600" />
              <p className="mt-3 text-sm font-semibold text-slate-500 dark:text-slate-400">
                No appointments yet
              </p>
            </div>
          ) : (
            <>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={45}
                      outerRadius={72}
                      paddingAngle={3}
                    >
                      {statusData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={statusColors[entry.name] || "#94a3b8"}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid #e2e8f0",
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-2 grid grid-cols-2 gap-2">
                {statusData.map((entry) => (
                  <li
                    key={entry.name}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-900/40"
                  >
                    <span className="flex items-center gap-2 font-medium text-slate-600 dark:text-slate-300">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: statusColors[entry.name] }}
                      />
                      {entry.name}
                    </span>
                    <span className="font-bold text-slate-800 dark:text-white">
                      {entry.value}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-base font-bold text-slate-800 dark:text-white">
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {quickActions.map((action) => (
            <Link
              key={action.to}
              to={action.to}
              className="group flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg dark:border-slate-700 dark:bg-slate-800"
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${action.tone} text-base text-white shadow-md transition-transform duration-300 group-hover:scale-110`}
              >
                {action.icon}
              </span>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {action.label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-700">
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white">
                Recent Appointments
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest bookings across the center
              </p>
            </div>
            <Link
              to="/dashboard/allUsers"
              className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              View patients
            </Link>
          </div>

          {isAppointmentsLoading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse rounded-xl bg-slate-200/60 dark:bg-slate-700"
                />
              ))}
            </div>
          ) : recentAppointments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <FaCalendarCheck className="text-5xl text-slate-300 dark:text-slate-600" />
              <p className="mt-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
                No appointments booked yet
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-900/40 dark:text-slate-400">
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Schedule</th>
                    <th>Status</th>
                    <th>Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAppointments.map((appointment) => {
                    const status = appointment.status || "pending";
                    const payment = appointment.paymentStatus || "Unpaid";
                    return (
                      <tr
                        key={appointment._id}
                        className="text-sm text-slate-700 dark:text-slate-200"
                      >
                        <td>
                          <p className="font-semibold">
                            {appointment.patientName || "Walk-in Patient"}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {appointment.patientPhone || appointment.email}
                          </p>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="mask mask-squircle h-9 w-9 overflow-hidden bg-slate-100 dark:bg-slate-700">
                              <img
                                src={appointment.image}
                                alt={appointment.doctorName}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <span className="font-medium">
                              {appointment.doctorName || "Unassigned"}
                            </span>
                          </div>
                        </td>
                        <td>
                          <p className="text-xs font-medium">
                            {appointment.appointmentDate || "—"}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {appointment.appointmentTime || ""}
                          </p>
                        </td>
                        <td>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                              statusStyles[status] || statusStyles.pending
                            }`}
                          >
                            {status}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              paymentStyles[payment] || paymentStyles.Unpaid
                            }`}
                          >
                            {payment}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-100 bg-white shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-700">
              <h3 className="text-base font-bold text-slate-800 dark:text-white">
                Doctor Requests
              </h3>
              <Link
                to="/dashboard/doctorRequests"
                className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                View all
              </Link>
            </div>

            {isRequestsLoading ? (
              <div className="space-y-3 p-5">
                {[1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-16 animate-pulse rounded-xl bg-slate-200/60 dark:bg-slate-700"
                  />
                ))}
              </div>
            ) : requests.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <FaInbox className="text-4xl text-slate-300 dark:text-slate-600" />
                <p className="mt-3 text-sm font-semibold text-slate-500 dark:text-slate-400">
                  No pending requests
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-700">
                {requests.slice(0, 3).map((request) => {
                  const matched = doctorEmails.has(request.email);
                  return (
                    <li key={request._id} className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="mask mask-squircle h-10 w-10 shrink-0 overflow-hidden bg-slate-100 dark:bg-slate-700">
                          <img
                            src={request.image}
                            alt={request.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-800 dark:text-white">
                            {request.name}
                          </p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {request.email}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            matched
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                              : "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                          }`}
                        >
                          {matched ? (
                            <FaCircleCheck />
                          ) : (
                            <FaTriangleExclamation />
                          )}
                          {matched ? "Profile linked" : "No profile"}
                        </span>
                        <button
                          disabled={!matched}
                          onClick={() => handleRequest(request, "approved")}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-500/10 dark:text-emerald-400"
                        >
                          <FaCircleCheck /> Approve
                        </button>
                        <button
                          onClick={() => handleRequest(request, "rejected")}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-100 px-2.5 py-1 text-[10px] font-semibold text-rose-700 transition hover:bg-rose-200 dark:bg-rose-500/10 dark:text-rose-400"
                        >
                          <FaCircleXmark /> Reject
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-700">
              <h3 className="text-base font-bold text-slate-800 dark:text-white">
                Top Doctors
              </h3>
              <Link
                to="/dashboard/manageDoctors"
                className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Manage
              </Link>
            </div>

            {topDoctors.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <FaUserDoctor className="text-4xl text-slate-300 dark:text-slate-600" />
                <p className="mt-3 text-sm font-semibold text-slate-500 dark:text-slate-400">
                  No appointment data yet
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-700">
                {topDoctors.map((doctor, index) => (
                  <li
                    key={doctor.name}
                    className="flex items-center gap-3 px-5 py-3"
                  >
                    <span className="w-4 text-center text-xs font-bold text-slate-400">
                      {index + 1}
                    </span>
                    <div className="mask mask-squircle h-10 w-10 shrink-0 overflow-hidden bg-slate-100 dark:bg-slate-700">
                      <img
                        src={doctor.image}
                        alt={doctor.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800 dark:text-white">
                        {doctor.name}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {doctor.specialize || "Consultant"}
                      </p>
                    </div>
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                      {doctor.count}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-gradient-to-r from-blue-600 to-cyan-500 p-6 text-white shadow-lg shadow-blue-200 dark:shadow-blue-900/30 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-xl">
            <FaUsers />
          </span>
          <div>
            <p className="text-lg font-bold">
              {paidCount} paid &middot; {unpaidCount} unpaid appointments
            </p>
            <p className="text-sm text-blue-50/90">
              Keep billing up to date and review pending doctor requests.
            </p>
          </div>
        </div>
        <Link
          to="/dashboard/manageTests"
          className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-blue-700 shadow-md transition-all duration-300 hover:-translate-y-0.5"
        >
          Manage Services <FaArrowRight className="text-xs" />
        </Link>
      </div>
    </div>
  );
};

export default AdminHome;
