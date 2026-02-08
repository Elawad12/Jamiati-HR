"use client";

import { PlusCircle, Check, X } from "lucide-react";
import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { useCollection, useFirestore, useMemoFirebase, updateDocumentNonBlocking, useUser } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { useDictionary } from "@/components/dictionary-provider";
import { Locale } from "@/i18n-config";
import { useParams } from "next/navigation";
import { AddLeaveForm } from "@/components/add-leave-form";

export default function LeavesPage() {
  const params = useParams();
  const lang = params.lang as Locale;
  const dict = useDictionary();
  const [addDialogOpen, setAddDialogOpen] = React.useState(false);
  const firestore = useFirestore();
  const { toast } = useToast();
  const { isUserLoading } = useUser();

  const leavesQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'leaves'), [firestore, isUserLoading]);
  const { data: leavesData, isLoading: leavesLoading } = useCollection<any>(leavesQuery);

  const employeesQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'employees'), [firestore, isUserLoading]);
  const { data: employeesData, isLoading: employeesLoading } = useCollection<any>(employeesQuery);
  
  const isLoading = isUserLoading || leavesLoading || employeesLoading;

  const handleStatusUpdate = (leaveId: string, status: 'Approved' | 'Rejected', employeeName: string) => {
    if (!firestore) return;
    const leaveDocRef = doc(firestore, 'leaves', leaveId);
    updateDocumentNonBlocking(leaveDocRef, { status });
    toast({
        title: dict.leaves.toasts.statusUpdated,
        description: dict.leaves.toasts.statusUpdatedDescription.replace('{status}', dict.leaves.statuses[status]).replace('{employeeName}', employeeName),
    });
  };

  const leaves = React.useMemo(() => {
    if (!leavesData || !employeesData) {
      return [];
    }
    const allLeaves = leavesData.map(leave => {
      const employee = employeesData.find(emp => emp.id === leave.employeeId);
      return {
        ...leave,
        employeeName: employee ? [employee.firstName, employee.middleName, employee.thirdName, employee.lastName].filter(Boolean).join(' ') : "Unknown Employee",
        startDate: leave.startDate?.toDate ? format(leave.startDate.toDate(), "PPP") : "N/A",
        endDate: leave.endDate?.toDate ? format(leave.endDate.toDate(), "PPP") : "N/A",
        leaveType: dict.leaves.leaveTypes[leave.leaveType as keyof typeof dict.leaves.leaveTypes] || leave.leaveType,
      };
    });

    return allLeaves.sort((a,b) => (b.startDate?.toDate?.() || 0) - (a.startDate?.toDate?.() || 0));

  }, [leavesData, employeesData, dict]);

  const badgeVariants: {[key: string]: "secondary" | "outline" | "destructive"} = {
      Pending: "outline",
      Approved: "secondary",
      Rejected: "destructive"
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title={dict.leaves.title}>
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className={dict.common.dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} /> {dict.leaves.addLeave}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{dict.leaves.dialogs.addTitle}</DialogTitle>
              <DialogDescription>
                  {dict.leaves.dialogs.addDescription}
              </DialogDescription>
            </DialogHeader>
            <AddLeaveForm 
              employees={employeesData || []}
              onSuccess={() => setAddDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>{dict.leaves.manageTitle}</CardTitle>
          <CardDescription>
            {dict.leaves.manageDescription}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{dict.leaves.table.employee}</TableHead>
                <TableHead>{dict.leaves.table.leaveType}</TableHead>
                <TableHead>{dict.leaves.table.startDate}</TableHead>
                <TableHead>{dict.leaves.table.endDate}</TableHead>
                <TableHead>{dict.leaves.table.status}</TableHead>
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
                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-16" /></TableCell>
                  </TableRow>
                ))
              ) : leaves.length > 0 ? (
                leaves.map((leave) => (
                  <TableRow key={leave.id}>
                    <TableCell className="font-medium">{leave.employeeName}</TableCell>
                    <TableCell>{leave.leaveType}</TableCell>
                    <TableCell>{leave.startDate}</TableCell>
                    <TableCell>{leave.endDate}</TableCell>
                    <TableCell>
                      <Badge variant={badgeVariants[leave.status]}>
                        {dict.leaves.statuses[leave.status as keyof typeof dict.leaves.statuses]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                       {leave.status === 'Pending' && (
                           <div className="flex items-center justify-end gap-2">
                               <Button variant="outline" size="icon" className="h-8 w-8 text-green-600" onClick={() => handleStatusUpdate(leave.id, 'Approved', leave.employeeName)}>
                                   <Check className="h-4 w-4" />
                               </Button>
                               <Button variant="destructive" size="icon" className="h-8 w-8" onClick={() => handleStatusUpdate(leave.id, 'Rejected', leave.employeeName)}>
                                   <X className="h-4 w-4" />
                               </Button>
                           </div>
                       )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">
                    {dict.leaves.noLeaves}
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
