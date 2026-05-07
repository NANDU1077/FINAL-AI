const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
    try {
        let transporter;

        // Use real SMTP if credentials exist, otherwise use Ethereal for testing
        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            transporter = nodemailer.createTransport({
                service: 'gmail', // or any other service you use
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                }
            });
        } else {
            console.warn("No EMAIL_USER/EMAIL_PASS in .env. Using Ethereal Mock Email service.");
            const testAccount = await nodemailer.createTestAccount();
            transporter = nodemailer.createTransport({
                host: "smtp.ethereal.email",
                port: 587,
                secure: false,
                auth: {
                    user: testAccount.user,
                    pass: testAccount.pass
                }
            });
        }

        const message = {
            from: `${process.env.FROM_NAME || 'TravelLingo AI'} <${process.env.FROM_EMAIL || 'noreply@travellingo.com'}>`,
            to: options.email,
            subject: options.subject,
            text: options.message
        };

        const info = await transporter.sendMail(message);

        console.log("Message sent: %s", info.messageId);
        
        // Preview only available when sending through an Ethereal account
        if (!process.env.EMAIL_USER) {
            console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
        }

    } catch (error) {
        console.error("Email sending error:", error);
    }
};

module.exports = sendEmail;
