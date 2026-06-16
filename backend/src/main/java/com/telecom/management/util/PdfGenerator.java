package com.telecom.management.util;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.telecom.management.model.Billing;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.text.SimpleDateFormat;

public class PdfGenerator {

    public static ByteArrayInputStream generateBillingPdf(Billing bill) {
        Document document = new Document();
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // Font styles
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20, Font.BOLD);
            Font sectionFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, Font.BOLD);
            Font regularFont = FontFactory.getFont(FontFactory.HELVETICA, 11, Font.NORMAL);
            Font boldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, Font.BOLD);

            // Title
            Paragraph title = new Paragraph("TELECOM ACCOUNT STATEMENT", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);
            
            // Subtitle
            Paragraph subtitle = new Paragraph("Invoice Reference: BILL-" + bill.getId(), regularFont);
            subtitle.setAlignment(Element.ALIGN_CENTER);
            document.add(subtitle);
            
            document.add(new Paragraph("\n"));

            // Customer details
            Paragraph customerDetails = new Paragraph();
            customerDetails.add(new Chunk("Account Details:\n", sectionFont));
            customerDetails.add(new Chunk("Customer Name: ", boldFont));
            customerDetails.add(new Chunk(bill.getUser().getFirstName() + " " + bill.getUser().getLastName() + "\n", regularFont));
            customerDetails.add(new Chunk("Customer ID: ", boldFont));
            customerDetails.add(new Chunk("USR-" + bill.getUser().getId() + "\n", regularFont));
            customerDetails.add(new Chunk("Registered Phone: ", boldFont));
            customerDetails.add(new Chunk(bill.getUser().getPhoneNumber() + "\n", regularFont));
            customerDetails.add(new Chunk("Registered Email: ", boldFont));
            customerDetails.add(new Chunk(bill.getUser().getEmail() + "\n", regularFont));
            document.add(customerDetails);
            
            document.add(new Paragraph("\n"));

            // Invoice details table
            Paragraph billSection = new Paragraph("Statement Summary:\n", sectionFont);
            document.add(billSection);

            PdfPTable table = new PdfPTable(2);
            table.setWidthPercentage(100);
            table.setSpacingBefore(10f);

            SimpleDateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd");

            table.addCell(new PdfPCell(new Phrase("Billing Period Start", boldFont)));
            table.addCell(new PdfPCell(new Phrase(dateFormat.format(bill.getBillingPeriodStart()), regularFont)));

            table.addCell(new PdfPCell(new Phrase("Billing Period End", boldFont)));
            table.addCell(new PdfPCell(new Phrase(dateFormat.format(bill.getBillingPeriodEnd()), regularFont)));

            table.addCell(new PdfPCell(new Phrase("Due Date", boldFont)));
            table.addCell(new PdfPCell(new Phrase(dateFormat.format(bill.getDueDate()), regularFont)));

            table.addCell(new PdfPCell(new Phrase("Total Amount Due", boldFont)));
            table.addCell(new PdfPCell(new Phrase("$" + bill.getBillAmount().toString(), regularFont)));

            table.addCell(new PdfPCell(new Phrase("Payment Status", boldFont)));
            table.addCell(new PdfPCell(new Phrase(bill.getStatus(), boldFont)));

            document.add(table);

            document.add(new Paragraph("\n\nThank you for choosing our Telecom services! For any queries, please visit the Support page or chat with our automated FAQ chatbot.", regularFont));

            document.close();
        } catch (DocumentException ex) {
            ex.printStackTrace();
        }

        return new ByteArrayInputStream(out.toByteArray());
    }
}
