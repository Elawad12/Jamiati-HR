"use client";

import { useCollection, useDoc, useFirestore, useMemoFirebase, useUser } from "@/firebase";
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
import { useDictionary } from "@/components/dictionary-provider";
import { Locale } from "@/i18n-config";
import { useParams } from "next/navigation";

export default function PayrollRunDetailsPage() {
  const params = useParams<{ runId: string; lang: Locale }>();
  const { runId, lang } = params;
  const dict = useDictionary();
  const firestore = useFirestore();
  const [selectedSlip, setSelectedSlip] = React.useState<any | null>(null);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const { isUserLoading } = useUser();


  const payrollRunDocRef = useMemoFirebase(() => isUserLoading ? null : doc(firestore, "payroll_runs", runId), [firestore, runId, isUserLoading]);
  const { data: payrollRunData, isLoading: runLoading } = useDoc<any>(payrollRunDocRef);
  
  const payrollSlipsQuery = useMemoFirebase(() => isUserLoading ? null : query(collection(firestore, "payroll_slips"), where("payrollRunId", "==", runId)), [firestore, runId, isUserLoading]);
  const { data: payrollSlipsData, isLoading: slipsLoading } = useCollection<any>(payrollSlipsQuery);

  const isLoading = isUserLoading || runLoading || slipsLoading;
  
  const handleViewSlip = (slip: any) => {
    setSelectedSlip(slip);
    setIsDialogOpen(true);
  }

  const pageTitle = payrollRunData 
    ? dict.payrollRunDetails.title.replace('{period}', format(payrollRunData.paymentDate.toDate(), "MMMM yyyy")) 
    : dict.nav.payroll;

  const dialogDescription = selectedSlip && payrollRunData 
    ? dict.payrollRunDetails.slipDetailsDescription.replace('{employeeName}', selectedSlip.employeeName).replace('{period}', format(payrollRunData.paymentDate.toDate(), "MMMM yyyy"))
    : "";

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title={isLoading ? dict.common.loading : pageTitle}>
        <Button asChild variant="outline">
          <Link href={`/${lang}/payroll`}>
            <ArrowLeft className={dict.common.dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} />
            {dict.payrollRunDetails.backToPayroll}
          </Link>
        </Button>
      </PageHeader>

      <Card>
        <CardHeader>
          <CardTitle>{dict.payrollRunDetails.slipsTitle}</CardTitle>
          <CardDescription>
            {dict.payrollRunDetails.slipsDescription}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{dict.payrollRunDetails.table.employee}</TableHead>
                <TableHead>{dict.payrollRunDetails.table.grossSalary}</TableHead>
                <TableHead>{dict.payrollRunDetails.table.totalDeductions}</TableHead>
                <TableHead>{dict.payrollRunDetails.table.netSalary}</TableHead>
                <TableHead>
                  <span className="sr-only">{dict.common.actions}</span>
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
                    {dict.payrollRunDetails.noSlips}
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
                <DialogTitle>{dict.payrollRunDetails.slipDetailsTitle}</DialogTitle>
                <DialogDescription>
                   {dialogDescription}
                </DialogDescription>
            </DialogHeader>
            {selectedSlip && <ViewSlipDetails slip={selectedSlip} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
