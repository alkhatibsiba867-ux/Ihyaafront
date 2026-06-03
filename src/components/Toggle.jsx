import React from "react";

const Toggle = ({ isOn, onToggle, color }) => {
  return (
    <div
      onClick={onToggle}
      style={{
        width: 52,
        height: 28,
        backgroundColor: isOn ? color : "#ccc",
        borderRadius: 20,
        position: "relative",
        cursor: "pointer",
        transition: "0.3s",
      }}
    >
      <div
        style={{
          width: 22,
          height: 22,
          background: "#fff",
          borderRadius: "50%",
          position: "absolute",
          top: 3,
          left: isOn ? 27 : 3,
          transition: "0.3s",
        }}
      />
    </div>
  );
};

export default Toggle;