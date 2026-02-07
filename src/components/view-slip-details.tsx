"use client";

import React from 'react';
import { Separator } from './ui/separator';
import { useDictionary } from './dictionary-provider';

type ViewSlipDetailsProps = {
  slip: any;
};

const DetailRow = ({ label, value, isBold = false, isTotal = false, sdgLabel }: { label: string; value: string | number; isBold?: boolean; isTotal?: boolean, sdgLabel: string }) => (
  <div className={`flex justify-between py-1.5 ${isTotal ? 'text-base font-semibold border-t pt-2' : 'text-sm'}`}>
    <span className={isBold ? 'font-semibold' : 'text-muted-foreground'}>{label.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</span>
    <span className={isBold ? 'font-semibold' : ''}>{typeof value === 'number' ? value.toLocaleString() : value} {sdgLabel}</span>
  </div>
);

export function ViewSlipDetails({ slip }: ViewSlipDetailsProps) {
  const dict = useDictionary();
  if (!slip) return null;

  const { basicSalary, earnings, deductions, grossSalary, totalDeductions, netSalary } = slip;

  const safeEarnings = earnings || {};
  const safeDeductions = deductions || {};


  return (
    <div className="space-y-4 py-4 text-sm">
      <div>
        <h4 className="mb-2 font-semibold text-base">{dict.slipDetails.earnings}</h4>
        <div className="space-y-1 pl-2">
            <DetailRow label={dict.slipDetails.basicSalary} value={basicSalary || 0} sdgLabel={dict.common.sdg} />
            {Object.entries(safeEarnings).filter(([_, value]) => value !== 0).map(([key, value]) => (
                <DetailRow key={key} label={key} value={value as number || 0} sdgLabel={dict.common.sdg} />
            ))}
        </div>
         <DetailRow label={dict.slipDetails.grossSalary} value={grossSalary || 0} isTotal sdgLabel={dict.common.sdg} />
      </div>

      <Separator />

      <div>
        <h4 className="mb-2 font-semibold text-base">{dict.slipDetails.deductions}</h4>
        <div className="space-y-1 pl-2">
            {Object.entries(safeDeductions).filter(([_, value]) => value !== 0).map(([key, value]) => (
                <DetailRow key={key} label={key} value={value as number || 0} sdgLabel={dict.common.sdg} />
            ))}
        </div>
         <DetailRow label={dict.slipDetails.totalDeductions} value={totalDeductions || 0} isTotal sdgLabel={dict.common.sdg} />
      </div>
      
      <Separator />

      <div className="flex justify-between text-lg font-bold pt-2">
        <span>{dict.slipDetails.netSalary}</span>
        <span>{(netSalary || 0).toLocaleString()} {dict.common.sdg}</span>
      </div>
    </div>
  );
}
