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
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function SettingsPage() {
  const firestore = useFirestore();
  const salaryGradesQuery = useMemoFirebase(() => collection(firestore, 'salary_grades'), [firestore]);
  const { data: salaryGradesData, isLoading } = useCollection<any>(salaryGradesQuery);

  const sortedGrades = React.useMemo(() => {
    if (!salaryGradesData) return [];
    // First, create a map to group steps by grade
    const gradesMap = new Map<number, any[]>();
    salaryGradesData.forEach(grade => {
        if (!gradesMap.has(grade.grade)) {
            gradesMap.set(grade.grade, []);
        }
        gradesMap.get(grade.grade)?.push(grade);
    });

    // Then, sort each group of steps
    gradesMap.forEach((steps, grade) => {
        steps.sort((a, b) => a.step - b.step);
    });
    
    // Finally, convert the map to an array and sort by grade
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
              {isLoading ? (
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
            <CardContent>
              <p className="text-muted-foreground">Role management interface will be available here.</p>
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
            <CardContent className="space-y-4">
               <div className="space-y-2">
                <Label htmlFor="university-name">University Name</Label>
                <Input id="university-name" defaultValue="Jamiati University" />
              </div>
              <Button>Save Changes</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
