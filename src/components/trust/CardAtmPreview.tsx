"use client";

import { useState } from "react";
import { AtmCard } from "./AtmCard";

export function CardAtmPreview(props: {
  last4: string;
  holder: string;
  serviceBalance: number;
  serviceCurrency: string;
}) {
  const [hidden, setHidden] = useState(false);
  const mask = (v: string) => (hidden ? "••••••" : v);

  return (
    <AtmCard
      {...props}
      hidden={hidden}
      onToggleHidden={() => setHidden((v) => !v)}
      mask={mask}
    />
  );
}