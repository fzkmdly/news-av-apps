import React from "react";
import SiteHeader from "../app/components/SiteHeader";

export default function Public({ children }: { children: React.ReactNode }) { 
    return (
      <div className="min-h-screen bg-white text-zinc-900 dark:bg-black dark:text-zinc-50">
        <SiteHeader />
        {children}
      </div>
    );
}