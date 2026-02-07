"use client";

import { Button } from "./ui/button";
import { Printer } from "lucide-react";

export function PrintableContent({ children }: { children: React.ReactNode }) {

    const handlePrint = () => {
        window.print();
    }

    return (
        <>
            <style jsx global>{`
                @page {
                    size: A4;
                    margin: 0;
                }
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .printable-area, .printable-area * {
                        visibility: visible;
                    }
                    .printable-area {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        height: 100%;
                        border: none;
                        border-radius: 0;
                        box-shadow: none;
                    }
                    .no-print {
                        display: none;
                    }
                }
            `}</style>
            <div className="flex justify-end mb-4 no-print">
                <Button onClick={handlePrint}>
                    <Printer className="mr-2 h-4 w-4" /> Print
                </Button>
            </div>
            <div className="printable-area border rounded-md bg-white text-black font-serif">
                {children}
            </div>
        </>
    );
}
