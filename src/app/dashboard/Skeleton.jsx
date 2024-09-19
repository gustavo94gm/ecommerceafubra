import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function SkeletonLoader() {
    return (
        <div className="flex flex-col pl-11 mt-6">
            <Skeleton className="h-[2rem] w-[22.5rem] bg-green-600" />
            <Skeleton className="h-[2.5rem] mt-3 w-[30rem] bg-green-500" />
            <Skeleton className="h-[2rem] mt-4 w-[13rem] bg-green-500" />
            <Skeleton className="h-[2rem] mt-2 w-[6rem] bg-green-500" />
            <Skeleton className="h-[2.5rem] mt-2 w-[30rem] bg-green-500" />
            <Skeleton className="h-[2rem] mt-2 w-[6rem] bg-green-500" />
            <Skeleton className="h-[2.5rem] mt-2 w-[30rem] bg-green-500" />
            <Skeleton className="h-[2rem] mt-3 w-[12rem] bg-green-500" />
            <Skeleton className="h-[2rem] mt-3 w-[5rem] bg-green-500" />
            <Skeleton className="h-[2rem] mt-3 w-[5rem] bg-green-500" />
            <Skeleton className="h-[2rem] mt-3 w-[5rem] bg-green-500" />
            <Skeleton className="h-[2rem] mt-10 w-[12rem] bg-green-500" />
            <Skeleton className="h-[30rem] mt-5 w-[98%] bg-green-500" />
            <Skeleton className="h-[2rem] mt-20 w-[12rem] bg-green-500" />
            <Skeleton className="h-[30rem] mt-5 w-[98%] bg-green-500" />
        </div>
    );
}
