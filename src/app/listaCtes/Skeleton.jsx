import React from "react";
import { Skeleton } from "@/components/ui/skeleton"

export default function SkeletonLoader() {
    return (
        <div className="flex flex-col p-10">
            <Skeleton className="h-[8rem] w-full rounded-xl bg-green-500 mb-1" />
            <div className="space-y-1">
                <Skeleton className="h-[3rem] w-full bg-green-600" />
                <Skeleton className="h-[3rem] w-full bg-green-600" />
                <Skeleton className="h-[3rem] w-full bg-green-600" />
                <Skeleton className="h-[3rem] w-full bg-green-600" />
                <Skeleton className="h-[3rem] w-full bg-green-600" />
                <Skeleton className="h-[3rem] w-full bg-green-600" />
                <Skeleton className="h-[3rem] w-full bg-green-600" />
                <Skeleton className="h-[3rem] w-full bg-green-600" />
                <Skeleton className="h-[3rem] w-full bg-green-600" />
                <Skeleton className="h-[3rem] w-full bg-green-600" />
                <Skeleton className="h-[3rem] w-full bg-green-600" />
                <Skeleton className="h-[3rem] w-full bg-green-600" />
                <Skeleton className="h-[3rem] w-full bg-green-600" />
            </div>
        </div>
    );
}