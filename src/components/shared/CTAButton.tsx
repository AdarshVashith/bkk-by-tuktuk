"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/astryx";
import { Link } from "@/i18n/navigation";

interface CTAButtonProps {
  label: string;
  href?: string;
  external?: boolean;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  icon?: ReactNode;
  endContent?: ReactNode;
  onClick?: () => void;
}

export function CTAButton({
  label,
  href,
  external = false,
  variant = "primary",
  size = "lg",
  icon,
  endContent,
  onClick,
}: CTAButtonProps) {
  if (href && external) {
    return (
      <Button
        label={label}
        variant={variant}
        size={size}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        icon={icon}
        endContent={endContent as never}
      />
    );
  }

  if (href) {
    return (
      <Button
        label={label}
        variant={variant}
        size={size}
        href={href}
        as={Link as never}
        icon={icon}
        endContent={endContent as never}
      />
    );
  }

  return (
    <Button
      label={label}
      variant={variant}
      size={size}
      icon={icon}
      endContent={endContent as never}
      onClick={onClick}
    />
  );
}
