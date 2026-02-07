"use client";

import { PlusCircle, Search, Trash2 } from "lucide-react";
import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/page-header";
import { useCollection, useFirestore, useMemoFirebase, deleteDocumentNonBlocking } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { AddAdvanceForm } from "@/components/add-advance-form";
import { format } from "date-fns";

export default function AdvancesPage() {
  const [addDialogOpen, setAddDialogOpen] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [advanceToDelete, setAdvanceToDelete] = React.useState<any | null>(null);
  const [searchTerm, setSearchTerm] = React.useState("");
  const firestore = useFirestore();
  const { toast } = useToast();

  const advancesQuery = useMemoFirebase(() => collection(firestore, 'advances'), [firestore]);
  const { data: advancesData, isLoading: advancesLoading } = useCollection<any>(advancesQuery);

  const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
  const { data: employeesData, isLoading: employeesLoading } = useCollection<any>(employeesQuery);
  
  const isLoading = advancesLoading || employeesLoading;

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
        title: "Advance Deleted",
        description: `The advance for ${advanceToDelete.employeeName} has been deleted.`,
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
      <PageHeader title="Salary Advances">
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Advance
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Advance</DialogTitle>
              <DialogDescription>
                  Fill in the details to record a new salary advance.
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
          <CardTitle>Advance Management</CardTitle>
          <CardDescription>
            Track and manage all employee salary advances.
          </CardDescription>
          <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by employee name..." 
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
                <TableHead>Employee</TableHead>
                <TableHead>Amount (SDG)</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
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
                        {advance.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                       <Button variant="ghost" size="icon" onClick={() => handleDeleteRequest(advance)} disabled={advance.status === 'Repaid'}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                          <span className="sr-only">Delete</span>
                        </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    No advances found.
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
              <AlertDialogTitle>Are you sure you want to delete this advance?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the advance record for{" "}
                <span className="font-semibold">{advanceToDelete?.employeeName}</span>.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setAdvanceToDelete(null)}>Cancel</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={handleConfirmDelete}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
    </div>
  );
}
