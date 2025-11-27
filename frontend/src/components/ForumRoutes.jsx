import { Routes, Route, useLocation } from "react-router-dom";
import Forums from "./Forums";
import Threads from "./Threads";
import Thread from "./Thread";

export default function ForumRoutes() {
  const location = useLocation();
  console.log("Current path:", location.pathname);

  return (
    <Routes>
      <Route path="/forums/:categorySlug/:threadSlug" element={<Thread />} />
      <Route path="/forums/:categorySlug" element={<Threads />} />
      <Route path="/forums" element={<Forums />} />
    </Routes>
  );
}
