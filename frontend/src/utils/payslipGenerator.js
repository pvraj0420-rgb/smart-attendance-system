import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDate } from './dateUtils';

/**
 * Generates and downloads a clean, professional PDF Payslip.
 * @param {Object} p - Payroll record object
 */
export const downloadPayslipPDF = (p) => {
  try {
    const doc = new jsPDF('portrait', 'mm', 'a4');
    const employeeName = p.employee_name || 'Staff Member';
    const month = p.month || 'October';
    const year = p.year || new Date().getFullYear();
    const safeName = employeeName.replace(/[^a-zA-Z0-9]/g, '_');
    const filename = `Payslip_${safeName}_${month}_${year}.pdf`;

    // 1. Corporate Header Banner
    doc.setFillColor(8, 43, 64); // #082B40
    doc.rect(0, 0, 210, 34, 'F');

    // Teal Accent Stripe
    doc.setFillColor(0, 184, 176); // #00B8B0
    doc.rect(0, 34, 210, 2.5, 'F');

    // Company Header Text
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('SMART ATTENDANCE & HR MANAGEMENT SYSTEM', 14, 15);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(169, 196, 213);
    doc.text('Corporate Headquarters • Human Resources & Payroll Division', 14, 22);
    doc.text(`Official Salary Statement • Generated: ${formatDate(new Date())}`, 14, 28);

    // Payslip Badge
    doc.setFillColor(0, 184, 176);
    doc.roundedRect(152, 7, 44, 20, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('SALARY PAYSLIP', 174, 15, { align: 'center' });
    doc.setFontSize(11);
    doc.text(`${month.toUpperCase()} ${year}`, 174, 23, { align: 'center' });

    // 2. Employee Profile & Attendance Card
    doc.setTextColor(8, 43, 64);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Employee Information & Attendance Summary', 14, 46);

    const empInfoData = [
      [
        { content: 'Employee Name:', styles: { fontStyle: 'bold' } },
        employeeName,
        { content: 'Employee Code:', styles: { fontStyle: 'bold' } },
        p.employee_code || `EMP-${p.employee_id || '1001'}`
      ],
      [
        { content: 'Department:', styles: { fontStyle: 'bold' } },
        p.department || 'Operations',
        { content: 'Payment Status:', styles: { fontStyle: 'bold' } },
        p.status || 'Paid'
      ],
      [
        { content: 'Present Days:', styles: { fontStyle: 'bold' } },
        `${p.present_days || 20} Days`,
        { content: 'Late Days:', styles: { fontStyle: 'bold' } },
        `${p.late_days || 0} Days`
      ],
      [
        { content: 'Overtime Hours:', styles: { fontStyle: 'bold' } },
        `${p.overtime_hours || 0} Hours`,
        { content: 'Pay Period:', styles: { fontStyle: 'bold' } },
        `${month} ${year}`
      ]
    ];

    autoTable(doc, {
      startY: 50,
      body: empInfoData,
      theme: 'grid',
      styles: { fontSize: 8.5, cellPadding: 2.5, textColor: [36, 86, 107] },
      alternateRowStyles: { fillColor: [248, 251, 253] },
      margin: { left: 14, right: 14 }
    });

    const afterInfoY = doc.lastAutoTable.finalY + 10;

    // 3. Earnings & Deductions Tables
    doc.setTextColor(8, 43, 64);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Earnings & Deductions Breakdown', 14, afterInfoY);

    const basicSalary = Number(p.basic_salary) || 0;
    const overtimeAmount = Number(p.overtime_amount) || 0;
    const bonus = Number(p.bonus) || 0;
    const totalEarnings = basicSalary + overtimeAmount + bonus;

    const latePenalty = Number(p.late_penalty) || 0;
    const leaveDeduction = Number(p.leave_deduction) || 0;
    const otherDeduction = Number(p.other_deduction) || 0;
    const totalDeductions = latePenalty + leaveDeduction + otherDeduction;

    const netSalary = Number(p.net_salary) || (totalEarnings - totalDeductions);

    const breakdownData = [
      ['Basic Salary', `INR ${basicSalary.toLocaleString('en-IN')}`, 'Late Arrival Penalty', `INR ${latePenalty.toLocaleString('en-IN')}`],
      ['Overtime Pay', `INR ${overtimeAmount.toLocaleString('en-IN')}`, 'Leave Deduction', `INR ${leaveDeduction.toLocaleString('en-IN')}`],
      ['Performance Bonus', `INR ${bonus.toLocaleString('en-IN')}`, 'Other Deductions', `INR ${otherDeduction.toLocaleString('en-IN')}`],
      [
        { content: 'Total Earnings (A)', styles: { fontStyle: 'bold', fillColor: [240, 253, 250], textColor: [13, 148, 136] } },
        { content: `INR ${totalEarnings.toLocaleString('en-IN')}`, styles: { fontStyle: 'bold', fillColor: [240, 253, 250], textColor: [13, 148, 136] } },
        { content: 'Total Deductions (B)', styles: { fontStyle: 'bold', fillColor: [254, 242, 242], textColor: [225, 29, 72] } },
        { content: `INR ${totalDeductions.toLocaleString('en-IN')}`, styles: { fontStyle: 'bold', fillColor: [254, 242, 242], textColor: [225, 29, 72] } }
      ]
    ];

    autoTable(doc, {
      startY: afterInfoY + 4,
      head: [['Earnings Components', 'Amount', 'Deductions Components', 'Amount']],
      body: breakdownData,
      theme: 'grid',
      headStyles: { fillColor: [8, 43, 64], textColor: 255, fontStyle: 'bold', fontSize: 9 },
      styles: { fontSize: 8.5, cellPadding: 3, textColor: [36, 86, 107] },
      margin: { left: 14, right: 14 }
    });

    const netPayY = doc.lastAutoTable.finalY + 8;

    // 4. Net Salary Highlight Banner
    doc.setFillColor(0, 184, 176);
    doc.roundedRect(14, netPayY, 182, 18, 2, 2, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('NET SALARY PAYABLE (A - B):', 24, netPayY + 11);

    doc.setFontSize(13);
    doc.text(`INR ${netSalary.toLocaleString('en-IN')}`, 186, netPayY + 11, { align: 'right' });

    // 5. Signatures and Disclaimers
    const signY = netPayY + 42;

    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.line(20, signY, 75, signY);
    doc.line(135, signY, 190, signY);

    doc.setTextColor(100, 100, 100);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('Authorized HR Signatory', 47.5, signY + 5, { align: 'center' });
    doc.text('Employee Signature', 162.5, signY + 5, { align: 'center' });

    doc.setTextColor(150, 150, 150);
    doc.setFontSize(7.5);
    doc.text('This is an electronically generated salary payslip produced by Smart Attendance & HR Management System.', 105, 282, { align: 'center' });
    doc.text('Confidential Document • For personal and tax filing use only.', 105, 287, { align: 'center' });

    doc.save(filename);
    return true;
  } catch (error) {
    console.error('Payslip PDF generation error:', error);
    throw error;
  }
};
