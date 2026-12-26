import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";

/** One page. `/experience` and `/projects` are the same page, scrolled to that section. */
export default function App() {
  return (
    <Layout>
      <Routes>
        {["/", "/experience", "/projects"].map((path) => (
          <Route key="home" path={path} element={<Home />} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
