// src/pages/Thread.jsx
import { useParams } from "react-router-dom";

export default function Thread() {
  const { categorySlug, threadSlug } = useParams();

  return (
    <div style={{ padding: 40, textAlign: "center" }}>
      <h1>Thread Page Test</h1>
      <p>
        Category: {categorySlug} <br />
        Thread: {threadSlug}
      </p>
    </div>
  );
}
