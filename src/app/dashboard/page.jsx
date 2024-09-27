import Sidebar from "@/components/Menu";
import React, { Suspense } from "react";
import dynamic from 'next/dynamic';
import SkeletonLoader from './Skeleton';

const FaturaChart = dynamic(() => import('./FaturaChart'), {
    suspense: true,
    ssr: false,
    loading: () => <SkeletonLoader />,
});

export default function Dashboard() {
    return (
        <>
            <div className="flex">
                <Sidebar />
            </div>
            <div className="p-4 mt-28">
                <Suspense fallback={<SkeletonLoader />}>
                    <FaturaChart />
                </Suspense>
            </div>
        </>
    );
}