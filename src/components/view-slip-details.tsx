"use client";

import React from 'react';
import { Separator } from './ui/separator';

type ViewSlipDetailsProps = {
  slip: any;
};

const DetailRow = ({ label, value, isBold = false, isTotal = false }: { label: string; value: string | number; isBold?: boolean; isTotal?: boolean }) => (
  <div className={`flex justify-between py-1.5 ${isTotal ? 'text-base font-semibold border-t pt-2' : 'text-sm'}`}>
    <span className={isBold ? 'font-semibold' : 'text-muted-foreground'}>{label}</span>
    <span className={isBold ? 'font-semibold' : ''}>{typeof value === 'number' ? value.toLocaleString() : value} SDG</span>
  </div>
);

export function ViewSlipDetails({ slip }: ViewSlipDetailsProps) {
  if (!slip) return null;

  const { basicSalary, earnings, deductions, grossSalary, totalDeductions, netSalary } = slip;

  // Ensure earnings and deductions are objects to prevent errors during destructuring or access
  const safeEarnings = earnings || {};
  const safeDeductions = deductions || {};


  return (
    <div className="space-y-4 py-4 text-sm">
      <div>
        <h4 className="mb-2 font-semibold text-base">Earnings</h4>
        <div className="space-y-1 pl-2">
            <DetailRow label="Basic Salary" value={basicSalary || 0} />
            <DetailRow label="Cost of Living" value={safeEarnings.costOfLiving || 0} />
            <DetailRow label="Transportation" value={safeEarnings.transportation || 0} />
            <DetailRow label="Housing" value={safeEarnings.housing || 0} />
            <DetailRow label="Nature of Work" value={safeEarnings.natureOfWork || 0} />
            <DetailRow label="Clothing" value={safeEarnings.clothing || 0} />
            <DetailRow label="Books" value={safeEarnings.books || 0} />
            <DetailRow label="Infection" value={safeEarnings.infection || 0} />
            <DetailRow label="Special" value={safeEarnings.special || 0} />
        </div>
         <DetailRow label="Gross Salary" value={grossSalary || 0} isTotal />
      </div>

      <Separator />

      <div>
        <h4 className="mb-2 font-semibold text-base">Deductions</h4>
        <div className="space-y-1 pl-2">
            <DetailRow label="Social Security" value={safeDeductions.socialSecurity || 0} />
            <DetailRow label="Tax" value={safeDeductions.tax || 0} />
            <DetailRow label="Absence" value={safeDeductions.absences || 0} />
            <DetailRow label="Advances" value={safeDeductions.advances || 0} />
        </div>
         <DetailRow label="Total Deductions" value={totalDeductions || 0} isTotal />
      </div>
      
      <Separator />

      <div className="flex justify-between text-lg font-bold pt-2">
        <span>Net Salary</span>
        <span>{(netSalary || 0).toLocaleString()} SDG</span>
      </div>
    </div>
  );
}
