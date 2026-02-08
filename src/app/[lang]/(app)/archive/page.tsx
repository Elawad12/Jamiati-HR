"use client";

import { useDictionary, useLang } from "@/components/dictionary-provider";
import { FileText } from "lucide-react";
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

const ArchiveModule = () => {
  const dict = useDictionary();
  const lang = useLang();
  return (
    <div className="animate-in slide-in-from-bottom-12 duration-500">
      <div className="flex justify-between items-center mb-10">
        <h2 className="text-3xl font-black text-slate-900">{dict.nav.archive}</h2>
        <Dialog>
            <DialogTrigger asChild>
                <Button size="lg" className="rounded-2xl font-bold shadow-lg shadow-primary/30">
                  <FileText size={20} />
                  <span>{dict.common.add}</span>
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
      </div>
      <div className="bg-slate-50 p-12 rounded-3xl text-center text-slate-400 font-medium min-h-[400px] flex items-center justify-center">
        <p>{lang === 'ar' ? 'قائمة المراسلات الرسمية (الصادر والوارد)' : 'Official Correspondence List (In/Out)'}</p>
      </div>
    </div>
  );
};

export default function ArchivePage() {
    return <ArchiveModule />;
}
