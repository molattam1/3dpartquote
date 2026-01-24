"use client";
import { useState } from "react";

export default function Home() {
  const [file, setFile] = useState(null);
  const [time, setTime] = useState(null);

  const handleSubmit = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("stl_file", file);

    const response = await fetch("http://127.0.0.1:8000/estimate-time", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();
    setTime(data.estimated_print_time_hours);
  };

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">3D Print Time Estimator</h1>

      <input
        type="file"
        accept=".stl"
        onChange={(e) => setFile(e.target.files[0])}
        className="mb-4"
      />
      <button
        onClick={handleSubmit}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Estimate Time
      </button>

      {time && (
        <p className="mt-4">Estimated Print Time: {time.toFixed(2)} hours</p>
      )}
    </div>
  );
}
