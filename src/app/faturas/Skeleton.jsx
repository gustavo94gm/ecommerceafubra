import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function SkeletonLoader() {
    return (
        <div className="flex flex-col p-10">
            <Skeleton className="mt-10 h-[2rem] w-[10rem] bg-green-600" />
            <div className="space-y-4 mt-4">
                <Skeleton className="h-[12rem] w-[50%] bg-green-500" />
                <Skeleton className="h-[12rem] w-[50%] bg-green-500" />
                <Skeleton className="h-[12rem] w-[50%] bg-green-500" />
                <Skeleton className="h-[12rem] w-[50%] bg-green-500" />
            </div>
            <Skeleton className="mt-7 h-[2rem] w-[10rem] bg-green-600" />
            <div className="space-y-4 mt-4">
                <Skeleton className="h-[12rem] w-[50%] bg-green-500" />
                <Skeleton className="h-[12rem] w-[50%] bg-green-500" />
                <Skeleton className="h-[12rem] w-[50%] bg-green-500" />
                <Skeleton className="h-[12rem] w-[50%] bg-green-500" />
            </div>
        </div>
    );
}
