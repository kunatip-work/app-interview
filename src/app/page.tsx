"use client";

import { useRouter } from "next/navigation";
import React, { useEffect } from "react";

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    router.push("/content");
  }, []);
  return <React.Fragment></React.Fragment>;
}
