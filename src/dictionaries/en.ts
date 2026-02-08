const dictionary = {
    "common": {
        "dir": "ltr",
        "email": "Email",
        "password": "Password",
        "name": "Name",
        "description": "Description",
        "status": "Status",
        "actions": "Actions",
        "search": "Search",
        "add": "Add",
        "edit": "Edit",
        "delete": "Delete",
        "save": "Save",
        "cancel": "Cancel",
        "confirm": "Confirm",
        "view": "View",
        "viewDetails": "View Details",
        "loading": "Loading...",
        "back": "Back",
        "submit": "Submit",
        "close": "Close",
        "optional": "Optional",
        "print": "Print",
        "download": "Download",
        "preview": "Preview",
        "logout": "Log out",
        "sdg": "SDG",
        "areYouSure": "Are you absolutely sure?",
        "actionCannotBeUndone": "This action cannot be undone.",
        "success": "Success",
        "error": "Error",
        "all": "All",
        "day": "Day",
        "month": "Month",
        "year": "Year"
    },
    "nav": {
        "dashboard": "Dashboard",
        "employees": "Staff Affairs",
        "attendance": "Attendance",
        "leaves": "Leaves",
        "userManagement": "User Management",
        "payroll": "Payroll",
        "advances": "Advances",
        "reports": "Reports",
        "settings": "Settings & Security",
        "changePassword": "Change Password",
        "archive": "Digital Archive",
        "procurement": "Procurement & Stores"
    },
    "archive": {
        "addTitle": "Add New Correspondence",
        "addDescription": "Fill in the details for the new archive item.",
        "form": {
            "subject": "Subject",
            "referenceNumber": "Reference Number",
            "date": "Date",
            "type": "Type",
            "selectType": "Select type",
            "incoming": "Incoming",
            "outgoing": "Outgoing",
            "attachment": "Attachment",
            "notes": "Notes (Optional)",
            "save": "Save Correspondence",
            "submitSuccess": "Correspondence added successfully (Placeholder)."
        }
    },
    "procurement": {
        "pendingRequests": "Pending Requests",
        "activeVendors": "Active Vendors",
        "totalInventoryValue": "Total Inventory Value",
        "addRequest": "Add Request",
        "addTitle": "New Procurement Request",
        "addDescription": "Fill in the details for the new request.",
        "form": {
            "itemName": "Item Name",
            "quantity": "Quantity",
            "department": "Requesting Department",
            "notes": "Notes (Optional)",
            "save": "Submit Request",
            "submitSuccess": "Request submitted successfully (Placeholder)."
        }
    },
    "login": {
        "title": "Jamiati",
        "description": "Enter your email below to login to your account",
        "forgotPassword": "Forgot your password?",
        "login": "Login"
    },
    "forgotPassword": {
        "title": "Jamiati HR",
        "description": "Enter your email to receive a password reset link.",
        "sendResetLink": "Send Reset Link",
        "backToLogin": "Back to Login"
    },
    "dashboard": {
        "title": "Dashboard",
        "selectYear": "Select Year",
        "totalEmployees": "Total Employees",
        "active": "Active",
        "inactive": "Inactive",
        "departments": "Departments",
        "totalPayrollLatest": "Payroll Budget",
        "newHires": "New Hires",
        "newHiresInYear": "New hires in {year}",
        "employeesByDepartment": "Employees by Department",
        "salaryTrend": "Salary Trend ({year})",
        "employeesChartLabel": "Employees",
        "salaryChartLabel": "Salary",
        "archivedFiles": "Archived Files",
        "purchaseOrders": "Purchase Orders"
    },
    "employees": {
        "title": "Employees",
        "addEmployee": "Add Employee",
        "manageTitle": "Employee Management",
        "manageDescription": "View, search, and manage all university employees.",
        "searchPlaceholder": "Search employees by name or email...",
        "table": {
            "name": "Name",
            "department": "Department",
            "jobTitle": "Job Title",
            "status": "Status"
        },
        "actions": {
            "label": "Actions",
            "viewProfile": "View Profile",
            "edit": "Edit",
            "deactivate": "Deactivate",
            "activate": "Activate",
            "delete": "Delete"
        },
        "dialogs": {
            "addTitle": "Add New Employee",
            "addDescription": "Fill in the details below to add a new employee to the system.",
            "editTitle": "Edit Employee",
            "editDescription": "Update the details for this employee.",
            "activationTitle": "Are you absolutely sure?",
            "activationDescription": "This will change the status for {employeeName} to Active.",
            "deactivateTitle": "Deactivate {employeeName}",
            "deactivateDescription": "Please provide the termination date and reason.",
            "terminationDate": "Termination Date",
            "terminationReason": "Termination Reason",
            "deleteTitle": "Are you sure you want to delete this employee?",
            "deleteDescription": "This action cannot be undone. This will permanently delete the employee record for {employeeName}."
        },
        "toasts": {
            "statusActivated": "Employee Activated",
            "statusActivatedDescription": "{employeeName}'s status has been changed to Active.",
            "statusDeactivated": "Employee Deactivated",
            "statusDeactivatedDescription": "{employeeName}'s status has been changed to Inactive.",
            "employeeDeleted": "Employee Deleted",
            "employeeDeletedDescription": "{employeeName} has been permanently deleted.",
            "employeeAdded": "Employee Added",
            "employeeAddedDescription": "{employeeName} has been successfully added.",
            "employeeUpdated": "Employee Updated",
            "employeeUpdatedDescription": "{employeeName}'s details have been successfully updated."
        }
    },
    "employeeProfile": {
        "title": "Employee Profile",
        "backToEmployees": "Back to Employees",
        "generateIdCard": "Generate ID Card",
        "tabs": {
            "details": "Details",
            "advances": "Advances",
            "attendance": "Attendance"
        },
        "details": {
            "nationalId": "National ID",
            "dateOfBirth": "Date of Birth",
            "email": "Email",
            "phone": "Phone",
            "address": "Address",
            "department": "Department",
            "jobType": "Job Type",
            "qualification": "Qualification",
            "hireDate": "Hire Date",
            "salary": "Salary",
            "customSalary": "(Custom)",
            "gradeStep": "Grade {grade}, Step {step}"
        },
        "advances": {
            "amount": "Amount (SDG)",
            "date": "Date",
            "reason": "Reason",
            "status": "Status",
            "noAdvances": "No advances found for this employee."
        },
        "attendance": {
            "date": "Date",
            "status": "Status",
            "noRecords": "No attendance records found."
        },
        "notFound": "Employee not found."
    },
    "employeeForm": {
        "personalInfo": "Personal Information",
        "firstName": "First Name",
        "lastName": "Last Name",
        "middleName": "Middle Name (Optional)",
        "thirdName": "Third Name (Optional)",
        "nationalId": "National ID",
        "dateOfBirth": "Date of Birth",
        "pickDate": "Pick a date",
        "gender": "Gender",
        "selectGender": "Select gender",
        "genders": {
            "Male": "Male",
            "Female": "Female"
        },
        "nationality": "Nationality",
        "specialization": "Specialization (for Academics)",
        "qualification": "Academic Qualification",
        "selectQualification": "Select a qualification",
        "qualifications": {
            "HighSchool": "High School Certificate",
            "Diploma": "Diploma",
            "Bachelor": "Bachelor's Degree",
            "HigherDiploma": "Higher Diploma",
            "Master": "Master's Degree",
            "PhD": "Doctorate (PhD)",
            "Professional": "Professional Certificate",
            "Industrial": "Industrial Certificate",
            "Craftsman": "Craftsman Certificate",
            "NonAcademic": "Non-academic Certificates"
        },
        "address": "Address (Optional)",
        "contactInfo": "Contact Information",
        "email": "Email",
        "phoneNumber": "Phone Number (Optional)",
        "jobSalaryInfo": "Job & Salary Information",
        "jobType": "Job Type",
        "selectJobType": "Select a job type",
        "department": "Department",
        "selectDepartment": "Select a department",
        "jobTitle": "Job Title",
        "selectJobTitle": "Select a job title",
        "hireDate": "Hire Date",
        "salaryMethod": "Salary Method",
        "standardGrade": "Standard Grade",
        "customAmount": "Custom Amount",
        "salaryGrade": "Salary Grade & Step",
        "selectSalaryGrade": "Select a salary grade and step",
        "customBasicSalary": "Custom Basic Salary (SDG)",
        "addEmployee": "Add Employee",
        "saveChanges": "Save Changes",
        "jobTypes": {
            "Academic": "Academic",
            "Administrative": "Administrative",
            "Technical": "Technical",
            "Laborer": "Laborer",
            "Guard": "Guard",
            "Skilled Laborer": "Skilled Laborer",
            "Engineer": "Engineer",
            "Technician": "Technician",
            "TeachingAssistant": "Teaching Assistant",
            "Officer": "Officer",
            "Librarian": "Librarian",
            "AssistantLibrarian": "Assistant Librarian",
            "LabSupervisor": "Lab Supervisor"
        }
    },
    "attendance": {
        "title": "Attendance Management",
        "sheetTitle": "Daily Attendance Sheet",
        "sheetDescription": "Record absences or leaves for the selected date. Employees are considered \"Present\" by default if no status is marked.",
        "employee": "Employee",
        "status": "Status",
        "markStatus": "Mark Status",
        "present": "Present",
        "absent": "Absent",
        "onLeave": "On Leave",
        "clearStatus": "Clear Status",
        "noEmployees": "No employees found.",
        "toasts": {
            "statusCleared": "Status Cleared",
            "statusClearedDescription": "Attendance status has been cleared.",
            "attendanceUpdated": "Attendance Updated",
            "attendanceMarked": "Attendance Marked",
            "statusSaved": "Status saved successfully."
        }
    },
    "leaves": {
        "title": "Leave Management",
        "addLeave": "New Leave Request",
        "manageTitle": "Leave Requests",
        "manageDescription": "Review and manage all employee leave requests.",
        "table": {
            "employee": "Employee",
            "leaveType": "Leave Type",
            "startDate": "Start Date",
            "endDate": "End Date",
            "status": "Status"
        },
        "noLeaves": "No leave requests found.",
        "dialogs": {
            "addTitle": "New Leave Request",
            "addDescription": "Fill in the details to submit a leave request."
        },
        "form": {
            "leaveType": "Leave Type",
            "selectLeaveType": "Select a leave type",
            "startDate": "Start Date",
            "endDate": "End Date",
            "reason": "Reason",
            "reasonPlaceholder": "Briefly describe the reason for your leave"
        },
        "toasts": {
            "statusUpdated": "Leave Status Updated",
            "statusUpdatedDescription": "Leave for {employeeName} has been {status}.",
            "added": "Leave Request Submitted",
            "addedDescription": "Your leave request has been submitted for approval."
        },
        "statuses": {
            "Pending": "Pending",
            "Approved": "Approved",
            "Rejected": "Rejected"
        },
        "leaveTypes": {
            "Annual": "Annual",
            "Sick": "Sick",
            "Emergency": "Emergency",
            "Unpaid": "Unpaid"
        }
    },
    "advances": {
        "title": "Salary Advances",
        "addAdvance": "Add Advance",
        "manageTitle": "Advance Management",
        "manageDescription": "Track and manage all employee salary advances.",
        "searchPlaceholder": "Search by employee name...",
        "table": {
            "employee": "Employee",
            "amount": "Amount (SDG)",
            "date": "Date",
            "status": "Status"
        },
        "noAdvances": "No advances found.",
        "dialogs": {
            "addTitle": "Add New Advance",
            "addDescription": "Fill in the details to record a new salary advance.",
            "deleteTitle": "Are you sure you want to delete this advance?",
            "deleteDescription": "This action cannot be undone. This will permanently delete the advance record for {employeeName}."
        },
        "form": {
            "employee": "Employee",
            "selectEmployee": "Select an employee",
            "amount": "Amount (SDG)",
            "date": "Date",
            "reason": "Reason (Optional)",
            "addAdvance": "Add Advance"
        },
        "toasts": {
            "deleted": "Advance Deleted",
            "deletedDescription": "The advance for {employeeName} has been deleted.",
            "added": "Advance Added",
            "addedDescription": "Advance for {employeeName} has been recorded."
        },
        "statuses": {
            "Pending": "Pending",
            "Repaid": "Repaid"
        }
    },
    "payroll": {
        "title": "Payroll",
        "nextRun": "Next Run",
        "runNewPayroll": "Run New Payroll",
        "running": "Running...",
        "runDialogTitle": "Are you sure you want to run payroll?",
        "runDialogDescription": "This will calculate and finalize the payroll for all active employees for the current period, automatically accounting for allowances, deductions, absences, and advances. This action cannot be undone.",
        "summaryTitle": "Summary for {period}",
        "summaryDescription": "Detailed breakdown of the last completed payroll run for {employeeCount} employees.",
        "earnings": "Earnings",
        "basicSalary": "Basic Salary",
        "totalGrossSalary": "Total Gross Salary",
        "deductions": "Deductions",
        "totalDeductions": "Total Deductions",
        "finalSummary": "Final Summary",
        "totalNetSalary": "Total Net Salary",
        "noPayrollRun": "No payroll has been run yet.",
        "noPayrollRunDescription": "Click \"Run New Payroll\" to start.",
        "historyTitle": "Payroll History",
        "historyDescription": "Review past payroll runs.",
        "historyTable": {
            "period": "Period",
            "runDate": "Run Date",
            "grossSalary": "Gross Salary (SDG)",
            "deductions": "Deductions (SDG)",
            "netSalary": "Net Salary (SDG)",
            "status": "Status",
            "paid": "Paid"
        },
        "noHistory": "No payroll history found.",
        "toasts": {
            "runError": "Error running payroll",
            "runErrorDescription": "Could not load required application data.",
            "runSuccess": "Payroll Run Successful",
            "runSuccessDescription": "Payroll has been processed for {count} employees.",
            "runFailed": "Payroll Run Failed",
            "runFailedDescription": "An unknown error occurred."
        }
    },
    "payrollRunDetails": {
        "title": "Payroll Details for {period}",
        "backToPayroll": "Back to Payroll",
        "slipsTitle": "Payroll Slips",
        "slipsDescription": "Showing all employee payroll slips for this run.",
        "table": {
            "employee": "Employee",
            "grossSalary": "Gross Salary (SDG)",
            "totalDeductions": "Total Deductions (SDG)",
            "netSalary": "Net Salary (SDG)"
        },
        "noSlips": "No payroll slips found for this run.",
        "slipDetailsTitle": "Payroll Slip Details",
        "slipDetailsDescription": "Detailed breakdown for {employeeName} for {period}."
    },
    "slipDetails": {
        "earnings": "Earnings",
        "basicSalary": "Basic Salary",
        "grossSalary": "Gross Salary",
        "deductions": "Deductions",
        "totalDeductions": "Total Deductions",
        "netSalary": "Net Salary"
    },
    "reports": {
        "title": "Reports",
        "tabs": {
            "salary": "Salary Reports",
            "employee": "Employee Data",
            "attendance": "Attendance",
            "certificates": "Certificates",
            "official": "Official Reports"
        },
        "selectPayrollRun": "Select payroll period...",
        "salaryReport": {
            "title": "Salary Overview",
            "description": "Summary of salary distribution.",
            "groupBy": "Group By",
            "byDepartment": "Department",
            "byJobType": "Job Type",
            "department": "Department",
            "jobType": "Job Type",
            "totalSalary": "Total Salary (SDG)",
            "numEmployees": "No. of Employees",
            "noData": "No salary data to report."
        },
        "employeeReport": {
            "title": "Employee Data Report",
            "description": "Filter and export a custom list of employees in the system.",
            "download": "Download Report",
            "name": "Name",
            "department": "Department",
            "jobTitle": "Job Title",
            "hireDate": "Hire Date",
            "gender": "Gender",
            "nationality": "Nationality",
            "specialization": "Specialization",
            "noEmployees": "No employees match the filter criteria."
        },
        "filters": {
            "title": "Filter Options",
            "department": "Filter by Department",
            "jobType": "Filter by Job Type",
            "gender": "Filter by Gender",
            "nationality": "Filter by Nationality",
            "specialization": "Filter by Specialization",
            "allDepartments": "All Departments",
            "allJobTypes": "All Job Types",
            "allGenders": "All Genders"
        },
        "attendanceReport": {
            "title": "Attendance Report",
            "description": "View and download daily attendance records for all employees.",
            "employee": "Employee",
            "date": "Date",
            "status": "Status",
            "noRecords": "No attendance records found."
        },
        "certificates": {
            "title": "Generate Certificates",
            "description": "Select an employee and a certificate type to generate a printable document.",
            "selectEmployee": "Select Employee...",
            "selectCertificate": "Select Certificate Type...",
            "selectLeave": "Select Approved Leave...",
            "preview": "Preview Certificate",
            "previewTitle": "Certificate Preview",
            "types": {
                "salary": "Salary Certificate",
                "experience": "Experience Certificate",
                "toWhom": "To Whom It May Concern Certificate",
                "endOfService": "End of Service Certificate",
                "leave": "Leave Certificate",
                "sickNote": "Sick Leave Note"
            },
            "leaveCertificateType": "Certificate Type",
            "internal": "Internal",
            "external": "External"
        },
        "taxReport": {
            "title": "Tax Report",
            "description": "Export a report of tax deductions for a specific payroll period.",
            "grossSalary": "Gross Salary",
            "taxDeducted": "Tax Deducted"
        },
        "socialSecurityReport": {
            "title": "Social Security Report",
            "description": "Export a report of social security contributions for a specific payroll period.",
            "grossSalary": "Gross Salary",
            "ssDeducted": "SS Contribution"
        }
    },
    "certificates": {
        "hrManagement": "Human Resources Management",
        "date": "Date: {date}",
        "signature": "Human Resources Manager",
        "signatureStamp": "Signature & Stamp",
        "basedOnRequest": "This certificate has been issued upon his/her request without any liability to the university.",
        "experience": {
            "title": "Experience Certificate",
            "body1": "The Human Resources Department at {universityName} certifies that Mr./Ms.: {employeeName}",
            "body2": "has worked with us as a {jobTitle} starting from {hireDate}{terminationDateText}.",
            "body3": "During his/her tenure, he/she has shown dedication and diligence and was an exemplary employee."
        },
        "salary": {
            "title": "Salary Certificate",
            "body1": "The Human Resources Department at {universityName} certifies that Mr./Ms.: {employeeName}",
            "body2": "is employed with us in the position of {jobTitle} in the {department} department.",
            "body3": "His/Her basic salary is {amount} Sudanese Pounds."
        },
        "toWhom": {
            "title": "To Whom It May Concern",
            "body1": "To Whom It May Concern,",
            "body2": "The Human Resources Department at {universityName} certifies that Mr./Ms.: {employeeName}, is one of our employees, working as a {jobTitle} in the {department} department.",
            "body3": "This certificate has been issued upon his/her request to be presented to whom it may concern, without any liability on the part of the university."
        },
        "endOfService": {
            "title": "End of Service Clearance",
            "subject": "Subject: End of Service Clearance",
            "recipient": "To: Director of the National Social Insurance Fund",
            "respected": "Dear Sir,",
            "body1": "With reference to the above subject, we would like to inform you that the below-mentioned:",
            "body2": "has ended his/her service with {universityName} effective from {terminationDate}. He/She had joined us on {hireDate}.",
            "body3": "We kindly request you to take the necessary action from your end to complete his/her insurance benefits settlement procedures.",
            "employeeName": "Name: {name}",
            "employeeJob": "Position: {job}"
        },
        "leave": {
            "title": "Leave Certificate",
            "body1": "The Human Resources Department at {universityName} certifies that Mr./Ms.: {employeeName}, holding the position of {jobTitle}, has been granted leave.",
            "body2": "This {leaveType} leave is approved for the period from {startDate} to {endDate}.",
            "error": "Could not generate certificate. Please ensure an employee and an approved leave are selected.",
            "internalUse": "(For Internal Use)",
            "externalUse": "(For External Use)"
        },
        "sickNote": {
            "title": "Sick Leave Notification",
            "body1": "This is to certify that the employee: {employeeName}, holding the position of {jobTitle}, is on a sick leave.",
            "body2": "The leave is from {startDate} to {endDate}."
        }
    },
    "settings": {
        "title": "Settings",
        "tabs": {
            "general": "General",
            "organization": "Organization",
            "salary": "Salary Structure",
            "components": "Payroll Items",
            "roles": "Roles",
            "backup": "Backup"
        },
        "general": {
            "title": "General Settings",
            "description": "Manage global application settings for payroll and branding.",
            "universityName": "University Name",
            "universityLogo": "University Logo URL",
            "logoDescription": "Enter the full URL of the university logo image.",
            "currentFiscalYear": "Current Fiscal Year",
            "costOfLivingRate": "Cost of Living Rate (%)",
            "transportationAllowance": "Transportation Allowance (SDG)",
            "housingAllowance": "Housing Allowance (SDG)",
            "socialSecurityRate": "Social Security Rate (%)",
            "taxRate": "Tax Rate (%)",
            "save": "Save Changes",
            "toastSaved": "Settings Saved",
            "toastDescription": "General settings have been updated."
        },
        "organization": {
            "departmentsTitle": "Manage Departments",
            "departmentsDescription": "Add, edit, or remove departments.",
            "addDepartment": "Add Department",
            "noDepartments": "No departments found.",
            "jobTitlesTitle": "Manage Job Titles",
            "jobTitlesDescription": "Add, edit, or remove job titles.",
            "addJobTitle": "Add Job Title",
            "noJobTitles": "No job titles found."
        },
        "salary": {
            "title": "Salary Structure",
            "description": "Define and manage salary grades and steps.",
            "addGradeStep": "Add Grade/Step",
            "grade": "Grade",
            "step": "Step"
        },
        "components": {
            "title": "Manage Payroll Items",
            "description": "Add, edit, or remove dynamic earnings and deductions.",
            "addItem": "Add Item",
            "name": "Name",
            "type": "Type",
            "calculation": "Calculation",
            "value": "Value",
            "appliesTo": "Applies To",
            "allEmployees": "All Employees",
            "noItems": "No payroll items found."
        },
        "roles": {
            "title": "Roles & Permissions",
            "description": "Manage user roles and their access levels.",
            "addRole": "Add Role",
            "roleName": "Role Name"
        },
        "backup": {
            "title": "Automated Backup",
            "description": "View backup history and initiate manual backups.",
            "manualBackup": "Manual Backup",
            "manualDescription": "Create a backup of the database immediately.",
            "backupNow": "Backup Now",
            "history": "Backup History",
            "time": "Backup Time",
            "status": "Status",
            "message": "Message",
            "noLogs": "No backup logs found.",
            "toastInitiated": "Backup Initiated",
            "toastDescription": "A manual backup has been successfully created."
        },
        "dialogs": {
            "addDeptTitle": "Add Department",
            "editDeptTitle": "Edit Department",
            "deptName": "Department Name",
            "deptDescription": "Description (Optional)",
            "addJobTitleTitle": "Add Job Title",
            "editJobTitleTitle": "Edit Job Title",
            "jobTitle": "Job Title",
            "addSalaryGradeTitle": "Add Salary Grade",
            "editSalaryGradeTitle": "Edit Salary Grade",
            "grade": "Grade",
            "step": "Step",
            "amount": "Amount (SDG)",
            "addRoleTitle": "Add New Role",
            "editRoleTitle": "Edit Role",
            "roleName": "Role Name",
            "permissions": "Permissions",
            "selectPermissions": "Select the permissions for this role.",
            "addPayrollItemTitle": "Add Payroll Item",
            "editPayrollItemTitle": "Edit Payroll Item",
            "componentName": "Component Name",
            "componentType": "Type",
            "selectType": "Select a type",
            "earning": "Earning",
            "deduction": "Deduction",
            "calculationType": "Calculation Type",
            "selectCalcType": "Select a calculation type",
            "fixedAmount": "Fixed Amount",
            "percentageOfBasic": "Percentage of Basic",
            "value": "Value",
            "valueDescription": "Enter a fixed amount or a percentage value.",
            "optionalTargeting": "Optional: Apply this item only to a specific group. Leave blank to apply to all employees.",
            "department": "Department",
            "selectDepartment": "Select a department (optional)",
            "allDepartments": "All Departments",
            "selectJobTitle": "Select a job title (optional)",
            "allJobTitles": "All Job Titles",
            "deleteTitle": "Are you absolutely sure?",
            "deleteDescription": "This action cannot be undone. This will permanently delete the record for {name}."
        },
        "permissions": {
            "manage_employees": "Manage Employees (Add, Edit, Delete)",
            "view_employees": "View Employees",
            "manage_payroll": "Run Payroll",
            "view_payroll": "View Payroll History",
            "manage_settings": "Manage System Settings",
            "view_reports": "View & Download Reports",
            "manage_roles": "Manage Roles & Permissions"
        },
        "toasts": {
            "departmentDeleted": "Department Deleted",
            "jobTitleDeleted": "Job Title Deleted",
            "salaryGradeDeleted": "Salary Grade Deleted",
            "roleDeleted": "Role Deleted",
            "payrollComponentDeleted": "Payroll Component Deleted",
            "deleted": "\"{name}\" has been deleted.",
            "departmentAdded": "Department Added",
            "jobTitleAdded": "Job Title Added",
            "salaryGradeAdded": "Salary Grade Added",
            "roleAdded": "Role Added",
            "payrollComponentAdded": "Payroll Component Added",
            "departmentUpdated": "Department Updated",
            "jobTitleUpdated": "Job Title Updated",
            "salaryGradeUpdated": "Salary Grade Updated",
            "roleUpdated": "Role Updated",
            "payrollComponentUpdated": "Payroll Component Updated"
        }
    },
    "users": {
        "title": "User Management",
        "addUser": "Add User",
        "manageTitle": "System Users",
        "manageDescription": "View and manage system users and their roles.",
        "searchPlaceholder": "Search users by username or email...",
        "table": {
            "username": "Username",
            "email": "Email",
            "role": "Role"
        },
        "noUsers": "No users found.",
        "noRole": "No Role Assigned",
        "actions": {
            "label": "Actions",
            "assignRole": "Assign Role",
            "deleteUser": "Delete User"
        },
        "dialogs": {
            "addTitle": "Add New User",
            "addDescription": "Create a new user account and assign a role.",
            "editTitle": "Assign Role",
            "editDescription": "Select a new role for {username}.",
            "deleteTitle": "Are you sure you want to delete this user?",
            "deleteDescription": "This action cannot be undone. This will permanently delete the user account for {username}."
        },
        "form": {
            "username": "Username (Optional)",
            "password": "Password",
            "role": "Role",
            "assignRole": "Assign a role",
            "save": "Save Changes",
            "createUser": "Create User",
            "creating": "Creating..."
        },
        "toasts": {
            "userDeleted": "User Deleted",
            "userDeletedDescription": "User {username} has been permanently deleted.",
            "roleUpdated": "User Role Updated",
            "roleUpdatedDescription": "{username}'s role has been successfully updated.",
            "userCreated": "User Created",
            "userCreatedDescription": "Account for {email} has been created successfully.",
            "creationFailed": "User Creation Failed"
        }
    },
    "authErrors": {
        "invalid-email": "Please enter a valid email address.",
        "user-disabled": "This user account has been disabled.",
        "user-not-found": "Invalid email or password.",
        "wrong-password": "Invalid email or password.",
        "invalid-credential": "Invalid email or password.",
        "email-already-in-use": "An account already exists with this email address.",
        "weak-password": "The password is too weak. Please use a stronger password.",
        "default": "An unexpected error occurred. Please try again."
    },
    "passwordReset": {
        "emailSent": "Password Reset Email Sent",
        "emailSentDescription": "Please check your inbox for instructions to reset your password.",
        "failed": "Password Reset Failed"
    },
    "signIn": {
        "failed": "Login Failed"
    },
    "sidebar": {
        "administrator": "Administrator",
        "changeLanguage": "Change language",
        "changePassword": "Change Password"
    },
    "changePassword": {
        "title": "Change Password",
        "description": "For security, you need to change your password.",
        "currentPassword": "Current Password",
        "newPassword": "New Password",
        "confirmNewPassword": "Confirm New Password",
        "passwordChangedSuccess": "Password Changed Successfully",
        "passwordChangedDescription": "Your password has been updated. You are now being redirected.",
        "reauthFailed": "Re-authentication Failed",
        "reauthFailedDescription": "The current password you entered is incorrect. Please try again.",
        "updateFailed": "Update Failed",
        "updateFailedDescription": "An error occurred while updating your password. Please try again."
    },
    "idCard": {
        "title": "Employee ID Card",
        "employeeId": "Employee ID",
        "validThru": "Valid Thru",
        "phone": "Phone",
        "address": "Address",
        "authorization": "This card authorizes the holder access to all general and special university facilities in accordance with institutional regulations."
    }
};

export default dictionary;
