import { format } from 'date-fns';

export const ExperienceCertificate = ({ employee, settings }: { employee: any, settings: any }) => {
    if (!employee || !settings) return null;

    const today = format(new Date(), "MMMM dd, yyyy");
    const hireDate = employee.hireDate ? format(employee.hireDate, "MMMM dd, yyyy") : "[Hire Date]";
    const universityName = settings.universityName || "[University Name]";

    return (
        <div className="bg-white p-12 text-gray-800" dir="rtl">
            <header className="text-center mb-12">
                <h1 className="text-3xl font-bold">{universityName}</h1>
                <h2 className="text-2xl mt-2">إدارة الموارد البشرية</h2>
            </header>

            <div className="text-center mb-12">
                <h3 className="text-2xl font-bold underline underline-offset-8">شهادة خبرة</h3>
            </div>
            
            <p className="text-lg leading-relaxed mb-6">التاريخ: {today}</p>

            <main className="text-lg leading-loose">
                <p>تشهد إدارة الموارد البشرية بـ <span className="font-bold">{universityName}</span> بأن السيد/ة: <span className="font-bold">{employee.name}</span></p>
                <p>قد عمل لدينا بوظيفة <span className="font-bold">{employee.jobTitle}</span> اعتباراً من تاريخ <span className="font-bold">{hireDate}</span> وحتى تاريخه.</p>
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
