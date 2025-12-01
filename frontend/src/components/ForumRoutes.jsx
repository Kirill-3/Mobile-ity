import { Routes, Route } from "react-router";
import Forums from "./Forums";
import Threads from "./Threads";
import Thread from "./Thread";

export default function ForumRoutes() {
  return (
    <Routes>
      <Route path="/forums" element={<Forums />} />
      <Route path="/forums/:categorySlug" element={<Threads />} />
      <Route path="/forums/:categorySlug/:threadSlug" element={<Thread />} />
    </Routes>
  );
}
