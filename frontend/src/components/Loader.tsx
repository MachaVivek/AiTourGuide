import React from "react";

interface LoaderProps {
  fullscreen?: boolean;
}

const Loader: React.FC<LoaderProps> = ({ fullscreen = false }) => {
  return (
    <div
      className={`loader-container ${
        fullscreen
          ? "fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          : "absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      }`}
    >
      <div className="loader"></div>
    </div>
  );
};

export default Loader;
