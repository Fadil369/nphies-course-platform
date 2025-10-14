// Bilingual email templates for NPHIES course confirmation emails
// Supports Arabic (RTL) and English (LTR) layouts

/**
 * Get email template based on language
 * @param {string} language - 'ar' for Arabic, 'en' for English
 * @param {Object} data - Template data
 * @returns {Object} Email template with subject, html, and text
 */
export function getEmailTemplate(language, data) {
    const templates = {
        ar: getArabicTemplate(data),
        en: getEnglishTemplate(data)
    };

    return templates[language] || templates.ar; // Default to Arabic
}

/**
 * Arabic email template with RTL layout
 */
function getArabicTemplate(data) {
    const subject = `تأكيد التسجيل في دورة NPHIES - ${data.studentName}`;
    
    const html = `
        <!DOCTYPE html>
        <html dir="rtl" lang="ar">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>تأكيد التسجيل في دورة NPHIES</title>
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; direction: rtl; text-align: right; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; }
                .info-box { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-right: 4px solid #667eea; }
                .credentials-box { background: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0; border-right: 4px solid #ffc107; }
                .button { display: inline-block; background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                .footer { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; color: #666; font-size: 14px; }
                .success-icon { font-size: 48px; color: #28a745; text-align: center; margin: 20px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🎓 مرحباً بك في دورة NPHIES</h1>
                    <p>تم تأكيد تسجيلك بنجاح</p>
                </div>
                
                <div class="content">
                    <div class="success-icon">✅</div>
                    
                    <h2>عزيزي/عزيزتي ${data.studentName}</h2>
                    
                    <p>نشكرك على التسجيل في دورة <strong>${data.courseName}</strong>. تم معالجة دفعتك بنجاح ويمكنك الآن الوصول إلى محتوى الدورة.</p>
                    
                    <div class="info-box">
                        <h3>📋 تفاصيل الدفع:</h3>
                        <p><strong>رقم المعاملة:</strong> ${data.paymentId}</p>
                        <p><strong>المبلغ المدفوع:</strong> ${data.amount} ${data.currency.toUpperCase()}</p>
                        <p><strong>تاريخ الدفع:</strong> ${new Date().toLocaleDateString('ar-SA')}</p>
                    </div>

                    ${data.isNewUser ? `
                    <div class="credentials-box">
                        <h3>🔐 بيانات الدخول الجديدة:</h3>
                        <p>تم إنشاء حساب جديد لك في منصة التعلم:</p>
                        <p><strong>اسم المستخدم:</strong> ${data.studentName.split(' ')[0]}</p>
                        <p><strong>كلمة المرور:</strong> ${data.userPassword}</p>
                        <p><em>يرجى تغيير كلمة المرور بعد تسجيل الدخول الأول</em></p>
                    </div>
                    ` : ''}
                    
                    <div class="info-box">
                        <h3>🎯 الوصول إلى الدورة:</h3>
                        <p><strong>رابط الدورة:</strong></p>
                        <a href="${data.courseUrl}" class="button">ادخل إلى الدورة الآن</a>
                        <p><strong>منصة التعلم:</strong> <a href="${data.moodleUrl}">${data.moodleUrl}</a></p>
                    </div>
                    
                    <h3>📚 ما يمكنك توقعه:</h3>
                    <ul>
                        <li>محتوى شامل لمدة 12 أسبوعاً</li>
                        <li>مختبرات افتراضية وتطبيقات عملية</li>
                        <li>دعم مباشر من الخبراء</li>
                        <li>شهادة مهنية معتمدة</li>
                        <li>ساعات التطوير المهني المستمر</li>
                    </ul>
                    
                    <p><strong>هام:</strong> احتفظ بهذا البريد الإلكتروني كإثبات للتسجيل والدفع.</p>
                </div>
                
                <div class="footer">
                    <p>إذا كان لديك أي أسئلة، يرجى التواصل معنا:</p>
                    <p>📧 البريد الإلكتروني: support@brainsait.com</p>
                    <p>🌐 الموقع الإلكتروني: <a href="https://brainsait.com">brainsait.com</a></p>
                    <p>© 2024 BrainSAIT - جميع الحقوق محفوظة</p>
                </div>
            </div>
        </body>
        </html>
    `;

    const text = `
تأكيد التسجيل في دورة NPHIES

عزيزي/عزيزتي ${data.studentName}

تم تأكيد تسجيلك بنجاح في دورة ${data.courseName}.

تفاصيل الدفع:
- رقم المعاملة: ${data.paymentId}
- المبلغ: ${data.amount} ${data.currency.toUpperCase()}
- التاريخ: ${new Date().toLocaleDateString('ar-SA')}

${data.isNewUser ? `
بيانات الدخول الجديدة:
- اسم المستخدم: ${data.studentName.split(' ')[0]}
- كلمة المرور: ${data.userPassword}
` : ''}

رابط الدورة: ${data.courseUrl}

للاستفسارات: support@brainsait.com
    `;

    return { subject, html, text };
}

