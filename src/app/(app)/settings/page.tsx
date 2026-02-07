"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCollection, useDoc, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm, Controller } from 'react-hook-form';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

type GeneralSettingsForm = {
  universityName: string;
};

export default function SettingsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  // Salary Grades Data
  const salaryGradesQuery = useMemoFirebase(() => collection(firestore, 'salary_grades'), [firestore]);
  const { data: salaryGradesData, isLoading: salaryGradesLoading } = useCollection<any>(salaryGradesQuery);
  
  // Roles Data
  const rolesQuery = useMemoFirebase(() => collection(firestore, 'roles'), [firestore]);
  const { data: rolesData, isLoading: rolesLoading } = useCollection<any>(rolesQuery);

  // General Settings Data
  const settingsDocRef = useMemoFirebase(() => doc(firestore, 'settings', 'general'), [firestore]);
  const { data: settingsData, isLoading: settingsLoading } = useDoc<GeneralSettingsForm>(settingsDocRef);
  
  const isLoading = salaryGradesLoading || rolesLoading || settingsLoading;

  const { control, handleSubmit, reset } = useForm<GeneralSettingsForm>({
    defaultValues: {
      universityName: ''
    }
  });
  
  // Reset form when settings data loads
  React.useEffect(() => {
    if (settingsData) {
      reset(settingsData);
    }
  }, [settingsData, reset]);

  const onSaveGeneralSettings = (data: GeneralSettingsForm) => {
    if(!settingsDocRef) return;
    setDocumentNonBlocking(settingsDocRef, data, { merge: true });
    toast({
      title: "Settings Saved",
      description: "Your general settings have been updated.",
    });
  };

  const sortedGrades = React.useMemo(() => {
    if (!salaryGradesData) return [];
    const gradesMap = new Map<number, any[]>();
    salaryGradesData.forEach(grade => {
        if (!gradesMap.has(grade.grade)) {
            gradesMap.set(grade.grade, []);
        }
        gradesMap.get(grade.grade)?.push(grade);
    });
    gradesMap.forEach((steps) => {
        steps.sort((a, b) => a.step - b.step);
    });
    return Array.from(gradesMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([grade, steps]) => ({ grade, steps }));
  }, [salaryGradesData]);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <PageHeader title="Settings" />
      <Tabs defaultValue="salary">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 md:w-auto">
          <TabsTrigger value="salary">Salary Structure</TabsTrigger>
          <TabsTrigger value="roles">Roles</TabsTrigger>
          <TabsTrigger value="backup">Backup</TabsTrigger>
          <TabsTrigger value="general">General</TabsTrigger>
        </TabsList>
        <TabsContent value="salary">
          <Card>
            <CardHeader>
              <CardTitle>Salary Structure</CardTitle>
              <CardDescription>
                Define and manage salary grades and steps according to the Sudanese system.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {salaryGradesLoading ? (
                 <div className="space-y-2">
                    {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                 </div>
              ) : (
                <Accordion type="single" collapsible className="w-full">
                  {sortedGrades.map(({ grade, steps }) => (
                     <AccordionItem value={`item-grade-${grade}`} key={grade}>
                      <AccordionTrigger>Grade {grade}</AccordionTrigger>
                      <AccordionContent>
                        {steps.map(stepInfo => (
                           <div key={stepInfo.id} className="flex justify-between py-1">
                             <span>Step {stepInfo.step}</span>
                             <span>SDG {stepInfo.amount.toLocaleString()}</span>
                           </div>
                        ))}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="roles">
          <Card>
            <CardHeader>
              <CardTitle>Roles & Permissions</CardTitle>
              <CardDescription>Manage user roles and their access levels.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {rolesLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : (
                rolesData?.map(role => (
                  <div key={role.id} className="rounded-lg border p-4">
                    <h3 className="font-semibold">{role.name}</h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {role.permissions.map((permission: string) => (
                        <Badge key={permission} variant="secondary">{permission}</Badge>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="backup">
          <Card>
            <CardHeader>
              <CardTitle>Automated Backup</CardTitle>
              <CardDescription>Configure the automated backup system.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-medium">Backup Schedule</h3>
                <p className="text-sm text-muted-foreground">The system is configured to create backups automatically.</p>
                <p className="mt-2 text-lg font-semibold">Every day at 12:00 AM & 12:00 PM</p>
              </div>
              <div>
                <h3 className="font-medium">Manual Backup</h3>
                <p className="text-sm text-muted-foreground">Create a backup of the database immediately.</p>
                <Button className="mt-2">Backup Now</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="general">
           <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>General application settings.</CardDescription>
            </CardHeader>
            <CardContent>
              {settingsLoading ? (
                 <div className="space-y-4">
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-32" />
                 </div>
              ) : (
                <form onSubmit={handleSubmit(onSaveGeneralSettings)} className="space-y-4">
                   <div className="space-y-2">
                    <Label htmlFor="university-name">University Name</Label>
                    <Controller
                        name="universityName"
                        control={control}
                        render={({ field }) => (
                            <Input id="university-name" {...field} />
                        )}
                    />
                  </div>
                  <Button type="submit">Save Changes</Button>
                </form>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
