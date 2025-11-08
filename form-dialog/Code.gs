/**
 * Custom Form Dialog Template
 * 
 * Generic template for Google Apps Script form automation
 * All company-specific references have been removed
 */

function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('Custom Tools')
    .addItem('Show Form', 'showFormDialog')
    .addItem('View Summary', 'showSummary')
    .addToUi();
}

function showFormDialog() {
  const html = HtmlService.createHtmlOutputFromFile('FormDialog')
    .setWidth(400)
    .setHeight(500)
    .setTitle('Data Entry Form');
  SpreadsheetApp.getUi().showModalDialog(html, 'Submit Data');
}

function submitFormData(formData) {
  try {
    // Validate data
    if (!formData.name || !formData.email) {
      return { success: false, error: 'Name and email are required' };
    }
    
    // Get active spreadsheet
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Data');
    if (!sheet) {
      return { success: false, error: 'Data sheet not found' };
    }
    
    // Append row
    sheet.appendRow([
      new Date(),
      formData.name,
      formData.email,
      formData.category || '',
      formData.description || '',
      'Pending'
    ]);
    
    // Send confirmation email (optional)
    if (formData.sendEmail) {
      sendConfirmationEmail(formData);
    }
    
    return { success: true, message: 'Data submitted successfully' };
    
  } catch (error) {
    Logger.log('Error in submitFormData: ' + error.toString());
    return { success: false, error: error.toString() };
  }
}

function sendConfirmationEmail(formData) {
  const subject = 'Form Submission Confirmation';
  const body = `
    Hello ${formData.name},
    
    Your form submission has been received:
    - Category: ${formData.category}
    - Description: ${formData.description}
    
    We'll review your submission and get back to you soon.
    
    Best regards,
    Automated System
  `;
  
  try {
    GmailApp.sendEmail(formData.email, subject, body);
    Logger.log('Confirmation email sent to: ' + formData.email);
  } catch (error) {
    Logger.log('Error sending email: ' + error.toString());
  }
}

function showSummary() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Data');
  if (!sheet) {
    SpreadsheetApp.getUi().alert('Data sheet not found');
    return;
  }
  
  const data = sheet.getDataRange().getValues();
  const summary = {
    total: data.length - 1,
    pending: 0,
    completed: 0
  };
  
  // Count statuses
  for (let i = 1; i < data.length; i++) {
    const status = data[i][5]; // Status column
    if (status === 'Pending') summary.pending++;
    else if (status === 'Completed') summary.completed++;
  }
  
  const message = `
    Summary:
    - Total Records: ${summary.total}
    - Pending: ${summary.pending}
    - Completed: ${summary.completed}
  `;
  
  SpreadsheetApp.getUi().alert('Data Summary', message, SpreadsheetApp.getUi().ButtonSet.OK);
}

