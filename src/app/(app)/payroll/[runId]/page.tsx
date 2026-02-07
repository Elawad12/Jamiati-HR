"use client";

import { useCollection, useDoc, useFirestore, useMemoFirebase } from "@/firebase";
import { doc, collection, query, where } from "firebase/firestore";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { ArrowLeft, Eye } from "lucide-react";
import { format } from "date-fns";
import React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ViewSlipDetails } from "@/components/view-slip-details";

export default function PayrollRunDetailsPage({ params }: { params: { runId: string } }) {
  const { runId } = params;
  const firestore = useFirestore();
  const [selectedSlip, setSelectedSlip] = React.useState<any | null>(null);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);


  const payrollRunDocRef = useMemoFirebase(() => doc(firestore, "payroll_runs", runId), [firestore, runId]);
  const { data: payrollRunData, isLoading: runLoading } = useDoc<any>(payrollRunDocRef);
  
  const payrollSlipsQuery = useMemoFirebase(() => query(collection(firestore, "payroll_slips"), where("payrollRunId", "==", runId)), [firestore, runId]);
  const { data: payrollSlipsData, isLoading: slipsLoading } = useCollection<any>(payrollSlipsQuery);

  const isLoading = runLoading || slipsLoading;
  
  const handleViewSlip = (slip: any) => {
    setSelectedSlip(slip);
    setIsDialogOpen(true);
  }

  const pageTitle = payrollRunData 
    ? `Payroll Details for ${format(payrollRunData.paymentDate.toDate(), "MMMM yyyy")}` 
    : "Payroll Details";

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title={isLoading ? "Loading..." : pageTitle}>
        <Button asChild variant="outline">
          <Link href="/payroll">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Payroll
          </Link>
        </Button>
      </PageHeader>

      <Card>
        <CardHeader>
          <CardTitle>Payroll Slips</CardTitle>
          <CardDescription>
            Showing all employee payroll slips for this run.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Gross Salary (SDG)</TableHead>
                <TableHead>Total Deductions (SDG)</TableHead>
                <TableHead>Net Salary (SDG)</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-20" /></TableCell>
                  </TableRow>
                ))
              ) : payrollSlipsData && payrollSlipsData.length > 0 ? (
                payrollSlipsData.map((slip) => (
                  <TableRow key={slip.id}>
                    <TableCell className="font-medium">{slip.employeeName}</TableCell>
                    <TableCell>{slip.grossSalary.toLocaleString()}</TableCell>
                    <TableCell>{slip.totalDeductions.toLocaleString()}</TableCell>
                    <TableCell className="font-semibold">{slip.netSalary.toLocaleString()}</TableCell>
                    <TableCell className="text-right">
                       <Button variant="ghost" size="sm" onClick={() => handleViewSlip(slip)}>
                            <Eye className="h-4 w-4" />
                       </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    No payroll slips found for this run.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle>Payroll Slip Details</DialogTitle>
                <DialogDescription>
                    Detailed breakdown for {selectedSlip?.employeeName} for {payrollRunData ? format(payrollRunData.paymentDate.toDate(), "MMMM yyyy") : ''}.
                </DialogDescription>
            </DialogHeader>
            {selectedSlip && <ViewSlipDetails slip={selectedSlip} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
