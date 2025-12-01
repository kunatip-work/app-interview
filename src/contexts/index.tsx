"use client";
import React, { createContext, useContext, useState } from "react";

export type Content = {
  id: string;
  title: string;
  status: "published" | "draft";
  updatedAt: string;
  content: string; // rich text
  image: { src: string | null; alt: string | null } | null; // ✅ เก็บรูปเดียว
};

type GlobalContextType = {
  contentList: Content[];
  setContentList: React.Dispatch<React.SetStateAction<Content[]>>;
};

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export const GlobalProvider = ({ children }: { children: React.ReactNode }) => {
  const [contentList, setContentList] = useState<Content[]>([]);

  return (
    <GlobalContext.Provider value={{ contentList, setContentList }}>
      {children}
    </GlobalContext.Provider>
  );
};

export const useGlobalContext = () => {
  const context = useContext(GlobalContext);
  if (!context) {
    throw new Error("useGlobalContext must be used within a GlobalProvider");
  }
  return context;
};
