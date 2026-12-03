import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  FaImages,
  FaMoneyCheckDollar,
  FaPhone,
  FaTruckMedical,
  FaUserDoctor,
} from "react-icons/fa6";
import Slide from "../../../components/SocialLogin/BannerSlide/Slide";
import useAxiosPublic from "../../../hooks/useAxiosPublic";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

const actions = [
  {
    to: "/contactUs",
    icon: <FaPhone />,
    title: "Call For Appointment",
    subtitle: "Hotline 10101",
    accent: "from-green-500 to-emerald-500",
  },
  {
    to: "/doctors",
    icon: <FaUserDoctor />,
    title: "Find a Doctor",
    subtitle: "Expert specialists",
    accent: "from-blue-500 to-indigo-500",
  },
  {
    to: "/allTests",
    icon: <FaMoneyCheckDollar />,
    title: "Service Charges",
    subtitle: "Transparent pricing",
    accent: "from-amber-500 to-orange-500",
  },
  {
    to: "/allTests",
    icon: <FaTruckMedical />,
    title: "Report Delivery",
    subtitle: "Online & doorstep",
    accent: "from-cyan-500 to-sky-500",
  },
];

const slideDesigns = [
  {
    badge: "Trusted Diagnostic Center",
    stats: [
      { value: "25+", label: "Years Experience" },
      { value: "150k+", label: "Tests Done" },
      { value: "24/7", label: "Emergency" },
    ],
  },
  {
    badge: "Modern Laboratory",
    stats: [
      { value: "50+", label: "Test Panels" },
      { value: "40+", label: "Specialists" },
      { value: "99.9%", label: "Accuracy" },
    ],
  },
  {
    badge: "Advanced Imaging",
    stats: [
      { value: "15+", label: "Imaging Suites" },
      { value: "24/7", label: "Reporting" },
      { value: "100%", label: "Digital Reports" },
    ],
  },
];

const splitHeading = (heading = "") => {
  const commaIndex = heading.lastIndexOf(",");
  if (commaIndex === -1) {
    return { title: heading, highlight: "" };
  }
  return {
    title: heading.slice(0, commaIndex + 1).trim(),
    highlight: heading.slice(commaIndex + 1).trim(),
  };
};

const Banner = () => {
  const axiosPublic = useAxiosPublic();

  const { data: banners = [], isLoading } = useQuery({
    queryKey: ["banners"],
    queryFn: async () => {
      const res = await axiosPublic.get("/banners");
      return res.data;
    },
  });

  const activeSlides = banners
    .filter((banner) => banner.image)
    .map((banner, index) => {
      const design = slideDesigns[index % slideDesigns.length];
      const { title, highlight } = splitHeading(banner.bHeading || "");
      return {
        id: banner._id || `banner-${index}`,
        img: banner.image,
        badge: design.badge,
        title,
        highlight,
        description: banner.bDetails || "",
        buttonName: banner.buttonName || "Book Appointment",
        stats: design.stats,
      };
    });

  const isCarousel = activeSlides.length > 1;

  return (
    <div className="mx-auto my-8 max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl shadow-xl shadow-slate-300/40 dark:shadow-black/40">
        {isLoading ? (
          <div className="h-[480px] animate-pulse bg-slate-200 dark:bg-slate-800 sm:h-[540px] lg:h-[600px]" />
        ) : activeSlides.length === 0 ? (
          <div className="flex h-[420px] flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 px-6 text-center text-white">
            <FaImages className="text-5xl text-blue-300" />
            <p className="text-lg font-bold">No banners available</p>
            <p className="max-w-sm text-sm text-slate-300">
              Banners added from the admin dashboard will appear here.
            </p>
          </div>
        ) : (
          <Swiper
            spaceBetween={0}
            loop={isCarousel}
            autoplay={
              isCarousel
                ? {
                    delay: 4500,
                    disableOnInteraction: false,
                  }
                : false
            }
            pagination={isCarousel ? { clickable: true } : false}
            navigation={isCarousel}
            modules={[Autoplay, Pagination, Navigation]}
            className="hero-swiper"
          >
            {activeSlides.map((slide, index) => (
              <SwiperSlide key={slide.id || `${slide.img}-${index}`}>
                <Slide {...slide} />
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>

      <div className="relative z-20 mx-auto -mt-8 grid max-w-6xl grid-cols-2 gap-3 px-2 sm:-mt-12 sm:gap-4 lg:-mt-14 lg:grid-cols-4 lg:px-6">
        {actions.map((action) => (
          <Link
            key={action.title}
            to={action.to}
            className="group flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-lg shadow-slate-200/60 transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl sm:p-4 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/30"
          >
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-lg text-white shadow-md transition-transform duration-300 group-hover:scale-110 ${action.accent}`}
            >
              {action.icon}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-bold text-slate-800 sm:text-sm dark:text-white">
                {action.title}
              </span>
              <span className="mt-0.5 block truncate text-[11px] text-slate-500 sm:text-xs dark:text-slate-400">
                {action.subtitle}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Banner;
