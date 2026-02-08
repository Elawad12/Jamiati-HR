'use client';

import { format } from 'date-fns';
import { useDictionary, useLang } from '@/components/dictionary-provider';

export const ExperienceCertificate = ({ employee, settings }: { employee: any, settings: any }) => {
    const dict = useDictionary();
    const lang = useLang();
    if (!employee || !settings) return null;

    const today = format(new Date(), "MMMM dd, yyyy");
    const hireDate = employee.hireDate ? format(new Date(employee.hireDate), "MMMM dd, yyyy") : `[${dict.employeeProfile.details.hireDate}]`;
    const universityName = settings.universityName || `[${dict.settings.general.universityName}]`;

    const terminationDateText = employee.terminationDate
        ? (lang === 'ar' ? ` وحتى تاريخ ${format(new Date(employee.terminationDate), "MMMM dd, yyyy")}` : ` until ${format(new Date(employee.terminationDate), "MMMM dd, yyyy")}`)
        : (lang === 'ar' ? " وحتى تاريخه" : " and is currently employed with us");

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
                <h3 className="text-2xl font-bold underline underline-offset-8">{dict.certificates.experience.title}</h3>
            </div>
            
            <p className="text-lg leading-relaxed mb-6">{dict.certificates.date.replace('{date}', today)}</p>

            <main className="text-lg leading-loose">
                <p>
                    {dict.certificates.experience.body1
                        .replace('{universityName}', universityName)
                        .replace('{employeeName}', employee.name)
                    }
                </p>
                <p>
                    {dict.certificates.experience.body2
                        .replace('{jobTitle}', employee.jobTitle)
                        .replace('{hireDate}', hireDate)
                        .replace('{terminationDateText}', terminationDateText)
                    }
                </p>
                <p className="mt-4">{dict.certificates.experience.body3}</p>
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
