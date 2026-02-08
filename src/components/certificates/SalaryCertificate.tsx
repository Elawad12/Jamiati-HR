'use client';

import { format } from 'date-fns';
import { useDictionary } from '@/components/dictionary-provider';

export const SalaryCertificate = ({ employee, settings }: { employee: any, settings: any }) => {
    const dict = useDictionary();
    if (!employee || !settings) return null;

    const today = format(new Date(), "MMMM dd, yyyy");
    const universityName = settings.universityName || `[${dict.settings.general.universityName}]`;
    const salaryAmount = (employee.basicSalary && employee.basicSalary > 0) 
        ? employee.basicSalary 
        : (employee.salaryGrade?.amount || 0);

    return (
        <div className="bg-white p-12 text-gray-800" dir={dict.common.dir}>
            <header className="text-center mb-12 flex flex-col items-center">
                 <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-16 w-16 text-gray-800">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                    <path d="M2 17l10 5 10-5"></path>
                    <path d="M2 12l10 5 10-5"></path>
                </svg>
                <h1 className="text-3xl font-bold mt-4">{universityName}</h1>
                <h2 className="text-2xl mt-2">{dict.certificates.hrManagement}</h2>
            </header>

            <div className="text-center mb-12">
                <h3 className="text-2xl font-bold underline underline-offset-8">{dict.certificates.salary.title}</h3>
            </div>
            
            <p className="text-lg leading-relaxed mb-6">{dict.certificates.date.replace('{date}', today)}</p>

            <main className="text-lg leading-loose">
                <p>
                    {dict.certificates.salary.body1
                        .replace('{universityName}', universityName)
                        .replace('{employeeName}', employee.name)
                    }
                </p>
                <p>
                    {dict.certificates.salary.body2
                        .replace('{jobTitle}', employee.jobTitle)
                        .replace('{department}', employee.department)
                    }
                </p>
                <p className="mt-4">
                    {dict.certificates.salary.body3
                        .replace('{amount}', salaryAmount.toLocaleString())
                    }
                </p>
                <p className="mt-6">{dict.certificates.basedOnRequest}</p>
            </main>
            
            <footer className={`mt-24 ${dict.common.dir === 'rtl' ? 'text-left' : 'text-right'}`}>
                 <div className='inline-block text-left' dir="ltr">
                    <p className="text-lg font-semibold">{dict.certificates.signature}</p>
                    <p className="mt-2">{universityName}</p>
                    <div className="mt-8 border-t-2 border-gray-300 w-48"></div>
                    <p className="mt-2">{dict.certificates.signatureStamp}</p>
                </div>
            </footer>
        </div>
    );
}
