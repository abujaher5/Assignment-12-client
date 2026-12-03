import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLoaderData, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  FaArrowRight,
  FaCircleCheck,
  FaHeartPulse,
  FaImage,
  FaListCheck,
  FaMicroscope,
  FaVial,
  FaXRay,
} from "react-icons/fa6";
import useAxiosSecure from "../../../../hooks/useAxiosSecure";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";

const image_hosting_key = import.meta.env.VITE_image_hosting_key;
const image_hosting_api = `https://api.imgbb.com/1/upload?key=${image_hosting_key}`;

const categories = [
  { value: "pathology", label: "Pathology", hint: "Blood, urine and lab tests" },
  { value: "radiology", label: "Radiology", hint: "X-ray, CT and MRI scans" },
  { value: "imaginary", label: "Imaging", hint: "Ultrasound and imaging tests" },
];

const categoryStyles = {
  pathology: {
    label: "Pathology",
    icon: <FaMicroscope />,
    badge: "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
  },
  radiology: {
    label: "Radiology",
    icon: <FaXRay />,
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
  },
  imaginary: {
    label: "Imaging",
    icon: <FaHeartPulse />,
    badge:
      "bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400",
  },
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-blue-50 focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-900/40 dark:text-white dark:focus:bg-slate-900 dark:focus:ring-blue-500/20";

const labelClass =
  "mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200";

const UpdateTest = () => {
  const {
    name: currentName,
    price: currentPrice,
    testDetails: currentDetails,
    image: currentImage,
    category: currentCategory,
    _id,
  } = useLoaderData();

  const axiosSecure = useAxiosSecure();
  const axiosPublic = useAxiosPublic();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: currentName || "",
      category: currentCategory || "",
      price: currentPrice ?? "",
      details: currentDetails || "",
    },
  });

  const [preview, setPreview] = useState(currentImage || null);

  const image = watch("image");
  const name = watch("name");
  const category = watch("category");
  const price = watch("price");
  const details = watch("details");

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

  const categoryMeta = useMemo(
    () => categories.find((item) => item.value === category),
    [category],
  );
  const categoryBadge =
    categoryStyles[category] || categoryStyles.pathology;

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
        category: data.category,
        price: Number(data.price),
        testDetails: data.details?.trim() || "",
        image: imageUrl,
      };

      const updatedRes = await axiosSecure.patch(
        `/tests/${_id}`,
        updatedItem,
      );

      if (updatedRes.data.modifiedCount > 0) {
        Swal.fire({
          position: "top-end",
          icon: "success",
          title: `${updatedItem.name} updated.`,
          showConfirmButton: false,
          timer: 1500,
        });
        navigate("/dashboard/manageTests");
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
        title: "Could not update test",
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
            <FaVial />
          </span>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">
              Update Test
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Edit pricing, category and test details.
            </p>
          </div>
        </div>
        <Link
          to="/dashboard/manageTests"
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-blue-300 hover:text-blue-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300"
        >
          <FaListCheck /> Manage Tests
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30">
            <div className="h-1.5 bg-gradient-to-r from-blue-600 to-cyan-500" />
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 p-5 sm:p-7">
              <div>
                <label htmlFor="name" className={labelClass}>
                  Test Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="e.g. Complete Blood Count (CBC)"
                  className={inputClass}
                  {...register("name", {
                    required: "Test name is required",
                    minLength: {
                      value: 3,
                      message: "Test name must be at least 3 characters",
                    },
                  })}
                />
                {errors.name && (
                  <p className="mt-1.5 text-xs font-medium text-rose-500">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="category" className={labelClass}>
                    Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="category"
                    className={inputClass}
                    {...register("category", {
                      required: "Please select a category",
                    })}
                  >
                    <option value="" disabled>
                      Select a category
                    </option>
                    {categories.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                  {errors.category ? (
                    <p className="mt-1.5 text-xs font-medium text-rose-500">
                      {errors.category.message}
                    </p>
                  ) : (
                    <p className="mt-1.5 text-xs text-slate-400">
                      {categoryMeta?.hint || "Choose the test department"}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="price" className={labelClass}>
                    Price (৳) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="price"
                    type="number"
                    min="0"
                    step="any"
                    placeholder="e.g. 1200"
                    className={inputClass}
                    {...register("price", {
                      required: "Price is required",
                      min: {
                        value: 0,
                        message: "Price cannot be negative",
                      },
                      valueAsNumber: true,
                    })}
                  />
                  {errors.price && (
                    <p className="mt-1.5 text-xs font-medium text-rose-500">
                      {errors.price.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="details" className={labelClass}>
                  Test Details
                </label>
                <textarea
                  id="details"
                  rows={5}
                  placeholder="Preparation instructions, what the test measures, report delivery time..."
                  className={`${inputClass} resize-none`}
                  {...register("details")}
                ></textarea>
              </div>

              <div>
                <label htmlFor="image" className={labelClass}>
                  Test Image
                </label>
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center transition hover:border-blue-300 hover:bg-blue-50/50 dark:border-slate-600 dark:bg-slate-900/40 dark:hover:border-blue-500/50 dark:hover:bg-slate-900">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-lg text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                    <FaImage />
                  </span>
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {imageFile
                      ? imageFile.name
                      : "Click to replace the current image"}
                  </span>
                  <span className="text-xs text-slate-400">
                    Leave empty to keep the existing test image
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
                      <FaCircleCheck className="text-xs" /> Update Test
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
                Live Preview
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                How the test appears in the directory
              </p>
            </div>

            <div className="h-40 w-full bg-slate-100 dark:bg-slate-900/40">
              {preview ? (
                <img
                  src={preview}
                  alt="Test preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-300 dark:text-slate-600">
                  <FaImage className="text-4xl" />
                  <span className="text-xs font-medium">Image preview</span>
                </div>
              )}
            </div>

            <div className="p-5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${categoryBadge.badge}`}
              >
                {categoryBadge.icon}
                {categoryMeta?.label || "Category"}
              </span>
              <h4 className="mt-3 line-clamp-1 text-lg font-bold text-slate-800 dark:text-white">
                {name?.trim() || "Test name"}
              </h4>
              <p className="mt-1 line-clamp-3 text-sm text-slate-500 dark:text-slate-400">
                {details?.trim() || "Test details will appear here."}
              </p>
              <p className="mt-4 text-xl font-extrabold text-blue-600 dark:text-blue-400">
                ৳ {price ? Number(price).toLocaleString() : "0"}
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-white">
              <FaCircleCheck className="text-emerald-500" /> Quick tips
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              {[
                "Leave the image empty to keep the current one.",
                "Keep the category accurate so filters work.",
                "Update the price whenever charges change.",
                "Add clear preparation notes in details.",
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <FaCircleCheck className="mt-0.5 shrink-0 text-xs text-emerald-500" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/allTests"
              className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              View test directory <FaArrowRight className="text-[10px]" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default UpdateTest;
