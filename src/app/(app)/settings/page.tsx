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

export default function SettingsPage() {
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
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-1">
                  <AccordionTrigger>Grade 1: Senior Management</AccordionTrigger>
                  <AccordionContent>
                    <p>Base Salary: SDG 500,000</p>
                    <p>Steps: 5, with 5% increment per step.</p>
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                  <AccordionTrigger>Grade 2: Professors & Department Heads</AccordionTrigger>
                  <AccordionContent>
                    <p>Base Salary: SDG 350,000</p>
                    <p>Steps: 5, with 4% increment per step.</p>
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-3">
                  <AccordionTrigger>Grade 3: Lecturers & Senior Staff</AccordionTrigger>
                  <AccordionContent>
                    <p>Base Salary: SDG 250,000</p>
                    <p>Steps: 6, with 4% increment per step.</p>
                  </AccordionContent>
                </AccordionItem>
                 <AccordionItem value="item-4">
                  <AccordionTrigger>Grade 4: Junior Staff & Technicians</AccordionTrigger>
                  <AccordionContent>
                    <p>Base Salary: SDG 150,000</p>
                    <p>Steps: 6, with 3% increment per step.</p>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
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
