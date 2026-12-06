import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "./Navbar.jsx";
import { Aurora } from "./ui.jsx";

// Shell for every logged-in page: living background, navbar, and a soft page transition
export default function Layout() {
  const location = useLocation();
  return (
    <div className="min-h-screen">
      <Aurora />
      <Navbar />
      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8, transition: { duration: 0.12 } }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="mx-auto max-w-6xl px-4 pb-28 pt-8 lg:pb-12"
        >
          <Outlet />
        </motion.main>
      </AnimatePresence>
    </div>
  );
}
