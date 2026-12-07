import React, { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "contained" | "ghost";
  color?: "confirm" | "cancel" | "neutral";
}

export default function Button(props: ButtonProps) {
  const getColors = () => {
    if (props.color === "cancel")
      return "text-red-600 bg-red-600 hover:bg-red-600 hover:text-white";

    if (props.color === "neutral")
      return "text-muted-foreground bg-transparent border"
      
    return "text-primary bg-gradient-primary hover:bg-primary-dark hover:text-white";
  };

  const getVariant = () => {
    if (props.variant === "ghost") return "bg-transparent bg-none";

    return "text-white border-none";
  };

  return (
    <button
      {...props}
      className={`w-full flex flex-row justify-center items-center gap-1 rounded-md py-1.5 px-3 text-center font-semibold transition cursor-pointer ${getColors()} ${getVariant()} disabled:bg-none disabled:bg-gray-200 disabled:cursor-default disabled:text-gray-400`}
    >
      {props.children}
    </button>
  );
}
