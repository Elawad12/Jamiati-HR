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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";


export default function PayrollPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const payrollsQuery = useMemoFirebase(() => collection(firestore, 'payrolls'), [firestore]);
  const { data: payrollsData, isLoading: payrollsLoading } = useCollection<any>(payrollsQuery);

  const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
  const { data: employeesData, isLoading: employeesLoading } = useCollection<any>(employeesQuery);

  const salaryGradesQuery = useMemoFirebase(() => collection(firestore, 'salary_grades'), [firestore]);
  const { data: salaryGradesData, isLoading: salaryGradesLoading } = useCollection<any>(salaryGradesQuery);

  const isLoading = payrollsLoading || employeesLoading || salaryGradesLoading;

  const { lastPayrollAmount, nextPayrollDate, payrollHistory, lastPayrollPeriod } = React.useMemo(() => {
    if (!payrollsData) {
      return { lastPayrollAmount: 0, nextPayrollDate: "N/A", payrollHistory: [], lastPayrollPeriod: "N/A" };
    }

    const sortedPayrolls = [...payrollsData]
      .sort((a, b) => {
        const dateA = a.paymentDate?.toDate ? a.paymentDate.toDate() : new Date(a.paymentDate);
        const dateB = b.paymentDate?.toDate ? b.paymentDate.toDate() : new Date(b.paymentDate);
        return dateB.getTime() - dateA.getTime();
      });

    const lastPayroll = sortedPayrolls[0];
    const lastPayrollAmount = lastPayroll?.netSalary || 0;
    const lastPayrollPeriod = lastPayroll ? format(lastPayroll.paymentDate.toDate ? lastPayroll.paymentDate.toDate() : new Date(lastPayroll.paymentDate), "MMMM yyyy") : "N/A";
    
    let nextPayrollDate = "N/A";
    if(lastPayroll) {
        const lastDate = lastPayroll.paymentDate.toDate ? lastPayroll.paymentDate.toDate() : new Date(lastPayroll.paymentDate);
        const nextDate = new Date(lastDate.setMonth(lastDate.getMonth() + 1));
        nextPayrollDate = format(nextDate, "MMMM dd, yyyy");
    }

    const payrollHistory = sortedPayrolls.map(run => ({
      ...run,
      id: run.id,
      period: format(run.paymentDate.toDate ? run.paymentDate.toDate() : new Date(run.paymentDate), "MMMM yyyy"),
      runDate: format(run.paymentDate.toDate ? run.paymentDate.toDate() : new Date(run.paymentDate), "yyyy-MM-dd"),
      amount: run.netSalary.toLocaleString(),
      status: "Paid" // Assuming all historical records are 'Paid'
    }));

    return { lastPayrollAmount, nextPayrollDate, payrollHistory, lastPayrollPeriod };

  }, [payrollsData]);

  const handleRunPayroll = () => {
    if (!employeesData || !salaryGradesData) {
      toast({
        variant: "destructive",
        title: "Error running payroll",
        description: "Could not load employee or salary grade data.",
      });
      return;
    }

    const { totalGross, employeeCount } = employeesData.reduce(
      (acc, emp) => {
        const grade = salaryGradesData.find(g => g.id === emp.salaryGradeId);
        if (grade) {
          acc.totalGross += grade.amount;
        }
        return acc;
      },
      { totalGross: 0, employeeCount: employeesData.length }
    );
    
    const newPayrollRun = {
      paymentDate: new Date(),
      grossSalary: totalGross,
      deductions: 0, // Assuming no deductions for now
      netSalary: totalGross, // net = gross - deductions
      employeeCount: employeeCount,
    };

    const payrollsCollection = collection(firestore, 'payrolls');
    addDocumentNonBlocking(payrollsCollection, newPayrollRun)
      .then(() => {
        toast({
          title: "Payroll Run Successful",
          description: `Payroll has been processed for ${employeeCount} employees.`,
        });
      })
      .catch((err) => {
        // The non-blocking update will handle showing the permission error via the global listener
        console.error("Error running payroll: ", err);
      });
  };


  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title="Payroll">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Run New Payroll
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure you want to run payroll?</AlertDialogTitle>
              <AlertDialogDescription>
                This will calculate and finalize the payroll for all employees for the current period. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleRunPayroll}>Continue</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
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

    