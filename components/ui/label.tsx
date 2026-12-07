import React, { LabelHTMLAttributes } from "react";

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  children: React.ReactNode;
  error?: boolean;
}
export default function Label(props: LabelProps) {
  return (
    <label
      className={`
        mb-1 text-muted-foreground text-sm
        ${props.error ? "text-red-600" : ""}
      `}
      {...props}
    >
      {props.children}
    </label>
  );
}
