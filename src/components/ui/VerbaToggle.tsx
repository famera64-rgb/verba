import type { ComponentPropsWithoutRef } from "react";

type ToggleProps = Omit<ComponentPropsWithoutRef<"input">, "type" | "role"> & {
  variant?: "check" | "switch";
};

export function VerbaToggle({ variant = "check", className = "", ...props }: ToggleProps) {
  return (
    <input
      type="checkbox"
      role={variant === "switch" ? "switch" : undefined}
      className={"vb-toggle vb-toggle-" + variant + " " + className}
      {...props}
    />
  );
}
