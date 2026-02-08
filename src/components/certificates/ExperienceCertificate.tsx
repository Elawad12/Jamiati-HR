import { format } from 'date-fns';

export const ExperienceCertificate = ({ employee, settings }: { employee: any, settings: any }) => {
    if (!employee || !settings) return null;

    const today = format(new Date(), "MMMM dd, yyyy");
    const hireDate = employee.hireDate ? format(new Date(employee.hireDate), "MMMM dd, yyyy") : "[Hire Date]";
    const universityName = settings.universityName || "[University Name]";
    const terminationDateText = employee.terminationDate
        ? ` وحتى تاريخ ${format(new Date(employee.terminationDate), "MMMM dd, yyyy")}`
        : " وحتى تاريخه";

    return (
        <div className="bg-white p-12 text-gray-800" dir="rtl">
            <header className="text-center mb-12 flex flex-col items-center">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-16 w-16 text-gray-800">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                    <path d="M2 17l10 5 10-5"></path>
                    <path d="M2 12l10 5 10-5"></path>
                </svg>
                <h1 className="text-3xl font-bold mt-4">{universityName}</h1>
                <h2 className="text-2xl mt-2">إدارة الموارد البشرية</h2>
            </header>

            <div className="text-center mb-12">
                <h3 className="text-2xl font-bold underline underline-offset-8">شهادة خبرة</h3>
            </div>
            
            <p className="text-lg leading-relaxed mb-6">التاريخ: {today}</p>

            <main className="text-lg leading-loose">
                <p>تشهد إدارة الموارد البشرية بـ <span className="font-bold">{universityName}</span> بأن السيد/ة: <span className="font-bold">{employee.name}</span></p>
                <p>قد عمل لدينا بوظيفة <span className="font-bold">{employee.jobTitle}</span> اعتباراً من تاريخ <span className="font-bold">{hireDate}</span>{terminationDateText}.</p>
                <p className="mt-4">وخلال فترة عمله/ها معنا، أظهر/ت تفانياً وإخلاصاً في العمل وكان/ت مثالاً للموظف المجتهد.</p>
                <p className="mt-6">وقد أعطيت له/لها هذه الشهادة بناءً على طلبه/ها دون أدنى مسؤولية على الجامعة.</p>
            </main>
            
            <footer className="mt-24 text-left" dir="ltr">
                <p className="text-lg font-semibold">Human Resources Manager</p>
                <p className="mt-2">{universityName}</p>
                <div className="mt-8 border-t-2 border-gray-300 w-48"></div>
                <p className="mt-2">Signature & Stamp</p>
            </footer>
        </div>
    );
}

    