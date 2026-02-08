"use client";

import { useDictionary } from "@/components/dictionary-provider";
import React from "react";

const ProcurementModule = () => {
    const dict = useDictionary();
    return (
        <div className="animate-in slide-in-from-bottom-12 duration-500">
            <h2 className="text-3xl font-black text-slate-900 mb-10">{dict.nav.procurement}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-emerald-50 p-8 rounded-3xl border border-emerald-100">
                <p className="text-emerald-700 font-bold">{dict.procurement?.pendingRequests || 'Pending Requests'}</p>
                <h4 className="text-3xl font-black text-emerald-800 mt-2">12</h4>
            </div>
            <div className="bg-blue-50 p-8 rounded-3xl border border-blue-100">
                <p className="text-blue-700 font-bold">{dict.procurement?.activeVendors || 'Active Vendors'}</p>
                <h4 className="text-3xl font-black text-blue-800 mt-2">45</h4>
            </div>
            <div className="bg-purple-50 p-8 rounded-3xl border border-purple-100">
                <p className="text-purple-700 font-bold">{dict.procurement?.totalInventoryValue || 'Total Inventory Value'}</p>
                <h4 className="text-3xl font-black text-purple-800 mt-2">SDG 2.4M</h4>
            </div>
            </div>
        </div>
    );
};

export default function ProcurementPage() {
    return <ProcurementModule />;
}
