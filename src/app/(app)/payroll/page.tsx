"use client";

import { PlusCircle } from "lucide-react";
import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from 'date-fns';

export default function PayrollPage() {
  const firestore = useFirestore();
  const payrollsQuery = useMemoFirebase(() => collection(firestore, 'payrolls'), [firestore]);
  const { data: payrollsData, isLoading } = useCollection<any>(payrollsQuery);

  const { lastPayrollAmount, nextPayrollDate, payrollHistory, lastPayrollPeriod } = React.useMemo(() => {
    if (!payrollsData) {
      return { lastPayrollAmount: 0, nextPayrollDate: "N/A", payrollHistory: [], lastPayrollPeriod: "N/A" };
    }

    const sortedPayrolls = [...payrollsData]
      .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime());

    const lastPayroll = sortedPayrolls[0];
    const lastPayrollAmount = lastPayroll?.netSalary || 0;
    const lastPayrollPeriod = lastPayroll ? format(new Date(lastPayroll.paymentDate), "MMMM yyyy") : "N/A";
    
    let nextPayrollDate = "N/A";
    if(lastPayroll) {
        const lastDate = new Date(lastPayroll.paymentDate);
        const nextDate = new Date(lastDate.setMonth(lastDate.getMonth() + 1));
        nextPayrollDate = format(nextDate, "MMMM dd, yyyy");
    }

    const payrollHistory = sortedPayrolls.map(run => ({
      ...run,
      id: run.id,
      period: format(new Date(run.paymentDate), "MMMM yyyy"),
      runDate: format(new Date(run.paymentDate), "yyyy-MM-dd"),
      amount: run.netSalary.toLocaleString(),
      status: "Paid" // Assuming all historical records are 'Paid'
    }));

    return { lastPayrollAmount, nextPayrollDate, payrollHistory, lastPayrollPeriod };

  }, [payrollsData]);


  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title="Payroll">
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Run New Payroll
        </Button>
      </PageHeader>
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Last Payroll Amount</CardDescription>
            {isLoading ? <Skeleton className="mt-1 h-8 w-3/4" /> : <CardTitle className="text-3xl">SDG {lastPayrollAmount.toLocaleString()}</CardTitle>}
          </CardHeader>
          <CardContent>
             {isLoading ? <Skeleton className="h-4 w-1/2" /> : <div className="text-xs text-muted-foreground">For {lastPayrollPeriod}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Next Payroll Date</CardDescription>
             {isLoading ? <Skeleton className="mt-1 h-8 w-3/4" /> : <CardTitle className="text-3xl">{nextPayrollDate}</CardTitle>}
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">Scheduled run</div>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Payroll History</CardTitle>
          <CardDescription>Review past payroll runs.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Period</TableHead>
                <TableHead>Run Date</TableHead>
                <TableHead>Total Amount (SDG)</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                 [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                  </TableRow>
                ))
              ) : payrollHistory.length > 0 ? (
                payrollHistory.map((run) => (
                <TableRow key={run.id}>
                  <TableCell className="font-medium">{run.period}</TableCell>
                  <TableCell>{run.runDate}</TableCell>
                  <TableCell>{run.amount}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{run.status}</Badge>
                  </TableCell>
                </TableRow>
              ))) : (
                 <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    No payroll history found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
