import { NavLink } from "react-router-dom";
import { FaChevronDown } from "react-icons/fa6";

const desktopParent =
  "relative flex items-center gap-2 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-semibold uppercase tracking-wide text-slate-600 transition-all duration-300 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 xl:px-4 xl:text-sm";

const desktopChild =
  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors";

const NavDropdown = ({ label, icon, children, onClick, mobile = false }) => {
  if (mobile) {
    return (
      <li className="w-full">
        <div className="flex items-center gap-2 rounded-xl border-l-4 border-transparent px-4 py-3 text-sm font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
          <span className="text-base">{icon}</span>
          <span>{label}</span>
        </div>
        <ul className="ml-4 border-l border-slate-200 dark:border-slate-700">
          {children.map((child) => (
            <li key={child.to}>
              <NavLink
                to={child.to}
                onClick={onClick}
                className={({ isActive }) =>
                  [
                    "flex items-center gap-2 rounded-r-xl px-4 py-2.5 text-sm font-semibold transition-colors",
                    isActive
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400"
                      : "text-slate-600 hover:bg-slate-50 hover:text-blue-600 dark:text-slate-300 dark:hover:bg-slate-800",
                  ].join(" ")
                }
              >
                <span className="text-base">{child.icon}</span>
                <span>{child.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </li>
    );
  }

  return (
    <li className="group/parent relative">
      <button type="button" className={desktopParent}>
        <span className="text-base transition-transform duration-300 group-hover/parent:scale-110">
          {icon}
        </span>
        <span>{label}</span>
        <FaChevronDown className="text-[10px] transition-transform duration-300 group-hover/parent:rotate-180" />
      </button>
      <div className="invisible absolute left-0 top-full z-50 min-w-[15rem] translate-y-1 pt-2 opacity-0 transition-all duration-200 group-hover/parent:visible group-hover/parent:translate-y-0 group-hover/parent:opacity-100 group-focus-within/parent:visible group-focus-within/parent:translate-y-0 group-focus-within/parent:opacity-100">
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-2 shadow-xl ring-1 ring-black/5 dark:border-slate-700 dark:bg-slate-800">
          {children.map((child) => (
            <NavLink
              key={child.to}
              to={child.to}
              onClick={onClick}
              className={({ isActive }) =>
                [
                  desktopChild,
                  isActive
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400"
                    : "text-slate-700 hover:bg-blue-50 hover:text-blue-700 dark:text-slate-200 dark:hover:bg-slate-700",
                ].join(" ")
              }
            >
              <span className="text-base text-blue-600 dark:text-blue-400">
                {child.icon}
              </span>
              <span>{child.label}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </li>
  );
};

export default NavDropdown;
