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

  return (
    <div className="space-y-4 py-4 text-sm">
      <div>
        <h4 className="mb-2 font-semibold text-base">Earnings</h4>
        <div className="space-y-1 pl-2">
            <DetailRow label="Basic Salary" value={basicSalary} />
            {earnings.costOfLiving > 0 && <DetailRow label="Cost of Living" value={earnings.costOfLiving} />}
            {earnings.transportation > 0 && <DetailRow label="Transportation" value={earnings.transportation} />}
            {earnings.housing > 0 && <DetailRow label="Housing" value={earnings.housing} />}
            {earnings.natureOfWork > 0 && <DetailRow label="Nature of Work" value={earnings.natureOfWork} />}
            {earnings.clothing > 0 && <DetailRow label="Clothing" value={earnings.clothing} />}
            {earnings.books > 0 && <DetailRow label="Books" value={earnings.books} />}
            {earnings.infection > 0 && <DetailRow label="Infection" value={earnings.infection} />}
            {earnings.special > 0 && <DetailRow label="Special" value={earnings.special} />}
        </div>
         <DetailRow label="Gross Salary" value={grossSalary} isTotal />
      </div>

      <Separator />

      <div>
        <h4 className="mb-2 font-semibold text-base">Deductions</h4>
        <div className="space-y-1 pl-2">
            {deductions.socialSecurity > 0 && <DetailRow label="Social Security" value={deductions.socialSecurity} />}
            {deductions.tax > 0 && <DetailRow label="Tax" value={deductions.tax} />}
            {deductions.absences > 0 && <DetailRow label="Absence" value={deductions.absences} />}
            {deductions.advances > 0 && <DetailRow label="Advances" value={deductions.advances} />}
        </div>
         <DetailRow label="Total Deductions" value={totalDeductions} isTotal />
      </div>
      
      <Separator />

      <div className="flex justify-between text-lg font-bold pt-2">
        <span>Net Salary</span>
        <span>{netSalary.toLocaleString()} SDG</span>
      </div>
    </div>
  );
}
