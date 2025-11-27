import { Routes, Route } from "react-router-dom";
import Forums from "./Forums";
import Threads from "./Threads";
import Thread from "./Thread";

export default function ForumRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Forums />} />
      <Route path="/:categorySlug" element={<Threads />} />
      <Route path="/:categorySlug/:threadSlug" element={<Thread />} />
    </Routes>
  );
}
