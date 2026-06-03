import React from "react";

const SettingRow = ({ title, icon, buttonText }) => {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        background: "#EADFBF",
        padding: "10px",
        borderRadius: 10,
        alignItems: "center",
      }}
    >
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        {icon}
        {title}
      </div>

      <button
        style={{
          background: "#D6B85A",
          border: "none",
          padding: "6px 12px",
          borderRadius: 6,
          cursor: "pointer",
        }}
      >
        {buttonText}
      </button>
    </div>
  );
};

export default SettingRow;