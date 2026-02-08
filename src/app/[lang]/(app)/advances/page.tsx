"use client";

import { PlusCircle, Search, Trash2 } from "lucide-react";
import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { useCollection, useFirestore, useMemoFirebase, deleteDocumentNonBlocking, useUser } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { AddAdvanceForm } from "@/components/add-advance-form";
import { format } from "date-fns";
import { useDictionary } from "@/components/dictionary-provider";
import { Locale } from "@/i18n-config";
import { useParams } from "next/navigation";

export default function AdvancesPage() {
  const params = useParams();
  const lang = params.lang as Locale;
  const dict = useDictionary();
  const [addDialogOpen, setAddDialogOpen] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [advanceToDelete, setAdvanceToDelete] = React.useState<any | null>(null);
  const [searchTerm, setSearchTerm] = React.useState("");
  const firestore = useFirestore();
  const { toast } = useToast();
  const { isUserLoading } = useUser();

  const advancesQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'advances'), [firestore, isUserLoading]);
  const { data: advancesData, isLoading: advancesLoading } = useCollection<any>(advancesQuery);

  const employeesQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'employees'), [firestore, isUserLoading]);
  const { data: employeesData, isLoading: employeesLoading } = useCollection<any>(employeesQuery);
  
  const isLoading = isUserLoading || advancesLoading || employeesLoading;

  const handleDeleteRequest = (advance: any) => {
    setAdvanceToDelete(advance);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!advanceToDelete || !firestore) return;
    const advanceDocRef = doc(firestore, 'advances', advanceToDelete.id);
    deleteDocumentNonBlocking(advanceDocRef);
    toast({
        variant: "destructive",
        title: dict.advances.toasts.deleted,
        description: dict.advances.toasts.deletedDescription.replace('{employeeName}', advanceToDelete.employeeName),
    });
    setDeleteDialogOpen(false);
    setAdvanceToDelete(null);
  };

  const advances = React.useMemo(() => {
    if (!advancesData || !employeesData) {
      return [];
    }
    const allAdvances = advancesData.map(adv => {
      const employee = employeesData.find(emp => emp.id === adv.employeeId);
      return {
        ...adv,
        employeeName: employee ? [employee.firstName, employee.middleName, employee.thirdName, employee.lastName].filter(Boolean).join(' ') : "Unknown Employee",
        date: adv.date?.toDate ? format(adv.date.toDate(), "PPP") : "N/A",
      };
    });

    if (!searchTerm) {
      return allAdvances.sort((a,b) => (b.date?.toDate?.() || 0) - (a.date?.toDate?.() || 0));
    }

    return allAdvances.filter(adv =>
      adv.employeeName.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a,b) => (b.date?.toDate?.() || 0) - (a.date?.toDate?.() || 0));

  }, [advancesData, employeesData, searchTerm]);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title={dict.advances.title}>
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className={dict.common.dir === 'rtl' ? "ml-2 h-4 w-4" : "mr-2 h-4 w-4"} /> {dict.advances.addAdvance}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{dict.advances.dialogs.addTitle}</DialogTitle>
              <DialogDescription>
                  {dict.advances.dialogs.addDescription}
              </DialogDescription>
            </DialogHeader>
            <AddAdvanceForm 
              employees={employeesData || []}
              onSuccess={() => setAddDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>{dict.advances.manageTitle}</CardTitle>
          <CardDescription>
            {dict.advances.manageDescription}
          </CardDescription>
          <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder={dict.advances.searchPlaceholder}
              className="w-full rounded-lg bg-background pl-8 md:w-1/3"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{dict.advances.table.employee}</TableHead>
                <TableHead>{dict.advances.table.amount}</TableHead>
                <TableHead>{dict.advances.table.date}</TableHead>
                <TableHead>{dict.advances.table.status}</TableHead>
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
                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                  </TableRow>
                ))
              ) : advances.length > 0 ? (
                advances.map((advance) => (
                  <TableRow key={advance.id}>
                    <TableCell className="font-medium">{advance.employeeName}</TableCell>
                    <TableCell>{advance.amount.toLocaleString()}</TableCell>
                    <TableCell>{advance.date}</TableCell>
                    <TableCell>
                      <Badge variant={advance.status === "Pending" ? "outline" : "secondary"}>
                        {dict.advances.statuses[advance.status as keyof typeof dict.advances.statuses]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                       <Button variant="ghost" size="icon" onClick={() => handleDeleteRequest(advance)} disabled={advance.status === 'Repaid'}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                          <span className="sr-only">{dict.common.delete}</span>
                        </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    {dict.advances.noAdvances}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{dict.advances.dialogs.deleteTitle}</AlertDialogTitle>
              <AlertDialogDescription>
                {dict.advances.dialogs.deleteDescription.replace('{employeeName}', advanceToDelete?.employeeName)}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setAdvanceToDelete(null)}>{dict.common.cancel}</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={handleConfirmDelete}>{dict.common.delete}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
    </div>
  );
}
