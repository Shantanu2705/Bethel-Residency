'use client';

import { useState } from 'react';
import jsPDF from 'jspdf';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { calculateStayPricing } from '@/lib/booking/rooms';

export interface InvoiceBookingData {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  roomType: string;
  roomName?: string | null;
  checkIn: string;
  checkOut: string;
  guests?: number | null;
  rooms?: number | null;
  nights?: number | null;
  baseAmount?: number | null;
  taxes?: number | null;
  amount?: number | null;
  status?: string | null;
  paymentStatus?: string | null;
  paymentMode?: string | null;
  isPaid?: boolean;
  merchantTxnNo?: string | null;
  iciciTxnId?: string | null;
  createdAt?: string | null;
}

interface DownloadPdfButtonProps {
  booking: InvoiceBookingData;
  label?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export function DownloadPdfButton({
  booking,
  label = 'Download Invoice PDF',
  variant = 'outline',
  size = 'sm',
}: DownloadPdfButtonProps) {
  const [generating, setGenerating] = useState(false);

  const generatePDF = () => {
    setGenerating(true);
    try {
      const doc = new jsPDF();

      // Compute fallback pricing if older booking lacks stored breakdown
      let fallbackPricing = null;
      try {
        fallbackPricing = calculateStayPricing({
          roomType: booking.roomType,
          checkIn: booking.checkIn,
          checkOut: booking.checkOut,
          rooms: booking.rooms ?? 1,
        });
      } catch {
        fallbackPricing = null;
      }

      const roomTitle =
        booking.roomName ||
        fallbackPricing?.roomName ||
        booking.roomType
          .replace(/-/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());
      const nights = booking.nights ?? fallbackPricing?.nights ?? 1;
      const rooms = booking.rooms ?? fallbackPricing?.rooms ?? 1;
      const baseAmount = booking.baseAmount ?? fallbackPricing?.baseAmount ?? 0;
      const taxes = booking.taxes ?? fallbackPricing?.taxes ?? 0;
      const totalAmount =
        booking.amount ?? fallbackPricing?.totalAmount ?? baseAmount + taxes;
      const isPaid = booking.paymentStatus === 'paid' || Boolean(booking.isPaid);
      const invoiceDate = booking.createdAt
        ? new Date(booking.createdAt).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        : new Date().toLocaleDateString('en-IN');

      // Header Banner
      doc.setFillColor(26, 26, 26); // brand-charcoal
      doc.rect(0, 0, 210, 42, 'F');
      doc.setFillColor(106, 123, 98); // brand-green accent bar
      doc.rect(0, 42, 210, 2.5, 'F');

      doc.setTextColor(253, 251, 247);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text('BETHEL RESIDENCY', 18, 19);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(210, 210, 210);
      doc.text(
        'Batlabari New Rangia Behind NBU, P.S. Matigara, Dist. Darjeeling, WB',
        18,
        27
      );
      doc.text(
        'Phone: +91 89678 15300  |  Email: bethelresidencyslg@gmail.com  |  GSTIN: 19ARXPB12351ZU',
        18,
        33
      );

      // Invoice Label on top right
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(255, 255, 255);
      doc.text('TAX INVOICE', 192, 19, { align: 'right' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(200, 220, 200);
      doc.text(isPaid ? 'STATUS: PAID' : `STATUS: ${String(booking.status || 'PENDING').toUpperCase()}`, 192, 27, {
        align: 'right',
      });

      // Invoice Metadata Bar
      doc.setFillColor(245, 243, 236);
      doc.rect(18, 52, 174, 18, 'F');
      doc.setTextColor(60, 60, 60);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text('INVOICE / BOOKING ID', 23, 59);
      doc.text('INVOICE DATE', 110, 59);
      doc.text('PAYMENT METHOD', 152, 59);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(20, 20, 20);
      doc.text(booking.id, 23, 65);
      doc.text(invoiceDate, 110, 65);
      doc.text(
        isPaid
          ? `ICICI PG${booking.paymentMode ? ` (${booking.paymentMode})` : ''}`
          : 'Pay at Hotel',
        152,
        65
      );

      // Guest & Stay Columns
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(106, 123, 98);
      doc.text('BILLED TO (GUEST)', 18, 84);
      doc.text('STAY DETAILS', 112, 84);

      doc.setDrawColor(225, 225, 225);
      doc.line(18, 87, 192, 87);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(30, 30, 30);
      doc.text(`Name: ${booking.customerName}`, 18, 95);
      doc.text(`Email: ${booking.email}`, 18, 102);
      doc.text(`Phone: ${booking.phone}`, 18, 109);

      doc.text(`Accommodation: ${roomTitle}`, 112, 95);
      doc.text(`Check-in: ${booking.checkIn}`, 112, 102);
      doc.text(`Check-out: ${booking.checkOut}`, 112, 109);
      doc.text(
        `Duration: ${nights} ${nights === 1 ? 'Night' : 'Nights'} · ${rooms} ${rooms === 1 ? 'Room' : 'Rooms'} · ${booking.guests ?? 2} Guests`,
        112,
        116
      );

      // Charges Table
      const tableTop = 132;
      doc.setFillColor(26, 26, 26);
      doc.rect(18, tableTop, 174, 9, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.text('DESCRIPTION', 23, tableTop + 6);
      doc.text('QTY / NIGHTS', 120, tableTop + 6);
      doc.text('AMOUNT (INR)', 187, tableTop + 6, { align: 'right' });

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(30, 30, 30);
      doc.setFontSize(10);

      // Row 1: Room Tariff
      doc.text(`${roomTitle} — Room Tariff`, 23, tableTop + 18);
      doc.text(`${rooms} x ${nights} night(s)`, 120, tableTop + 18);
      doc.text(
        baseAmount > 0 ? `INR ${baseAmount.toLocaleString('en-IN')}.00` : 'Included',
        187,
        tableTop + 18,
        { align: 'right' }
      );
      doc.setDrawColor(235, 235, 235);
      doc.line(18, tableTop + 23, 192, tableTop + 23);

      // Row 2: GST
      doc.text('GST & Hospitality Taxes (18%)', 23, tableTop + 31);
      doc.text('18%', 120, tableTop + 31);
      doc.text(
        taxes > 0 ? `INR ${taxes.toLocaleString('en-IN')}.00` : 'INR 0.00',
        187,
        tableTop + 31,
        { align: 'right' }
      );
      doc.line(18, tableTop + 36, 192, tableTop + 36);

      // Total Row
      doc.setFillColor(245, 243, 236);
      doc.rect(18, tableTop + 40, 174, 12, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(26, 26, 26);
      doc.text('TOTAL AMOUNT', 23, tableTop + 48);
      doc.setTextColor(106, 123, 98);
      doc.text(
        totalAmount > 0 ? `INR ${totalAmount.toLocaleString('en-IN')}.00` : 'Pay at Hotel',
        187,
        tableTop + 48,
        { align: 'right' }
      );

      // Transaction Verification Box
      const txTop = 202;
      doc.setDrawColor(220, 220, 220);
      doc.rect(18, txTop, 174, 34);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(26, 26, 26);
      doc.text('PAYMENT & TRANSACTION SUMMARY', 23, txTop + 8);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(60, 60, 60);
      if (isPaid) {
        doc.text(
          'Payment Status: Paid & Confirmed online via ICICI Bank Payment Gateway.',
          23,
          txTop + 16
        );
        doc.text(
          `Merchant Txn Ref: ${booking.merchantTxnNo || 'N/A'}`,
          23,
          txTop + 23
        );
        doc.text(
          `Gateway Txn ID: ${booking.iciciTxnId || 'Verified'}   |   Mode: ${booking.paymentMode || 'Online'}`,
          23,
          txTop + 30
        );
      } else {
        doc.text(
          `Reservation Status: ${String(booking.status || 'pending').toUpperCase()}`,
          23,
          txTop + 16
        );
        doc.text(
          'Note: Payment to be settled at the reception desk upon check-in.',
          23,
          txTop + 23
        );
      }

      // Footer
      doc.setDrawColor(230, 230, 230);
      doc.line(18, 266, 192, 266);
      doc.setFontSize(9);
      doc.setTextColor(120, 120, 120);
      doc.text(
        'Trade Reg. No: 4001  |  MSME: WB-06-0049239  |  This is a computer-generated invoice.',
        105,
        273,
        { align: 'center' }
      );
      doc.setTextColor(106, 123, 98);
      doc.text(
        'Thank you for choosing Bethel Residency — More Than a Stay, A Place to Feel at Home.',
        105,
        280,
        { align: 'center' }
      );

      doc.save(`Bethel-Residency-Invoice-${booking.id}.pdf`);
    } catch (err) {
      console.error('Error generating PDF', err);
      alert('Failed to generate invoice PDF. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Button
      type="button"
      onClick={generatePDF}
      disabled={generating}
      variant={variant}
      size={size}
    >
      <Download className="w-4 h-4 mr-2" />
      {generating ? 'Generating PDF...' : label}
    </Button>
  );
}
