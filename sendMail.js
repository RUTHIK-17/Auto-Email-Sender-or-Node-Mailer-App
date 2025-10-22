// send_bulk_email.js
// Node v14+ recommended

const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

// ---------------- CONFIG ----------------
const SENDER_EMAIL = process.env.SENDER_EMAIL || 'ruthik2003hm@gmail.com';
const SENDER_PASSWORD = process.env.SENDER_PASSWORD || 'hono svyq hktf dail'; // prefer: set process.env.SENDER_PASSWORD
const EMAIL_SUBJECT = 'Application for Highly Motivated Computer Science Graduate | Full-Stack Skills & Real-Time Project Experience';

const EMAIL_BODY_TEXT = `
Dear Hiring Team,

I am writing to express my enthusiastic interest in joining your team as a dedicated and goal-oriented Computer Science graduate. I understand the value of a candidate who not only understands theory but also delivers practical, impactful results—and I believe my recent experience aligns perfectly with that standard.

My academic foundation (B.Tech in Computer Science and Engineering, CGPA 8.12) is reinforced by hands-on, end-to-end development experience.

What Sets Me Apart:
* Real-Time Project Delivery: I recently designed and developed a Smart Hospital Waste Management System. This project is a fully responsive, real-time tracking system showing waste levels with color-coded critical alerts (Red, Yellow, Green), updating every 30 seconds using HTML5, CSS3, and JavaScript. This showcases my ability to deliver critical, user-focused applications.
* Full-Stack Internship Experience: My internship in Full Stack Development provided critical experience in building simple web applications using HTML, CSS, JS, and Node.js, including connecting the front-end and back-end via REST APIs.
* Data Science Interest: My interest extends beyond web development, as demonstrated by my Agricultural Crop Yield Prediction project, where I used Python and Pandas to develop and train a machine learning model, utilizing historical weather and soil data.

I am eager to contribute my technical skills (Java, Python, SQL, HTML, CSS, MongoDB) to meaningful projects and continuously grow as a professional in a forward-thinking environment like yours.

My comprehensive resume is attached for your review, providing full details on my education and background. I look forward to the opportunity to discuss how my enthusiasm and proven development skills can benefit your company.

Thank you for your time and consideration.

Sincerely,

Ruthik HM
+918310103013
ruthik2003hm@gmail.com
`;

// File names (ensure these exist in same folder or use absolute paths)
const EMAIL_LIST_FILE = 'hr_emails_company.csv';
const ATTACHMENT_FILE = 'Ruthik Resumee.pdf';

// CSV column index for email (0-based)
const EMAIL_COLUMN_INDEX = 0;

// ----------------------------------------

async function sendBulkEmail() {
try {
    // Validate files exist
    if (!fs.existsSync(EMAIL_LIST_FILE)) {
        console.error(`ERROR: CSV file not found: ${EMAIL_LIST_FILE}`);
    return;
    }
    if (!fs.existsSync(ATTACHMENT_FILE)) {
        console.error(`ERROR: Attachment file not found: ${ATTACHMENT_FILE}`);
    return;
    }

    // Read CSV and parse (basic parsing)
    const csvContent = fs.readFileSync(EMAIL_LIST_FILE, 'utf-8');
    const lines = csvContent.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);

    if (lines.length <= 1) {
        console.error(`ERROR: No data rows found in ${EMAIL_LIST_FILE}.`);
    return;
    }

    // Remove BOM from first line if present
    if (lines[0].charCodeAt(0) === 0xFEFF) {
        lines[0] = lines[0].slice(1);
    }

    // Assume first line is header; if your file has no header, remove the slice(1)
    const dataLines = lines.slice(1);

    const hrEmails = dataLines
    .map(line => {
        // Very simple CSV split (does NOT handle quoted commas).
        const columns = line.split(',');
        return columns[EMAIL_COLUMN_INDEX] ? columns[EMAIL_COLUMN_INDEX].trim() : null;
    })
    .filter(email => email && email.includes('@'))
      // dedupe
    .filter((e, i, arr) => arr.indexOf(e) === i);

    if (hrEmails.length === 0) {
    console.error(`ERROR: No valid email addresses found in '${EMAIL_LIST_FILE}'. Please check the file and EMAIL_COLUMN_INDEX.`);
    return;
    }

    console.log(`Found ${hrEmails.length} unique email(s) in CSV.`);

    // Create transporter
    let transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: SENDER_EMAIL,
        pass: SENDER_PASSWORD,
    },
    });

    // Verify transporter config before sending
    await transporter.verify();
    console.log('SMTP connection verified. Starting to send emails...');

    // OPTION A: Send individually (recommended) so recipients don't see each other
    for (let i = 0; i < hrEmails.length; i++) {
    const recipient = hrEmails[i];
    const mailOptions = {
        from: `"Ruthik HM" <${SENDER_EMAIL}>`,
        to: recipient,
        subject: EMAIL_SUBJECT,
        text: EMAIL_BODY_TEXT,
        attachments: [
        {
            filename: path.basename(ATTACHMENT_FILE),
            path: path.resolve(ATTACHMENT_FILE),
        },
        ],
    };

        try {
        const info = await transporter.sendMail(mailOptions);
        console.log(`[${i + 1}/${hrEmails.length}] Sent to ${recipient} — MessageId: ${info.messageId}`);
        // Optional: small delay to avoid rate limits (uncomment if you experience throttling)
        // await new Promise(r => setTimeout(r, 500)); 
        } catch (sendErr) {
        console.error(`[${i + 1}/${hrEmails.length}] Failed to send to ${recipient}: ${sendErr.message}`);
        }
    }

    console.log('\n✅ Finished sending (attempted to all recipients).');

    } catch (error) {
    console.error('\n❌ ERROR: Failed to send email. Details below:');
    console.error(error);
    console.log('\n--- Troubleshooting Tips ---');
    console.log('1. Check SENDER_EMAIL and SENDER_PASSWORD are correct (use environment variables instead of hardcoding).');
    console.log('2. If using Gmail, enable 2FA and create an App Password; use that here.');
    console.log('3. Make sure the CSV and attachment file names/paths are correct.');
    console.log('4. If you need to handle quoted CSV fields with commas, use a CSV parser like csv-parse or Papaparse.');
    }
}

sendBulkEmail();
