const PDFDocument = require('pdfkit');
const { causeLabel } = require('./cause');

function buildReceiptPdf(donation) {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });

  doc.fontSize(20).text('Cheyutha Donation Receipt', { align: 'center' });
  doc.moveDown();

  doc.fontSize(12);
  doc.text(`Transaction ID: ${donation.receipt.transactionId}`);
  doc.text(`Date: ${new Date(donation.receipt.issuedAt).toLocaleString()}`);
  doc.moveDown();

  doc.text(`Donor Name: ${donation.donorName}`);
  doc.text(`Donor Email: ${donation.donorEmail}`);
  doc.text(`Cause: ${causeLabel(donation.cause)}`);
  doc.text(`Amount: ${donation.currency} ${donation.amount}`);
  doc.moveDown();

  doc.text('Thank you for your support. Proof photos (if any) will be uploaded within 24 hours.', {
    align: 'left',
  });

  doc.moveDown(2);
  doc.fontSize(10).fillColor('#666').text('This receipt is generated digitally by Cheyutha.', {
    align: 'left',
  });

  doc.end();
  return doc;
}

module.exports = { buildReceiptPdf };
