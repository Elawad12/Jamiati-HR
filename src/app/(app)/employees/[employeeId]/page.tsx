"use client";

import { useDoc, useFirestore, useMemoFirebase, useCollection } from "@/firebase";
import { doc, collection } from "firebase/firestore";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { ArrowLeft, Mail, Phone, Building, Calendar, Wallet, Briefcase, Cake, Fingerprint, GraduationCap, Home } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { format } from "date-fns";
import { useMemo } from "react";

export default function EmployeeProfilePage({ params }: { params: { employeeId: string } }) {
  const { employeeId } = params;
  const firestore = useFirestore();

  const employeeDocRef = useMemoFirebase(() => doc(firestore, "employees", employeeId), [firestore, employeeId]);
  const { data: employeeData, isLoading: employeeLoading } = useDoc<any>(employeeDocRef);

  const departmentsQuery = useMemoFirebase(() => collection(firestore, 'departments'), [firestore]);
  const { data: departmentsData, isLoading: departmentsLoading } = useCollection<any>(departmentsQuery);

  const jobTitlesQuery = useMemoFirebase(() => collection(firestore, 'job_titles'), [firestore]);
  const { data: jobTitlesData, isLoading: jobTitlesLoading } = useCollection<any>(jobTitlesQuery);

  const salaryGradesQuery = useMemoFirebase(() => collection(firestore, 'salary_grades'), [firestore]);
  const { data: salaryGradesData, isLoading: salaryGradesLoading } = useCollection<any>(salaryGradesQuery);
  
  const isLoading = employeeLoading || departmentsLoading || jobTitlesLoading || salaryGradesLoading;

  const employeeDetails = useMemo(() => {
    if (!employeeData || !departmentsData || !jobTitlesData || !salaryGradesData) {
      return null;
    }

    const department = departmentsData.find(d => d.id === employeeData.departmentId);
    const jobTitle = jobTitlesData.find(j => j.id === employeeData.jobTitleId);
    const salaryGrade = salaryGradesData.find(sg => sg.id === employeeData.salaryGradeId);
    
    const avatarIndex = employeeData.id ? (employeeData.id.charCodeAt(employeeData.id.length - 1) % 5) + 1 : 1;
    const avatarId = `emp-avatar-${avatarIndex}`;
    const avatarPlaceholder = PlaceHolderImages.find(p => p.id === avatarId);

    return {
      ...employeeData,
      name: [employeeData.firstName, employeeData.middleName, employeeData.thirdName, employeeData.lastName].filter(Boolean).join(' '),
      department: department?.name || "N/A",
      jobTitle: jobTitle?.title || "N/A",
      hireDate: employeeData.hireDate?.toDate ? format(employeeData.hireDate.toDate(), "PPP") : "N/A",
      dateOfBirth: employeeData.dateOfBirth?.toDate ? format(employeeData.dateOfBirth.toDate(), "PPP") : "N/A",
      salary: salaryGrade ? `Grade ${salaryGrade.grade}, Step ${salaryGrade.step} (SDG ${salaryGrade.amount.toLocaleString()})` : "N/A",
      status: employeeData.status || 'Active',
      avatarUrl: avatarPlaceholder?.imageUrl,
      avatarHint: avatarPlaceholder?.imageHint,
    };
  }, [employeeData, departmentsData, jobTitlesData, salaryGradesData]);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title={isLoading || !employeeDetails ? "Employee Profile" : employeeDetails.name}>
        <Button asChild variant="outline">
          <Link href="/employees">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Employees
          </Link>
        </Button>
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
                    {employeeDetails.status}
                </Badge>
            </CardHeader>
            <CardContent className="pt-6 grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                     <div className="flex items-start gap-3">
                        <Fingerprint className="h-5 w-5 text-muted-foreground mt-1" />
                        <div>
                            <p className="text-sm text-muted-foreground">National ID</p>
                            <p className="font-medium">{employeeDetails.nationalId}</p>
                        </div>
                    </div>
                     <div className="flex items-start gap-3">
                        <Cake className="h-5 w-5 text-muted-foreground mt-1" />
                        <div>
                            <p className="text-sm text-muted-foreground">Date of Birth</p>
                            <p className="font-medium">{employeeDetails.dateOfBirth}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <Mail className="h-5 w-5 text-muted-foreground mt-1" />
                        <div>
                            <p className="text-sm text-muted-foreground">Email</p>
                            <p className="font-medium">{employeeDetails.email}</p>
                        </div>
                    </div>
                     <div className="flex items-start gap-3">
                        <Phone className="h-5 w-5 text-muted-foreground mt-1" />
                        <div>
                            <p className="text-sm text-muted-foreground">Phone</p>
                            <p className="font-medium">{employeeDetails.phoneNumber || 'N/A'}</p>
                        </div>
                    </div>
                     <div className="flex items-start gap-3">
                        <Home className="h-5 w-5 text-muted-foreground mt-1" />
                        <div>
                            <p className="text-sm text-muted-foreground">Address</p>
                            <p className="font-medium">{employeeDetails.address || 'N/A'}</p>
                        </div>
                    </div>
                </div>
                <div className="space-y-4">
                     <div className="flex items-start gap-3">
                        <Building className="h-5 w-5 text-muted-foreground mt-1" />
                        <div>
                            <p className="text-sm text-muted-foreground">Department</p>
                            <p className="font-medium">{employeeDetails.department}</p>
                        </div>
                    </div>
                     <div className="flex items-start gap-3">
                        <Briefcase className="h-5 w-5 text-muted-foreground mt-1" />
                        <div>
                            <p className="text-sm text-muted-foreground">Job Type</p>
                            <p className="font-medium">{employeeDetails.jobType}</p>
                        </div>
                    </div>
                     <div className="flex items-start gap-3">
                        <GraduationCap className="h-5 w-5 text-muted-foreground mt-1" />
                        <div>
                            <p className="text-sm text-muted-foreground">Qualification</p>
                            <p className="font-medium">{employeeDetails.qualification}</p>
                        </div>
                    </div>
                     <div className="flex items-start gap-3">
                        <Calendar className="h-5 w-5 text-muted-foreground mt-1" />
                        <div>
                            <p className="text-sm text-muted-foreground">Hire Date</p>
                            <p className="font-medium">{employeeDetails.hireDate}</p>
                        </div>
                    </div>
                     <div className="flex items-start gap-3">
                        <Wallet className="h-5 w-5 text-muted-foreground mt-1" />
                        <div>
                            <p className="text-sm text-muted-foreground">Salary</p>
                            <p className="font-medium">{employeeDetails.salary}</p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
      ) : (
        <Card>
            <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">Employee not found.</p>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
