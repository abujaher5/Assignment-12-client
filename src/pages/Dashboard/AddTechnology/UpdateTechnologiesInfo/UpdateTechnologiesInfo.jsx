import { useEffect, useMemo, useState } from "react";
import { Link, useLoaderData, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import {
  FaArrowLeft,
  FaCircleInfo,
  FaFloppyDisk,
  FaImage,
  FaMicroscope,
  FaSpinner,
} from "react-icons/fa6";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";
import useAxiosSecure from "../../../../hooks/useAxiosSecure";

const image_hosting_key = import.meta.env.VITE_image_hosting_key;
const image_hosting_api = `https://api.imgbb.com/1/upload?key=${image_hosting_key}`;

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-blue-50 focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-900/40 dark:text-white dark:focus:bg-slate-900 dark:focus:ring-blue-500/20";

const UpdateTechnologiesInfo = () => {
  const { name, technologyDetails, image, _id } = useLoaderData();
  const axiosSecure = useAxiosSecure();
  const axiosPublic = useAxiosPublic();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [previewImage, setPreviewImage] = useState(image || "");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: name || "",
      technologyDetails: technologyDetails || "",
    },
  });

  const watchedName = watch("name");
  const watchedDetails = watch("technologyDetails");
  const watchedImage = watch("image");

  useEffect(() => {
    const file = watchedImage?.[0];
    if (!file) {
      setPreviewImage(image || "");
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreviewImage(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [watchedImage, image]);

  const hasChanges = useMemo(() => {
    return (
      (watchedName || "") !== (name || "") ||
      (watchedDetails || "") !== (technologyDetails || "") ||
      Boolean(watchedImage?.[0])
    );
  }, [watchedName, watchedDetails, watchedImage, name, technologyDetails]);

  const onSubmit = async (data) => {
    if (!hasChanges) {
      Swal.fire({
        icon: "info",
        title: "Nothing to update",
        text: "Please make a change before saving.",
        confirmButtonColor: "#2563eb",
      });
      return;
    }

    setSubmitting(true);
    try {
      let imageUrl = image;

      const file = data.image?.[0];
      if (file) {
        const imageFile = new FormData();
        imageFile.append("image", file);
        const uploadRes = await axiosPublic.post(image_hosting_api, imageFile, {
          headers: { "content-type": "multipart/form-data" },
        });
        if (!uploadRes.data.success) {
          throw new Error("Image upload failed. Please try again.");
        }
        imageUrl = uploadRes.data.data.display_url;
      }

      const updatedItem = {
        name: data.name.trim(),
        technologyDetails: data.technologyDetails.trim(),
        image: imageUrl,
      };

      const updatedRes = await axiosSecure.patch(
        `/technologies/${_id}`,
        updatedItem,
      );

      if (updatedRes.data.modifiedCount > 0) {
        await Swal.fire({
          position: "top-end",
          icon: "success",
          title: `${updatedItem.name} information updated successfully.`,
          showConfirmButton: false,
          timer: 1500,
        });
        navigate("/dashboard/manageTechnologies");
      } else {
        Swal.fire({
          icon: "info",
          title: "No changes made",
          text: "The technology information is already up to date.",
          confirmButtonColor: "#2563eb",
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Update failed",
        text: error?.message || "Something went wrong. Please try again.",
        confirmButtonColor: "#2563eb",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-xl text-white shadow-lg shadow-blue-200 dark:shadow-blue-900/30">
            <FaMicroscope />
          </span>
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">
              Update Technology
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Edit the details of this technology and preview the result.
            </p>
          </div>
        </div>
        <Link
          to="/dashboard/manageTechnologies"
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-blue-300 hover:text-blue-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:text-blue-400"
        >
          <FaArrowLeft className="text-xs" /> Back to Technologies
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5 rounded-3xl border border-slate-100 bg-white p-6 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30 lg:col-span-3"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-white">
            <FaCircleInfo className="text-blue-500" /> Technology Information
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Technology Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Digital X-Ray Machine"
              className={inputClass}
              {...register("name", {
                required: "Technology name is required",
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
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Technology Details <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={5}
              placeholder="Describe the technology and what it is used for..."
              className={`${inputClass} resize-none`}
              {...register("technologyDetails", {
                required: "Technology details are required",
                minLength: {
                  value: 10,
                  message: "Please write at least 10 characters",
                },
              })}
            />
            {errors.technologyDetails && (
              <p className="mt-1.5 text-xs font-medium text-rose-500">
                {errors.technologyDetails.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Technology Image
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition hover:border-blue-400 hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-900/40 dark:hover:border-blue-500 dark:hover:bg-slate-900">
              <FaImage className="text-xl text-blue-500" />
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                {watchedImage?.[0]
                  ? watchedImage[0].name
                  : "Click to upload a new image"}
              </span>
              <span className="text-xs text-slate-400">
                Leave empty to keep the current image
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                {...register("image")}
              />
            </label>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 dark:border-slate-700 sm:flex-row sm:justify-end">
            <Link
              to="/dashboard/manageTechnologies"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 dark:shadow-blue-900/30"
            >
              {submitting ? (
                <>
                  <FaSpinner className="animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <FaFloppyDisk /> Save Changes
                </>
              )}
            </button>
          </div>
        </form>

        <div className="lg:col-span-2">
          <div className="sticky top-6 overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 dark:border-slate-700">
              <span className="text-sm font-semibold text-slate-700 dark:text-white">
                Live Preview
              </span>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                Technology
              </span>
            </div>
            <div className="relative h-48 overflow-hidden bg-slate-100 dark:bg-slate-900/40">
              {previewImage ? (
                <img
                  src={previewImage}
                  alt={watchedName || "Technology"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-300 dark:text-slate-600">
                  <FaMicroscope className="text-4xl" />
                  <span className="text-xs font-medium">No image</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-blue-700 shadow-sm backdrop-blur dark:text-blue-400">
                <FaMicroscope /> Advanced Equipment
              </span>
            </div>
            <div className="p-5">
              <h3 className="line-clamp-2 text-lg font-bold text-slate-800 dark:text-white">
                {watchedName?.trim() || "Technology name"}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {watchedDetails?.trim() ||
                  "Technology details will appear here as you type."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default UpdateTechnologiesInfo;
