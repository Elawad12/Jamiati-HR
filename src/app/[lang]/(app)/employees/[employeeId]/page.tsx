"use client";

import { useDoc, useFirestore, useMemoFirebase, useCollection, useUser } from "@/firebase";
import { doc, collection } from "firebase/firestore";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { ArrowLeft, Mail, Phone, Building, Calendar, Wallet, Briefcase, Cake, Fingerprint, GraduationCap, Home, UserSquare } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { format } from "date-fns";
import { useMemo, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDictionary } from "@/components/dictionary-provider";
import { Locale } from "@/i18n-config";
import { useParams } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PrintableContent } from "@/components/PrintableContent";
import { EmployeeIdCard } from "@/components/certificates/EmployeeIdCard";


export default function EmployeeProfilePage() {
  const params = useParams<{ employeeId: string; lang: Locale }>();
  const { employeeId, lang } = params;
  const dict = useDictionary();
  const firestore = useFirestore();
  const [isIdCardOpen, setIsIdCardOpen] = useState(false);
  const { isUserLoading } = useUser();

  const employeeDocRef = useMemoFirebase(() => isUserLoading ? null : doc(firestore, "employees", employeeId), [firestore, employeeId, isUserLoading]);
  const { data: employeeData, isLoading: employeeLoading } = useDoc<any>(employeeDocRef);

  const departmentsQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'departments'), [firestore, isUserLoading]);
  const { data: departmentsData, isLoading: departmentsLoading } = useCollection<any>(departmentsQuery);

  const jobTitlesQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'job_titles'), [firestore, isUserLoading]);
  const { data: jobTitlesData, isLoading: jobTitlesLoading } = useCollection<any>(jobTitlesQuery);

  const salaryGradesQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'salary_grades'), [firestore, isUserLoading]);
  const { data: salaryGradesData, isLoading: salaryGradesLoading } = useCollection<any>(salaryGradesQuery);
  
  const allAdvancesQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'advances'), [firestore, isUserLoading]);
  const { data: allAdvancesData, isLoading: advancesLoading } = useCollection<any>(allAdvancesQuery);
  const advancesData = useMemo(() => {
      if (!allAdvancesData) return [];
      return allAdvancesData.filter(adv => adv.employeeId === employeeId);
  }, [allAdvancesData, employeeId]);

  const allAttendanceQuery = useMemoFirebase(() => isUserLoading ? null : collection(firestore, 'attendances'), [firestore, isUserLoading]);
  const { data: allAttendanceData, isLoading: attendanceLoading } = useCollection<any>(allAttendanceQuery);
  const attendanceData = useMemo(() => {
    if (!allAttendanceData) return [];
    return allAttendanceData.filter(att => att.employeeId === employeeId);
  }, [allAttendanceData, employeeId]);
  
  const settingsDocRef = useMemoFirebase(() => isUserLoading ? null : doc(firestore, 'settings', 'general'), [firestore, isUserLoading]);
  const { data: settingsData, isLoading: settingsLoading } = useDoc<any>(settingsDocRef);
  
  const isLoading = isUserLoading || employeeLoading || departmentsLoading || jobTitlesLoading || salaryGradesLoading || advancesLoading || attendanceLoading || settingsLoading;

  const employeeDetails = useMemo(() => {
    if (!employeeData || !departmentsData || !jobTitlesData || !salaryGradesData) {
      return null;
    }

    const department = departmentsData.find(d => d.id === employeeData.departmentId);
    const jobTitle = jobTitlesData.find(j => j.id === employeeData.jobTitleId);
    
    let salaryString = "N/A";
    if (employeeData.basicSalary && employeeData.basicSalary > 0) {
        salaryString = `${dict.common.sdg} ${employeeData.basicSalary.toLocaleString()} ${dict.employeeProfile.details.customSalary}`;
    } else {
        const salaryGrade = salaryGradesData.find(sg => sg.id === employeeData.salaryGradeId);
        if (salaryGrade) {
            salaryString = `${dict.employeeProfile.details.gradeStep.replace('{grade}', salaryGrade.grade).replace('{step}', salaryGrade.step)} (${dict.common.sdg} ${salaryGrade.amount.toLocaleString()})`;
        }
    }
    
    const avatarIndex = employeeData.id ? (employeeData.id.charCodeAt(employeeData.id.length - 1) % 5) + 1 : 1;
    const avatarId = `emp-avatar-${avatarIndex}`;
    const avatarPlaceholder = PlaceHolderImages.find(p => p.id === avatarId);

    const qualificationLabel = dict.employeeForm.qualifications[employeeData.qualification as keyof typeof dict.employeeForm.qualifications] || employeeData.qualification;

    return {
      ...employeeData,
      name: [employeeData.firstName, employeeData.middleName, employeeData.thirdName, employeeData.lastName].filter(Boolean).join(' '),
      department: department?.name || "N/A",
      jobTitle: jobTitle?.title || "N/A",
      hireDate: employeeData.hireDate?.toDate ? format(employeeData.hireDate.toDate(), "PPP") : "N/A",
      dateOfBirth: employeeData.dateOfBirth?.toDate ? format(employeeData.dateOfBirth.toDate(), "PPP") : "N/A",
      salary: salaryString,
      qualification: qualificationLabel,
      status: employeeData.status || 'Active',
      avatarUrl: avatarPlaceholder?.imageUrl,
      avatarHint: avatarPlaceholder?.imageHint,
    };
  }, [employeeData, departmentsData, jobTitlesData, salaryGradesData, dict]);
  
  const sortedAdvances = useMemo(() => {
    if (!advancesData) return [];
    return [...advancesData].sort((a,b) => (b.date?.toDate() || 0) - (a.date?.toDate() || 0));
  }, [advancesData]);

  const sortedAttendance = useMemo(() => {
      if (!attendanceData) return [];
      return [...attendanceData].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [attendanceData]);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title={isLoading || !employeeDetails ? dict.employeeProfile.title : employeeDetails.name}>
        <div className="flex items-center gap-2">
            <Button onClick={() => setIsIdCardOpen(true)} disabled={isLoading}>
              <UserSquare className="mr-2 h-4 w-4" />
              {dict.employeeProfile.generateIdCard}
            </Button>
            <Button asChild variant="outline">
              <Link href={`/${lang}/employees`}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                {dict.employeeProfile.backToEmployees}
              </Link>
            </Button>
        </div>
      </PageHeader>
      
      {isLoading ? (
        <Card>
            <CardHeader className="items-center text-center">
                 <Skeleton className="h-24 w-24 rounded-full" />
                 <div className="pt-2 grid gap-2">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-5 w-32" />
                 </div>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </div>
                 <div className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </div>
            </CardContent>
        </Card>
      ) : employeeDetails ? (
        <Card>
            <CardHeader className="items-center border-b pb-6 text-center">
                 <Avatar className="h-24 w-24">
                  <AvatarImage src={employeeDetails.avatarUrl} alt={employeeDetails.name} data-ai-hint={employeeDetails.avatarHint} />
                  <AvatarFallback>{employeeDetails.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="pt-2">
                    <CardTitle className="text-2xl">{employeeDetails.name}</CardTitle>
                    <CardDescription className="text-base">{employeeDetails.jobTitle}</CardDescription>
                </div>
                 <Badge variant={employeeDetails.status === "Active" ? "secondary" : "outline"} className="mt-2">
                    {employeeDetails.status === "Active" ? dict.dashboard.active : dict.dashboard.inactive}
                </Badge>
            </CardHeader>
            
            <Tabs defaultValue="details" className="w-full">
                <div className="px-6 pt-4">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="details">{dict.employeeProfile.tabs.details}</TabsTrigger>
                        <TabsTrigger value="advances">{dict.employeeProfile.tabs.advances}</TabsTrigger>
                        <TabsTrigger value="attendance">{dict.employeeProfile.tabs.attendance}</TabsTrigger>
                    </TabsList>
                </div>
                
                <TabsContent value="details">
                  <CardContent className="pt-6 grid gap-6 md:grid-cols-2">
                      <div className="space-y-4">
                          <div className="flex items-start gap-3">
                              <Fingerprint className="h-5 w-5 text-muted-foreground mt-1" />
                              <div>
                                  <p className="text-sm text-muted-foreground">{dict.employeeProfile.details.nationalId}</p>
                                  <p className="font-medium">{employeeDetails.nationalId}</p>
                              </div>
                          </div>
                          <div className="flex items-start gap-3">
                              <Cake className="h-5 w-5 text-muted-foreground mt-1" />
                              <div>
                                  <p className="text-sm text-muted-foreground">{dict.employeeProfile.details.dateOfBirth}</p>
                                  <p className="font-medium">{employeeDetails.dateOfBirth}</p>
                              </div>
                          </div>
                          <div className="flex items-start gap-3">
                              <Mail className="h-5 w-5 text-muted-foreground mt-1" />
                              <div>
                                  <p className="text-sm text-muted-foreground">{dict.employeeProfile.details.email}</p>
                                  <p className="font-medium">{employeeDetails.email}</p>
                              </div>
                          </div>
                          <div className="flex items-start gap-3">
                              <Phone className="h-5 w-5 text-muted-foreground mt-1" />
                              <div>
                                  <p className="text-sm text-muted-foreground">{dict.employeeProfile.details.phone}</p>
                                  <p className="font-medium">{employeeDetails.phoneNumber || 'N/A'}</p>
                              </div>
                          </div>
                          <div className="flex items-start gap-3">
                              <Home className="h-5 w-5 text-muted-foreground mt-1" />
                              <div>
                                  <p className="text-sm text-muted-foreground">{dict.employeeProfile.details.address}</p>
                                  <p className="font-medium">{employeeDetails.address || 'N/A'}</p>
                              </div>
                          </div>
                      </div>
                      <div className="space-y-4">
                          <div className="flex items-start gap-3">
                              <Building className="h-5 w-5 text-muted-foreground mt-1" />
                              <div>
                                  <p className="text-sm text-muted-foreground">{dict.employeeProfile.details.department}</p>
                                  <p className="font-medium">{employeeDetails.department}</p>
                              </div>
                          </div>
                          <div className="flex items-start gap-3">
                              <Briefcase className="h-5 w-5 text-muted-foreground mt-1" />
                              <div>
                                  <p className="text-sm text-muted-foreground">{dict.employeeProfile.details.jobType}</p>
                                  <p className="font-medium">{employeeDetails.jobType}</p>
                              </div>
                          </div>
                          <div className="flex items-start gap-3">
                              <GraduationCap className="h-5 w-5 text-muted-foreground mt-1" />
                              <div>
                                  <p className="text-sm text-muted-foreground">{dict.employeeProfile.details.qualification}</p>
                                  <p className="font-medium">{employeeDetails.qualification}</p>
                              </div>
                          </div>
                          <div className="flex items-start gap-3">
                              <Calendar className="h-5 w-5 text-muted-foreground mt-1" />
                              <div>
                                  <p className="text-sm text-muted-foreground">{dict.employeeProfile.details.hireDate}</p>
                                  <p className="font-medium">{employeeDetails.hireDate}</p>
                              </div>
                          </div>
                          <div className="flex items-start gap-3">
                              <Wallet className="h-5 w-5 text-muted-foreground mt-1" />
                              <div>
                                  <p className="text-sm text-muted-foreground">{dict.employeeProfile.details.salary}</p>
                                  <p className="font-medium">{employeeDetails.salary}</p>
                              </div>
                          </div>
                      </div>
                  </CardContent>
                </TabsContent>

                 <TabsContent value="advances">
                    <CardContent className="pt-4">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>{dict.employeeProfile.advances.amount}</TableHead>
                              <TableHead>{dict.employeeProfile.advances.date}</TableHead>
                              <TableHead>{dict.employeeProfile.advances.reason}</TableHead>
                              <TableHead>{dict.employeeProfile.advances.status}</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {advancesLoading ? [...Array(3)].map((_, i) => (
                               <TableRow key={i}>
                                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                                  <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                               </TableRow>
                            )) : sortedAdvances.length > 0 ? (
                              sortedAdvances.map((advance) => (
                                <TableRow key={advance.id}>
                                  <TableCell>{advance.amount.toLocaleString()}</TableCell>
                                  <TableCell>{advance.date?.toDate ? format(advance.date.toDate(), "PPP") : "N/A"}</TableCell>
                                  <TableCell>{advance.reason || '-'}</TableCell>
                                  <TableCell>
                                    <Badge variant={advance.status === "Pending" ? "outline" : "secondary"}>{dict.advances.statuses[advance.status as keyof typeof dict.advances.statuses]}</Badge>
                                  </TableCell>
                                </TableRow>
                              ))
                            ) : (
                              <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center">{dict.employeeProfile.advances.noAdvances}</TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                    </CardContent>
                 </TabsContent>

                 <TabsContent value="attendance">
                    <CardContent className="pt-4">
                       <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>{dict.employeeProfile.attendance.date}</TableHead>
                              <TableHead>{dict.employeeProfile.attendance.status}</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {attendanceLoading ? [...Array(5)].map((_, i) => (
                              <TableRow key={i}>
                                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                              </TableRow>
                            )) : sortedAttendance.length > 0 ? (
                              sortedAttendance.map((att) => (
                                <TableRow key={att.id}>
                                  <TableCell>{format(new Date(att.date.replace(/-/g, '/')), "PPP")}</TableCell>
                                  <TableCell>
                                    <Badge variant={att.status === "Present" ? "secondary" : att.status === "Absent" ? "destructive" : "outline"}>
                                      {dict.attendance[att.status.toLowerCase().replace(' ', '') as keyof typeof dict.attendance]}
                                    </Badge>
                                  </TableCell>
                                </TableRow>
                              ))
                            ) : (
                               <TableRow>
                                <TableCell colSpan={2} className="h-24 text-center">{dict.employeeProfile.attendance.noRecords}</TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                    </CardContent>
                 </TabsContent>
            </Tabs>
        </Card>
      ) : (
        <Card>
            <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">{dict.employeeProfile.notFound}</p>
            </CardContent>
        </Card>
      )}

      <Dialog open={isIdCardOpen} onOpenChange={setIsIdCardOpen}>
          <DialogContent className="max-w-4xl">
              <DialogHeader>
                  <DialogTitle>{dict.idCard.title}</DialogTitle>
              </DialogHeader>
              <PrintableContent>
                  {employeeDetails && settingsData && <EmployeeIdCard employee={employeeDetails} settings={settingsData} />}
              </PrintableContent>
          </DialogContent>
      </Dialog>
    </div>
  );
}