/**
 * English email template with LTR layout
 */
function getEnglishTemplate(data) {
    const subject = `NPHIES Course Enrollment Confirmation - ${data.studentName}`;
    
    const html = `
        <!DOCTYPE html>
        <html dir="ltr" lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>NPHIES Course Enrollment Confirmation</title>
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; direction: ltr; text-align: left; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; }
                .info-box { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
                .credentials-box { background: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107; }
                .button { display: inline-block; background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                .footer { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; color: #666; font-size: 14px; }
                .success-icon { font-size: 48px; color: #28a745; text-align: center; margin: 20px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🎓 Welcome to NPHIES Course</h1>
                    <p>Your enrollment has been confirmed successfully</p>
                </div>
                
                <div class="content">
                    <div class="success-icon">✅</div>
                    
                    <h2>Dear ${data.studentName}</h2>
                    
                    <p>Thank you for enrolling in the <strong>${data.courseName}</strong>. Your payment has been successfully processed and you now have access to the course content.</p>
                    
                    <div class="info-box">
                        <h3>📋 Payment Details:</h3>
                        <p><strong>Transaction ID:</strong> ${data.paymentId}</p>
                        <p><strong>Amount Paid:</strong> ${data.amount} ${data.currency.toUpperCase()}</p>
                        <p><strong>Payment Date:</strong> ${new Date().toLocaleDateString('en-US')}</p>
                    </div>

                    ${data.isNewUser ? `
                    <div class="credentials-box">
                        <h3>🔐 New Account Credentials:</h3>
                        <p>A new account has been created for you on the learning platform:</p>
                        <p><strong>Username:</strong> ${data.studentName.split(' ')[0]}</p>
                        <p><strong>Password:</strong> ${data.userPassword}</p>
                        <p><em>Please change your password after first login</em></p>
                    </div>
                    ` : ''}
                    
                    <div class="info-box">
                        <h3>🎯 Course Access:</h3>
                        <p><strong>Course Link:</strong></p>
                        <a href="${data.courseUrl}" class="button">Access Course Now</a>
                        <p><strong>Learning Platform:</strong> <a href="${data.moodleUrl}">${data.moodleUrl}</a></p>
                    </div>
                    
                    <h3>📚 What to Expect:</h3>
                    <ul>
                        <li>Comprehensive 12-week content</li>
                        <li>Virtual labs and practical applications</li>
                        <li>Direct expert support</li>
                        <li>Professional certification</li>
                        <li>Continuing Professional Education credits</li>
                    </ul>
                    
                    <p><strong>Important:</strong> Please keep this email as proof of enrollment and payment.</p>
                </div>
                
                <div class="footer">
                    <p>If you have any questions, please contact us:</p>
                    <p>📧 Email: support@brainsait.com</p>
                    <p>🌐 Website: <a href="https://brainsait.com">brainsait.com</a></p>
                    <p>© 2024 BrainSAIT - All rights reserved</p>
                </div>
            </div>
        </body>
        </html>
    `;

    const text = `
NPHIES Course Enrollment Confirmation

Dear ${data.studentName}

Your enrollment in ${data.courseName} has been confirmed successfully.

Payment Details:
- Transaction ID: ${data.paymentId}
- Amount: ${data.amount} ${data.currency.toUpperCase()}
- Date: ${new Date().toLocaleDateString('en-US')}

${data.isNewUser ? `
New Account Credentials:
- Username: ${data.studentName.split(' ')[0]}
- Password: ${data.userPassword}
` : ''}

Course Link: ${data.courseUrl}

For support: support@brainsait.com
    `;

    return { subject, html, text };
}