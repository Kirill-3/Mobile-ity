import { Routes, Route } from "react-router-dom";
import Forums from "./Forums";
import Threads from "./Threads";
import Thread from "./Thread";

export default function ForumRoutes() {
  return (
    <Routes>
  <Route path="/forums" element={<Forums />} />                   {/* /forums */}
  <Route path="/forums/:categorySlug" element={<Threads />} />    {/* /forums/<category> */}
</Routes>

  );
}
