import { useState } from "react";
import Swal from "sweetalert2";
import {
  FaCalendarCheck,
  FaCalendarDays,
  FaCircleCheck,
  FaClock,
  FaCreditCard,
  FaFileInvoiceDollar,
  FaMoneyBillWave,
  FaVial,
} from "react-icons/fa6";
import useAppointment from "../../../../hooks/useAppointment";
import useAxiosSecure from "../../../../hooks/useAxiosSecure";
import useTestBookings from "../../../../hooks/useTestBookings";

const statusStyles = {
  Paid: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  Unpaid: "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  Refunded: "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
};

const paymentMethodLabels = {
  bkash: "bKash",
  nagad: "Nagad",
  card: "Debit / Credit Card",
  cash: "Pay on Sample Collection",
};

const formatPrice = (value) => Number(value || 0).toLocaleString("en-BD");

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const PaymentHistory = () => {
  const axiosSecure = useAxiosSecure();
  const [appointments, refetch, isLoading] = useAppointment();
  const [testBookings, refetchBookings, isLoadingBookings] = useTestBookings();
  const [activeTab, setActiveTab] = useState("appointments");

  const paidAppointments = appointments.filter(
    (item) => item.paymentStatus === "Paid",
  ).length;
  const paidBookings = testBookings.filter(
    (item) => item.paymentStatus === "Paid",
  ).length;
  const totalPaid = paidAppointments + paidBookings;

  const handlePay = (appointment) => {
    Swal.fire({
      title: "Confirm payment",
      text: `Pay for the appointment with ${appointment.doctorName}.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#2563eb",
      confirmButtonText: "Pay Now",
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await axiosSecure.patch(
          `/appointments/${appointment._id}`,
          { paymentStatus: "Paid" },
        );
        if (res.data.modifiedCount > 0) {
          refetch();
          Swal.fire({
            position: "top-end",
            icon: "success",
            title: "Payment successful!",
            showConfirmButton: false,
            timer: 1500,
          });
        }
      }
    });
  };

  const handlePayBooking = (booking) => {
    Swal.fire({
      title: "Confirm payment",
      text: `Pay ৳ ${formatPrice(booking.totalPrice)} for your test booking.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#2563eb",
      confirmButtonText: "Pay Now",
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      const res = await axiosSecure.patch(`/testBookings/${booking._id}`, {
        paymentStatus: "Paid",
      });
      if (res.data.modifiedCount > 0) {
        refetchBookings();
        Swal.fire({
          position: "top-end",
          icon: "success",
          title: "Payment successful!",
          showConfirmButton: false,
          timer: 1500,
        });
      }
    });
  };

  const tabs = [
    {
      id: "appointments",
      label: "Appointments",
      count: appointments.length,
      icon: <FaCalendarCheck />,
    },
    {
      id: "tests",
      label: "Test Bookings",
      count: testBookings.length,
      icon: <FaVial />,
    },
  ];

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">
            Payment History
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track appointments, diagnostic test bookings and their payments.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-slate-100 bg-white px-5 py-3 text-center shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">
              {appointments.length}
            </p>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Appointments
            </p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white px-5 py-3 text-center shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <p className="text-2xl font-extrabold text-violet-600 dark:text-violet-400">
              {testBookings.length}
            </p>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Test Bookings
            </p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white px-5 py-3 text-center shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {totalPaid}
            </p>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Paid
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-100 bg-white p-2 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === tab.id
                ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-200 dark:shadow-blue-900/30"
                : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700"
            }`}
          >
            {tab.icon} {tab.label}
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                activeTab === tab.id
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {activeTab === "appointments" &&
        (isLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-3xl bg-slate-200/60 dark:bg-slate-800"
              />
            ))}
          </div>
        ) : appointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white py-16 text-center dark:border-slate-700 dark:bg-slate-800/40">
            <FaFileInvoiceDollar className="text-5xl text-slate-300 dark:text-slate-600" />
            <p className="mt-4 text-base font-semibold text-slate-600 dark:text-slate-300">
              No appointment payments yet
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-900/40 dark:text-slate-400">
                    <th>Doctor</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Payment</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appointment) => {
                    const paymentStatus = appointment.paymentStatus || "Unpaid";
                    return (
                      <tr
                        key={appointment._id}
                        className="text-sm text-slate-700 dark:text-slate-200"
                      >
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="mask mask-squircle h-10 w-10 overflow-hidden bg-slate-100 dark:bg-slate-700">
                              <img
                                src={appointment.image}
                                alt={appointment.doctorName}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <span className="font-semibold">
                              {appointment.doctorName}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className="inline-flex items-center gap-2">
                            <FaCalendarDays className="text-blue-500" />
                            {appointment.appointmentDate}
                          </span>
                        </td>
                        <td>
                          <span className="inline-flex items-center gap-1 capitalize">
                            <FaClock className="text-blue-500" />
                            {appointment.status || "pending"}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              statusStyles[paymentStatus] || statusStyles.Unpaid
                            }`}
                          >
                            {paymentStatus}
                          </span>
                        </td>
                        <td>
                          {paymentStatus === "Paid" ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                              <FaCircleCheck /> Completed
                            </span>
                          ) : (
                            <button
                              onClick={() => handlePay(appointment)}
                              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-3 py-2 text-xs font-semibold text-white shadow-md shadow-blue-200 transition hover:-translate-y-0.5 dark:shadow-blue-900/30"
                            >
                              <FaCreditCard /> Pay Now
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}

      {activeTab === "tests" &&
        (isLoadingBookings ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-3xl bg-slate-200/60 dark:bg-slate-800"
              />
            ))}
          </div>
        ) : testBookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white py-16 text-center dark:border-slate-700 dark:bg-slate-800/40">
            <FaVial className="text-5xl text-slate-300 dark:text-slate-600" />
            <p className="mt-4 text-base font-semibold text-slate-600 dark:text-slate-300">
              No test bookings yet
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Tests you book from My Listing will appear here after checkout.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {testBookings.map((booking) => {
              const paymentStatus = booking.paymentStatus || "Unpaid";
              return (
                <article
                  key={booking._id}
                  className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30"
                >
                  <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-500 text-lg text-white">
                        <FaVial />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-800 dark:text-white">
                          Test Booking
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Booked on {formatDate(booking.createdAt)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                        statusStyles[paymentStatus] || statusStyles.Unpaid
                      }`}
                    >
                      {paymentStatus}
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 px-5 dark:divide-slate-700">
                    {(booking.tests || []).map((test, index) => (
                      <div
                        key={`${booking._id}-${test.testId || index}`}
                        className="flex items-center justify-between gap-4 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-700">
                            {test.image ? (
                              <img
                                src={test.image}
                                alt={test.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-slate-400">
                                <FaVial />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800 dark:text-white">
                              {test.name}
                            </p>
                            <p className="truncate text-xs capitalize text-slate-500 dark:text-slate-400">
                              {test.category || "Diagnostic test"}
                            </p>
                          </div>
                        </div>
                        <p className="shrink-0 text-sm font-semibold text-slate-700 dark:text-slate-200">
                          ৳ {formatPrice(test.price)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-3 bg-slate-50 px-5 py-4 dark:bg-slate-900/40 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <FaMoneyBillWave className="text-emerald-500" />
                        Total
                        <strong className="text-sm text-slate-800 dark:text-white">
                          ৳ {formatPrice(booking.totalPrice)}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <FaCreditCard className="text-blue-500" />
                        {paymentMethodLabels[booking.paymentMethod] ||
                          booking.paymentMethod ||
                          "Not specified"}
                      </span>
                    </div>

                    {paymentStatus === "Paid" ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <FaCircleCheck /> Paid
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handlePayBooking(booking)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-200 transition hover:-translate-y-0.5 dark:shadow-blue-900/30"
                      >
                        <FaCreditCard /> Pay Now
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ))}
    </section>
  );
};

export default PaymentHistory;
