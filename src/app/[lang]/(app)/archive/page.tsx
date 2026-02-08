"use client";

import { useDictionary } from "@/components/dictionary-provider";
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText } from "lucide-react";

const archiveFormSchema = z.object({
  subject: z.string().min(1, { message: 'Subject is required.' }),
  referenceNumber: z.string().min(1, { message: 'Reference number is required.' }),
  date: z.string().min(1, { message: 'Date is required.' }),
  type: z.enum(['Incoming', 'Outgoing']),
  notes: z.string().optional(),
});

const ArchiveForm = () => {
    const dict = useDictionary();
    const form = useForm<z.infer<typeof archiveFormSchema>>({
        resolver: zodResolver(archiveFormSchema),
        defaultValues: {
            subject: "",
            referenceNumber: "",
            notes: "",
            type: "Outgoing",
        },
    });

    function onSubmit(values: z.infer<typeof archiveFormSchema>) {
        // This is a placeholder. In a real app, you'd save this to Firestore.
        console.log(values);
        alert(dict.archive.form.submitSuccess);
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                <FormField control={form.control} name="subject" render={({ field }) => (
                    <FormItem>
                        <FormLabel>{dict.archive.form.subject}</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="referenceNumber" render={({ field }) => (
                        <FormItem>
                            <FormLabel>{dict.archive.form.referenceNumber}</FormLabel>
                            <FormControl><Input {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                    )}/>
                     <FormField control={form.control} name="type" render={({ field }) => (
                        <FormItem>
                            <FormLabel>{dict.archive.form.type}</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                <SelectContent>
                                    <SelectItem value="Outgoing">{dict.archive.form.outgoing}</SelectItem>
                                    <SelectItem value="Incoming">{dict.archive.form.incoming}</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}/>
                </div>
                 <FormField control={form.control} name="date" render={({ field }) => (
                    <FormItem>
                        <FormLabel>{dict.archive.form.date}</FormLabel>
                        <FormControl><Input type="date" {...field} defaultValue={new Date().toISOString().substring(0, 10)} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                <FormItem>
                    <FormLabel>{dict.archive.form.attachment}</FormLabel>
                    <FormControl><Input type="file" /></FormControl>
                    <FormMessage />
                </FormItem>
                 <FormField control={form.control} name="notes" render={({ field }) => (
                    <FormItem>
                        <FormLabel>{dict.archive.form.notes}</FormLabel>
                        <FormControl><Textarea {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                <Button type="submit" className="w-full">{dict.archive.form.save}</Button>
            </form>
        </Form>
    );
}

export default function ArchivePage() {
    const dict = useDictionary();
    return (
        <div className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
            <PageHeader title={dict.nav.archive}>
                 <Dialog>
                    <DialogTrigger asChild>
                        <Button>
                          <FileText size={20} />
                          <span>{dict.archive.addTitle}</span>
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle>{dict.archive.addTitle}</DialogTitle>
                            <DialogDescription>{dict.archive.addDescription}</DialogDescription>
                        </DialogHeader>
                        <ArchiveForm />
                    </DialogContent>
                </Dialog>
            </PageHeader>
             <Card>
                <CardHeader>
                    <CardTitle>{dict.archive.addTitle}</CardTitle>
                    <CardDescription>{dict.archive.addDescription}</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-center min-h-[400px]">
                    <div className="text-center text-muted-foreground">
                        <p>{dict.common.loading}</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
