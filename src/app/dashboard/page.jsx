import Sidebar from "@/components/Menu";
import React from "react";
import FaturaChart from "@/components/FaturaChart";

export default function Dashboard() {
    return (
        <div>
            <Sidebar />
            <div className="p-4">
                <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
                <FaturaChart />
            </div>
        </div>
    );
}