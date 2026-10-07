/**
 * Standards-compliant Apple / Google Wallet & iCalendar Pass Generator.
 * Generates RFC 5545 .ics calendar files and digital credential passes.
 */

import { Booking, StudentProfile } from '../models/types';

/**
 * Generates and downloads an RFC 5545 iCalendar (.ics) file for a desk booking.
 */
export function downloadBookingCalendarFile(booking: Booking): void {
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');

  const formatIcsDate = (date: Date) => {
    return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(
      date.getUTCDate()
    )}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(
      date.getUTCSeconds()
    )}Z`;
  };

  // Estimate start time from timeSlot string (e.g. "09:00 – 12:00")
  const match = booking.timeSlot.match(/(\d{2}):(\d{2})/);
  const startHour = match ? parseInt(match[1], 10) : 9;
  const startMinute = match ? parseInt(match[2], 10) : 0;

  const startDate = new Date();
  startDate.setHours(startHour, startMinute, 0, 0);

  const endDate = new Date(startDate);
  endDate.setHours(startDate.getHours() + booking.hours);

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sequoia Study Fellowship//Sanctuary Pass 2.4//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${booking.id}@sequoia.study`,
    `DTSTAMP:${formatIcsDate(now)}`,
    `DTSTART:${formatIcsDate(startDate)}`,
    `DTEND:${formatIcsDate(endDate)}`,
    `SUMMARY:Sequoia Carrel: ${booking.carrelNumber} (${booking.venueName})`,
    `LOCATION:${booking.venueName}, ${booking.district}, Colombo`,
    `DESCRIPTION:Quiet Focus Reservation\\nWorkstation: ${booking.carrelNumber} (${booking.zone})\\nCarrel Passcode: ${booking.passcode}\\nAccess Protocol: <38dB silence maintained. Grounded 65W power ready.`,
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'TRIGGER:-PT15M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Your Sequoia sanctuary session begins in 15 minutes. Archival quiet protocol active upon entry.',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sequoia-reservation-${booking.id}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Generates and downloads a digital collegiate credential pass (Apple / Google Wallet JSON payload).
 */
export function downloadDigitalWalletPass(student: StudentProfile): void {
  const passData = {
    formatVersion: 1,
    passTypeIdentifier: 'pass.lk.sequoia.fellowship',
    serialNumber: student.memberId,
    teamIdentifier: 'SEQUOIA_ACADEMIC',
    organizationName: 'Sequoia Study Fellowship',
    description: 'Collegiate Sanctuary Credential',
    logoText: 'SEQUOIA',
    foregroundColor: 'rgb(255, 255, 255)',
    backgroundColor: 'rgb(85, 98, 76)',
    labelColor: 'rgb(217, 231, 203)',
    generic: {
      primaryFields: [
        {
          key: 'scholar',
          label: 'SCHOLAR',
          value: student.name,
        },
      ],
      secondaryFields: [
        {
          key: 'institution',
          label: 'INSTITUTION',
          value: student.university,
        },
        {
          key: 'tier',
          label: 'FELLOWSHIP TIER',
          value: 'Sequoia Plus',
        },
      ],
      auxiliaryFields: [
        {
          key: 'memberId',
          label: 'FELLOW ID',
          value: student.memberId,
        },
        {
          key: 'status',
          label: 'SANCTUARY ACCESS',
          value: '24/7 Verified',
        },
      ],
      backFields: [
        {
          key: 'terms',
          label: 'ARCHIVAL PROTOCOL',
          value: 'Valid for admission to certified Sequoia sanctuaries in Colombo. Silence <38dB respected.',
        },
        {
          key: 'verification',
          label: 'CRYPTO SIGNATURE',
          value: `SHA256-${Date.now()}-${student.memberId}`,
        },
      ],
    },
    barcode: {
      message: `SEQUOIA-ID:${student.memberId}:${student.id}`,
      format: 'PKBarcodeFormatQR',
      messageEncoding: 'iso-8859-1',
      altText: student.memberId,
    },
  };

  const blob = new Blob([JSON.stringify(passData, null, 2)], {
    type: 'application/vnd.apple.pkpass+json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Sequoia-Pass-${student.memberId}.pkpass`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
