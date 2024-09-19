import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function SkeletonLoader() {
    return (
        <div className="flex flex-col pl-11 mt-6">
            <Skeleton className="h-[2rem] w-[22.5rem] bg-green-600" />
                <Skeleton className="h-[2.5rem] mt-3 w-[28rem] bg-green-500" />
            <div className="space-y-4 mt-4 p-10">
                <Skeleton className="h-[12rem] w-[50%] bg-green-500" />
                <Skeleton className="h-[12rem] w-[50%] bg-green-500" />
                <Skeleton className="h-[12rem] w-[50%] bg-green-500" />
            </div>
        </div>
    );
}
