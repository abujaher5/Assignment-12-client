import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLoaderData, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  FaArrowRight,
  FaCalendarDays,
  FaCircleCheck,
  FaClock,
  FaImage,
  FaListCheck,
  FaStethoscope,
  FaUserDoctor,
} from "react-icons/fa6";
import useAxiosSecure from "../../../../hooks/useAxiosSecure";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";

const image_hosting_key = import.meta.env.VITE_image_hosting_key;
const image_hosting_api = `https://api.imgbb.com/1/upload?key=${image_hosting_key}`;

const weekDays = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];

const timeSlots = [
  { label: "Morning", time: "8:00 AM - 12:00 PM" },
  { label: "Noon", time: "12:00 PM - 3:00 PM" },
  { label: "Afternoon", time: "3:00 PM - 6:00 PM" },
  { label: "Evening", time: "6:00 PM - 9:00 PM" },
  { label: "Night", time: "9:00 PM - 12:00 AM" },
  { label: "All Day", time: "24 Hours (Day & Night)" },
];

const specialtySuggestions = [
  "Cardiologist",
  "Neurologist",
  "Orthopedic Surgeon",
  "Dermatologist",
  "Pediatrician",
  "Gynecologist",
  "ENT Specialist",
  "Medicine Specialist",
  "Radiologist",
  "Pathologist",
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-blue-50 focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-900/40 dark:text-white dark:focus:bg-slate-900 dark:focus:ring-blue-500/20";

const labelClass =
  "mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200";

const UpdateDoctorsInfo = () => {
  const {
    name: currentName,
    specialize: currentSpecialize,
    email: currentEmail,
    location: currentLocation,
    availableOn: currentAvailableOn,
    availableTime: currentAvailableTime,
    image: currentImage,
    _id,
  } = useLoaderData();

  const axiosSecure = useAxiosSecure();
  const axiosPublic = useAxiosPublic();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: currentName || "",
      specialize: currentSpecialize || "",
      email: currentEmail || "",
      location: currentLocation || "",
      availableOn: currentAvailableOn || "",
      availableTime: currentAvailableTime || "",
    },
  });

  const [preview, setPreview] = useState(currentImage || null);

  const image = watch("image");
  const name = watch("name");
  const specialize = watch("specialize");
  const email = watch("email");
  const location = watch("location");
  const availableOn = watch("availableOn");
  const availableTime = watch("availableTime");

  const imageFile = image?.[0];

  useEffect(() => {
    if (!imageFile) {
      setPreview(currentImage || null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile, currentImage]);

  const selectedTimes = availableTime
    ? availableTime.split(", ").filter(Boolean)
    : [];
  const selectedTimeLabels = selectedTimes
    .map((item) => item.split(" (")[0])
    .join(", ");

  const selectedDays = availableOn
    ? availableOn
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

  const toggleDay = (day) => {
    const knownDays = [...weekDays, "Every Day"];
    const current = selectedDays.filter((item) => knownDays.includes(item));
    let next;

    if (day === "Every Day") {
      next = current.includes(day) ? [] : [day];
    } else {
      const base = current.filter((item) => item !== "Every Day");
      next = base.includes(day)
        ? base.filter((item) => item !== day)
        : [...base, day];
    }

    setValue("availableOn", next.join(", "), {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const toggleTimeSlot = (slot) => {
    const value = `${slot.label} (${slot.time})`;
    const knownSlots = timeSlots.map(
      (item) => `${item.label} (${item.time})`,
    );
    const current = selectedTimes.filter((item) =>
      knownSlots.includes(item),
    );
    let next;

    if (slot.label === "All Day") {
      next = current.includes(value) ? [] : [value];
    } else {
      const base = current.filter(
        (item) => !item.startsWith("All Day"),
      );
      next = base.includes(value)
        ? base.filter((item) => item !== value)
        : [...base, value];
    }

    setValue("availableTime", next.join(", "), {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const initials = useMemo(
    () =>
      (name || "Doctor")
        .replace(/^dr\.?\s*/i, "")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join(""),
    [name],
  );

  const onSubmit = async (data) => {
    try {
      let imageUrl = currentImage;

      if (data.image?.[0]) {
        const formData = { image: data.image[0] };
        const res = await axiosPublic.post(image_hosting_api, formData, {
          headers: {
            "content-type": "multipart/form-data",
          },
        });
        if (!res.data.success) {
          throw new Error("Image upload failed. Please try again.");
        }
        imageUrl = res.data.data.display_url;
      }

      const updatedItem = {
        name: data.name.trim(),
        specialize: data.specialize.trim(),
        email: data.email.trim().toLowerCase(),
        location: data.location.trim(),
        availableOn: data.availableOn.trim(),
        availableTime: data.availableTime.trim(),
        image: imageUrl,
      };

      const updatedRes = await axiosSecure.patch(
        `/doctors/${_id}`,
        updatedItem,
      );

      if (updatedRes.data.modifiedCount > 0) {
        Swal.fire({
          position: "top-end",
          icon: "success",
          title: `${updatedItem.name} information updated.`,
          showConfirmButton: false,
          timer: 1500,
        });
        navigate("/dashboard/manageDoctors");
      } else {
        Swal.fire({
          icon: "info",
          title: "No changes detected",
          text: "Update a field before saving.",
          confirmButtonColor: "#2563eb",
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Could not update doctor",
        text:
          error?.response?.data?.message ||
          error?.message ||
          "Something went wrong. Please try again.",
        confirmButtonColor: "#2563eb",
      });
    }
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
              Update Doctor
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Edit profile, schedule and contact details.
            </p>
          </div>
        </div>
        <Link
          to="/dashboard/manageDoctors"
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-blue-300 hover:text-blue-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300"
        >
          <FaListCheck /> Manage Doctors
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30">
            <div className="h-1.5 bg-gradient-to-r from-blue-600 to-cyan-500" />
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-5 p-5 sm:p-7"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className={labelClass}>
                    Doctor Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    placeholder="e.g. Dr. Ayesha Rahman"
                    className={inputClass}
                    {...register("name", {
                      required: "Doctor name is required",
                      minLength: {
                        value: 3,
                        message: "Name must be at least 3 characters",
                      },
                    })}
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs font-medium text-rose-500">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="specialize" className={labelClass}>
                    Speciality <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="specialize"
                    type="text"
                    list="specialty-suggestions"
                    placeholder="e.g. Cardiologist"
                    className={inputClass}
                    {...register("specialize", {
                      required: "Speciality is required",
                    })}
                  />
                  <datalist id="specialty-suggestions">
                    {specialtySuggestions.map((item) => (
                      <option key={item} value={item} />
                    ))}
                  </datalist>
                  {errors.specialize && (
                    <p className="mt-1.5 text-xs font-medium text-rose-500">
                      {errors.specialize.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="email" className={labelClass}>
                  Doctor Account Email <span className="text-rose-500">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="doctor@example.com"
                  className={inputClass}
                  {...register("email", {
                    required: "Doctor account email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Enter a valid email address",
                    },
                  })}
                />
                {errors.email ? (
                  <p className="mt-1.5 text-xs font-medium text-rose-500">
                    {errors.email.message}
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs text-slate-400">
                    This links the profile to the doctor&apos;s login account.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="location" className={labelClass}>
                    Location <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="location"
                    type="text"
                    placeholder="e.g. Dhanmondi, Dhaka"
                    className={inputClass}
                    {...register("location", {
                      required: "Location is required",
                    })}
                  />
                  {errors.location && (
                    <p className="mt-1.5 text-xs font-medium text-rose-500">
                      {errors.location.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="availableOn" className={labelClass}>
                    Available Days <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="availableOn"
                    type="hidden"
                    {...register("availableOn", {
                      required: "Select at least one available day",
                    })}
                  />
                  <div className="flex flex-wrap gap-2">
                    {weekDays.map((day) => {
                      const active = selectedDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleDay(day)}
                          aria-pressed={active}
                          className={`flex h-10 min-w-[3.25rem] flex-1 items-center justify-center gap-1.5 rounded-xl border px-2 text-sm font-semibold transition-all duration-200 ${
                            active
                              ? "border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-100 dark:border-blue-400 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/20"
                              : "border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300 hover:bg-blue-50/50 dark:border-slate-600 dark:bg-slate-900/40 dark:text-slate-300 dark:hover:border-blue-500/50"
                          }`}
                        >
                          <FaCalendarDays className="text-[10px]" /> {day}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => toggleDay("Every Day")}
                      aria-pressed={selectedDays.includes("Every Day")}
                      className={`flex h-10 flex-[2] items-center justify-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition-all duration-200 ${
                        selectedDays.includes("Every Day")
                          ? "border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-100 dark:border-blue-400 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/20"
                          : "border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300 hover:bg-blue-50/50 dark:border-slate-600 dark:bg-slate-900/40 dark:text-slate-300 dark:hover:border-blue-500/50"
                      }`}
                    >
                      <FaCalendarDays className="text-[10px]" /> Every Day
                    </button>
                  </div>
                  {errors.availableOn ? (
                    <p className="mt-1.5 text-xs font-medium text-rose-500">
                      {errors.availableOn.message}
                    </p>
                  ) : (
                    <p className="mt-1.5 text-xs text-slate-400">
                      Pick the visiting days, or select Every Day for a daily
                      schedule.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="availableTime" className={labelClass}>
                  Available Time <span className="text-rose-500">*</span>
                </label>
                <input
                  id="availableTime"
                  type="hidden"
                  {...register("availableTime", {
                    required: "Select at least one time slot",
                  })}
                />
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {timeSlots.map((slot) => {
                    const value = `${slot.label} (${slot.time})`;
                    const active = selectedTimes.includes(value);
                    return (
                      <button
                        key={slot.label}
                        type="button"
                        onClick={() => toggleTimeSlot(slot)}
                        aria-pressed={active}
                        className={`flex flex-col items-start gap-1 rounded-xl border px-3 py-2.5 text-left transition-all duration-200 ${
                          active
                            ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100 dark:border-blue-400 dark:bg-blue-500/10 dark:ring-blue-500/20"
                            : "border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-blue-50/50 dark:border-slate-600 dark:bg-slate-900/40 dark:hover:border-blue-500/50"
                        }`}
                      >
                        <span
                          className={`flex items-center gap-1.5 text-sm font-semibold ${
                            active
                              ? "text-blue-700 dark:text-blue-300"
                              : "text-slate-700 dark:text-slate-200"
                          }`}
                        >
                          <FaClock className="text-xs" /> {slot.label}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {slot.time}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {errors.availableTime ? (
                  <p className="mt-1.5 text-xs font-medium text-rose-500">
                    {errors.availableTime.message}
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs text-slate-400">
                    Select one or more slots, or choose All Day for a 24-hour
                    duty schedule.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="image" className={labelClass}>
                  Doctor&apos;s Photo
                </label>
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center transition hover:border-blue-300 hover:bg-blue-50/50 dark:border-slate-600 dark:bg-slate-900/40 dark:hover:border-blue-500/50 dark:hover:bg-slate-900">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-lg text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                    <FaImage />
                  </span>
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {imageFile
                      ? imageFile.name
                      : "Click to replace the current photo"}
                  </span>
                  <span className="text-xs text-slate-400">
                    Leave empty to keep the existing photo
                  </span>
                  <input
                    id="image"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    {...register("image")}
                  />
                </label>
              </div>

              <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-end">
                <button
                  type="button"
                  onClick={() => reset()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-900/40"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition-all duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 dark:shadow-blue-900/30"
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <FaCircleCheck className="text-xs" /> Update Doctor
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="space-y-6">
          <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30">
            <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-700">
              <h3 className="text-base font-bold text-slate-800 dark:text-white">
                Profile Preview
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                How the doctor appears in the directory
              </p>
            </div>

            <div className="flex flex-col items-center px-5 pb-5 pt-6 text-center">
              {preview ? (
                <img
                  src={preview}
                  alt="Doctor preview"
                  className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-lg dark:border-slate-700"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 text-2xl font-extrabold text-white shadow-lg">
                  {initials || <FaUserDoctor />}
                </div>
              )}
              <h4 className="mt-4 line-clamp-1 text-lg font-bold text-slate-800 dark:text-white">
                {name?.trim() || "Dr. Full Name"}
              </h4>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400">
                <FaStethoscope /> {specialize?.trim() || "Speciality"}
              </p>
              <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                {email?.trim() || "doctor@example.com"}
              </p>

              <div className="mt-4 w-full space-y-2 rounded-2xl bg-slate-50 p-3 text-left text-xs dark:bg-slate-900/40">
                <p className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">
                    Location
                  </span>
                  <span className="truncate text-slate-700 dark:text-slate-200">
                    {location?.trim() || "—"}
                  </span>
                </p>
                <p className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">
                    Days
                  </span>
                  <span className="truncate text-slate-700 dark:text-slate-200">
                    {availableOn?.trim() || "—"}
                  </span>
                </p>
                <p className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">
                    Time
                  </span>
                  <span className="truncate text-slate-700 dark:text-slate-200">
                    {selectedTimeLabels || "—"}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-white">
              <FaCircleCheck className="text-emerald-500" /> Quick tips
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              {[
                "Keep the email matched to the doctor's login.",
                "Select every period the doctor is available.",
                "Leave the photo empty to keep the current one.",
                "Update days and time whenever the schedule changes.",
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <FaCircleCheck className="mt-0.5 shrink-0 text-xs text-emerald-500" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/doctors"
              className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              View doctor directory <FaArrowRight className="text-[10px]" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default UpdateDoctorsInfo;
