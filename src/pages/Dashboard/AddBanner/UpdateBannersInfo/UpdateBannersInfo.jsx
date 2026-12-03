import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLoaderData, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  FaArrowRight,
  FaCircleCheck,
  FaImage,
  FaImages,
  FaListCheck,
} from "react-icons/fa6";
import useAxiosSecure from "../../../../hooks/useAxiosSecure";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";

const image_hosting_key = import.meta.env.VITE_image_hosting_key;
const image_hosting_api = `https://api.imgbb.com/1/upload?key=${image_hosting_key}`;

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-blue-50 focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-900/40 dark:text-white dark:focus:bg-slate-900 dark:focus:ring-blue-500/20";

const labelClass =
  "mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200";

const UpdateBannersInfo = () => {
  const {
    bHeading: currentHeading,
    bDetails: currentDetails,
    buttonName: currentButtonName,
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
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      bHeading: currentHeading || "",
      bDetails: currentDetails || "",
      buttonName: currentButtonName || "",
    },
  });

  const [preview, setPreview] = useState(currentImage || null);

  const image = watch("image");
  const bHeading = watch("bHeading");
  const bDetails = watch("bDetails");
  const buttonName = watch("buttonName");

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
        bHeading: data.bHeading.trim(),
        bDetails: data.bDetails?.trim() || "",
        buttonName: data.buttonName.trim(),
        image: imageUrl,
      };

      const updatedRes = await axiosSecure.patch(
        `/banners/${_id}`,
        updatedItem,
      );

      if (updatedRes.data.modifiedCount > 0) {
        Swal.fire({
          position: "top-end",
          icon: "success",
          title: `${updatedItem.bHeading} banner updated.`,
          showConfirmButton: false,
          timer: 1500,
        });
        navigate("/dashboard/manageBanners");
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
        title: "Could not update banner",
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
            <FaImages />
          </span>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">
              Update Banner
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Edit the heading, details and call-to-action.
            </p>
          </div>
        </div>
        <Link
          to="/dashboard/manageBanners"
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-blue-300 hover:text-blue-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300"
        >
          <FaListCheck /> Manage Banners
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30">
            <div className="h-1.5 bg-gradient-to-r from-blue-600 to-cyan-500" />
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 p-5 sm:p-7">
              <div>
                <label htmlFor="bHeading" className={labelClass}>
                  Banner Heading <span className="text-rose-500">*</span>
                </label>
                <input
                  id="bHeading"
                  type="text"
                  placeholder="e.g. Precise Reports, Confident Diagnosis"
                  className={inputClass}
                  {...register("bHeading", {
                    required: "Banner heading is required",
                    minLength: {
                      value: 5,
                      message: "Heading must be at least 5 characters",
                    },
                  })}
                />
                {errors.bHeading && (
                  <p className="mt-1.5 text-xs font-medium text-rose-500">
                    {errors.bHeading.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="bDetails" className={labelClass}>
                  Banner Details
                </label>
                <textarea
                  id="bDetails"
                  rows={4}
                  placeholder="Short supporting message shown under the heading..."
                  className={`${inputClass} resize-none`}
                  {...register("bDetails")}
                ></textarea>
                <p className="mt-1.5 text-xs text-slate-400">
                  Keep it short so it reads well on mobile.
                </p>
              </div>

              <div>
                <label htmlFor="buttonName" className={labelClass}>
                  Button Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="buttonName"
                  type="text"
                  placeholder="e.g. Book Appointment"
                  className={inputClass}
                  {...register("buttonName", {
                    required: "Button name is required",
                  })}
                />
                {errors.buttonName && (
                  <p className="mt-1.5 text-xs font-medium text-rose-500">
                    {errors.buttonName.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="image" className={labelClass}>
                  Banner Image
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
                    Leave empty to keep the existing banner image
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
                      <FaCircleCheck className="text-xs" /> Update Banner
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
                How the banner appears on the homepage
              </p>
            </div>

            <div className="p-4">
              <div className="relative aspect-video overflow-hidden rounded-2xl bg-slate-900">
                {preview ? (
                  <img
                    src={preview}
                    alt="Banner preview"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-500">
                    <FaImage className="text-3xl" />
                    <span className="text-xs font-medium">Image preview</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/60 to-slate-950/20" />
                <div className="absolute inset-0 flex flex-col justify-center p-4 text-white">
                  <h4 className="line-clamp-2 text-base font-extrabold leading-tight drop-shadow">
                    {bHeading?.trim() || "Banner heading"}
                  </h4>
                  <p className="mt-1.5 line-clamp-2 text-[11px] text-slate-200">
                    {bDetails?.trim() ||
                      "Banner details will appear here for patients."}
                  </p>
                  <span className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-3 py-1.5 text-[11px] font-semibold shadow-md">
                    {buttonName?.trim() || "Button"}
                    <FaArrowRight className="text-[9px]" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-white">
              <FaCircleCheck className="text-emerald-500" /> Quick tips
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              {[
                "Leave the image empty to keep the current one.",
                "Keep headings short and action-focused.",
                "Match the button label to the banner message.",
                "Preview the layout before saving changes.",
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <FaCircleCheck className="mt-0.5 shrink-0 text-xs text-emerald-500" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/"
              className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              View homepage <FaArrowRight className="text-[10px]" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default UpdateBannersInfo;
