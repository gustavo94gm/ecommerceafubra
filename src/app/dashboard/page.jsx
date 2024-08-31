import Sidebar from "@/components/Menu";
import React from "react";
import FaturaChart from "@/components/FaturaChart";

export default function Dashboard() {
    return (
        <div>
            <Sidebar />
            <div className="p-4">
                <FaturaChart />
            </div>
        </div>
    );
}