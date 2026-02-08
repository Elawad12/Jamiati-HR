"use client";

import React from "react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCollection, useFirestore, useMemoFirebase, errorEmitter, FirestorePermissionError, addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { collection, query, where, getDocs, doc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useDictionary, useLang } from "@/components/dictionary-provider";

export default function AttendancePage() {
  const lang = useLang();
  const dict = useDictionary();
  const firestore = useFirestore();
  const { toast } = useToast();

  const today = new Date();
  const [day, setDay] = React.useState<string>(String(today.getDate()));
  const [month, setMonth] = React.useState<string>(String(today.getMonth() + 1));
  const [year, setYear] = React.useState<string>(String(today.getFullYear()));
  const [date, setDate] = React.useState<Date>(today);

  React.useEffect(() => {
    if (day && month && year) {
        const newDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        if (!isNaN(newDate.getTime()) && newDate.getTime() !== date.getTime()) {
            setDate(newDate);
        }
    }
  }, [day, month, year, date]);

  const formattedDate = date ? format(date, "yyyy-MM-dd") : null;

  const employeesQuery = useMemoFirebase(() => collection(firestore, 'employees'), [firestore]);
  const { data: employeesData, isLoading: employeesLoading } = useCollection<any>(employeesQuery);

  const attendanceQuery = useMemoFirebase(() => {
    if (!firestore || !formattedDate) return null;
    return query(collection(firestore, 'attendances'), where('date', '==', formattedDate));
  }, [firestore, formattedDate]);

  const { data: attendanceData, isLoading: attendanceLoading } = useCollection<any>(attendanceQuery);

  const isLoading = employeesLoading || attendanceLoading;

  const handleStatusChange = (employeeId: string, status: string) => {
    if (!date || !firestore || !formattedDate) return;

    const q = query(collection(firestore, 'attendances'), 
        where('employeeId', '==', employeeId),
        where('date', '==', formattedDate)
    );
    
    getDocs(q).then(querySnapshot => {
        if (status === 'clear') {
            if (!querySnapshot.empty) {
                const recordDoc = querySnapshot.docs[0];
                const recordRef = doc(firestore, 'attendances', recordDoc.id);
                deleteDocumentNonBlocking(recordRef);
                toast({ title: dict.attendance.toasts.statusCleared, description: dict.attendance.toasts.statusClearedDescription });
            }
        } else {
            if (!querySnapshot.empty) {
                // Update existing record
                const recordDoc = querySnapshot.docs[0];
                const recordRef = doc(firestore, 'attendances', recordDoc.id);
                updateDocumentNonBlocking(recordRef, { status });
                toast({ title: dict.attendance.toasts.attendanceUpdated, description: dict.attendance.toasts.statusSaved });
            } else {
                // Create new record
                const attendanceCollection = collection(firestore, 'attendances');
                addDocumentNonBlocking(attendanceCollection, {
                    employeeId,
                    date: formattedDate,
                    status,
                });
                toast({ title: dict.attendance.toasts.attendanceMarked, description: dict.attendance.toasts.statusSaved });
            }
        }
    }).catch(error => {
        // This will catch read errors from getDocs
        console.error("Error getting attendance doc: ", error);
        const contextualError = new FirestorePermissionError({
          operation: 'list', // getDocs is a list operation
          path: `attendances`,
        });
        errorEmitter.emit('permission-error', contextualError);
    });
  };

  const employeeAttendanceList = React.useMemo(() => {
    if (!employeesData) return [];
    return employeesData.map(emp => {
      const attendanceRecord = attendanceData?.find(att => att.employeeId === emp.id);
      const avatarIndex = emp.id ? (emp.id.charCodeAt(emp.id.length - 1) % 5) + 1 : 1;
      const avatarId = `emp-avatar-${avatarIndex}`;
      const avatarPlaceholder = PlaceHolderImages.find(p => p.id === avatarId);

      return {
        ...emp,
        name: [emp.firstName, emp.middleName, emp.thirdName, emp.lastName].filter(Boolean).join(' '),
        status: attendanceRecord?.status,
        avatarUrl: avatarPlaceholder?.imageUrl,
        avatarHint: avatarPlaceholder?.imageHint,
      };
    });
  }, [employeesData, attendanceData]);

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);
  const months = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: new Date(2000, i).toLocaleString(lang, { month: 'long' }) }));
  const days = Array.from({ length: 31 }, (_, i) => String(i + 1));


  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title={dict.attendance.title}>
        <div className="flex gap-2">
            <Select value={day} onValueChange={setDay}>
                <SelectTrigger className="w-[100px]"><SelectValue placeholder={dict.common.day} /></SelectTrigger>
                <SelectContent>{days.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={month} onValueChange={setMonth}>
                <SelectTrigger className="w-[120px]"><SelectValue placeholder={dict.common.month} /></SelectTrigger>
                <SelectContent>{months.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={year} onValueChange={setYear}>
                <SelectTrigger className="w-[110px]"><SelectValue placeholder={dict.common.year} /></SelectTrigger>
                <SelectContent>{years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
            </Select>
        </div>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>{dict.attendance.sheetTitle}</CardTitle>
          <CardDescription>
            {dict.attendance.sheetDescription}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{dict.attendance.employee}</TableHead>
                <TableHead className="w-[200px] text-right">{dict.attendance.status}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-9 w-9 rounded-full" />
                        <div className="grid gap-1">
                          <Skeleton className="h-4 w-24" />
                          <Skeleton className="h-3 w-32" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right"><Skeleton className="h-8 w-28 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : employeeAttendanceList.length > 0 ? (
                employeeAttendanceList.map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={employee.avatarUrl} alt={employee.name} data-ai-hint={employee.avatarHint} />
                          <AvatarFallback>{employee.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="grid gap-0.5">
                          <p className="font-medium">{employee.name}</p>
                          <p className="text-sm text-muted-foreground">{employee.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                       <Select
                          value={employee.status}
                          onValueChange={(value) => handleStatusChange(employee.id, value)}
                        >
                          <SelectTrigger className="w-[150px] ml-auto">
                            <SelectValue placeholder={dict.attendance.markStatus} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Present">{dict.attendance.present}</SelectItem>
                            <SelectItem value="Absent">{dict.attendance.absent}</SelectItem>
                            <SelectItem value="On Leave">{dict.attendance.onLeave}</SelectItem>
                            <SelectItem value="clear" className="text-destructive">{dict.attendance.clearStatus}</SelectItem>
                          </SelectContent>
                        </Select>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={2} className="text-center">
                    {dict.attendance.noEmployees}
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
