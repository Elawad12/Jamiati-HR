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
            {typeof safeEarnings.costOfLiving === 'number' && <DetailRow label="Cost of Living" value={safeEarnings.costOfLiving} />}
            {typeof safeEarnings.transportation === 'number' && <DetailRow label="Transportation" value={safeEarnings.transportation} />}
            {typeof safeEarnings.housing === 'number' && <DetailRow label="Housing" value={safeEarnings.housing} />}
            {typeof safeEarnings.natureOfWork === 'number' && <DetailRow label="Nature of Work" value={safeEarnings.natureOfWork} />}
            {typeof safeEarnings.clothing === 'number' && <DetailRow label="Clothing" value={safeEarnings.clothing} />}
            {typeof safeEarnings.books === 'number' && <DetailRow label="Books" value={safeEarnings.books} />}
            {typeof safeEarnings.infection === 'number' && <DetailRow label="Infection" value={safeEarnings.infection} />}
            {typeof safeEarnings.special === 'number' && <DetailRow label="Special" value={safeEarnings.special} />}
        </div>
         <DetailRow label="Gross Salary" value={grossSalary || 0} isTotal />
      </div>

      <Separator />

      <div>
        <h4 className="mb-2 font-semibold text-base">Deductions</h4>
        <div className="space-y-1 pl-2">
            {typeof safeDeductions.socialSecurity === 'number' && <DetailRow label="Social Security" value={safeDeductions.socialSecurity} />}
            {typeof safeDeductions.tax === 'number' && <DetailRow label="Tax" value={safeDeductions.tax} />}
            {typeof safeDeductions.absences === 'number' && <DetailRow label="Absence" value={safeDeductions.absences} />}
            {typeof safeDeductions.advances === 'number' && <DetailRow label="Advances" value={safeDeductions.advances} />}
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
