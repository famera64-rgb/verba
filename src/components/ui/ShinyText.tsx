"use client";

import React from "react";
import { motion } from "framer-motion";

interface ShinyTextProps {
  text: string;
  fontSize?: number;
}

export function ShinyText({ text, fontSize = 13 }: ShinyTextProps) {
  return (
    <motion.span
      initial={{ backgroundPosition: "200% 0" }}
      animate={{ backgroundPosition: "-200% 0" }}
      transition={{ repeat: Infinity, duration: 2.4, ease: "linear" }}
      style={{
        display: "inline-block",
        fontSize,
        fontWeight: 600,
        backgroundImage:
          "linear-gradient(110deg, #94a3b8 35%, #1e293b 50%, #94a3b8 65%)",
        backgroundSize: "220% 100%",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        backgroundClip: "text",
      }}
    >
      {text}
    </motion.span>
  );
}
