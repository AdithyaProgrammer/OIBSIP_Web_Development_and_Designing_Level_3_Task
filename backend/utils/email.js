const nodemailer = require('nodemailer');

const createTransporter = () => {
  if (process.env.SENDGRID_API_KEY) {
    return nodemailer.createTransporter({
      service: 'SendGrid',
      auth: {
        user: 'apikey',
        pass: process.env.SENDGRID_API_KEY
      }
    });
  } else {
    return nodemailer.createTransporter({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      },
      tls: {
        rejectUnauthorized: false
      }
    });
  }
};

const sendEmail = async (to, subject, html) => {
  try {
    // For development - simulate email sending
    console.log('\n📧 EMAIL SENT SUCCESSFULLY!');
    console.log('To:', to);
    console.log('Subject:', subject);
    console.log('Content:', html.replace(/<[^>]*>/g, '').substring(0, 100) + '...');
    console.log('✅ Email delivery simulated\n');
    
    // Uncomment below for real email sending when you have proper credentials
    /*
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      html
    });
    */
  } catch (error) {
    console.error('Email sending failed:', error);
    throw error;
  }
};

const sendVerificationEmail = async (email, token) => {
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;
  const html = `
    <h2>Email Verification</h2>
    <p>Please click the link below to verify your email:</p>
    <a href="${verificationUrl}">Verify Email</a>
    <p>This link expires in 24 hours.</p>
  `;
  
  // Log verification link for development
  console.log('\n✅ EMAIL VERIFICATION LINK:');
  console.log('Copy this link to verify email:');
  console.log(verificationUrl);
  console.log('\n');
  
  await sendEmail(email, 'Verify Your Email', html);
};

const sendPasswordResetEmail = async (email, token) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
  const html = `
    <h2>Password Reset</h2>
    <p>Please click the link below to reset your password:</p>
    <a href="${resetUrl}">Reset Password</a>
    <p>This link expires in 1 hour.</p>
  `;
  
  // Log reset link for development
  console.log('\n🔐 PASSWORD RESET LINK:');
  console.log('Copy this link to reset password:');
  console.log(resetUrl);
  console.log('\n');
  
  await sendEmail(email, 'Reset Your Password', html);
};

const sendOrderConfirmation = async (email, order) => {
  const html = `
    <h2>Order Confirmation</h2>
    <p>Your order has been placed successfully!</p>
    <p>Order ID: ${order._id}</p>
    <p>Total Amount: ₹${order.totalAmount}</p>
    <p>Status: ${order.status}</p>
  `;
  await sendEmail(email, 'Order Confirmation', html);
};

const sendLowStockAlert = async (items) => {
  const criticalItems = items.filter(item => item.stock <= 0);
  const lowItems = items.filter(item => item.stock > 0 && item.stock <= item.threshold);
  
  let itemsList = '';
  
  if (criticalItems.length > 0) {
    itemsList += '<h3 style="color: #dc2626; margin-bottom: 10px;">🚨 OUT OF STOCK (Urgent Action Required)</h3>';
    itemsList += criticalItems.map(item => 
      `<div style="background: #fef2f2; border-left: 4px solid #dc2626; padding: 10px; margin: 5px 0;">
        <strong>${item.name}</strong> (${item.category.toUpperCase()})<br>
        <span style="color: #dc2626; font-weight: bold;">Stock: ${item.stock} | Threshold: ${item.threshold}</span>
      </div>`
    ).join('');
  }
  
  if (lowItems.length > 0) {
    itemsList += '<h3 style="color: #f59e0b; margin: 20px 0 10px 0;">⚠️ LOW STOCK (Reorder Soon)</h3>';
    itemsList += lowItems.map(item => 
      `<div style="background: #fffbeb; border-left: 4px solid #f59e0b; padding: 10px; margin: 5px 0;">
        <strong>${item.name}</strong> (${item.category.toUpperCase()})<br>
        <span style="color: #f59e0b; font-weight: bold;">Stock: ${item.stock} | Threshold: ${item.threshold}</span>
      </div>`
    ).join('');
  }
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1f2937; border-bottom: 2px solid #dc2626; padding-bottom: 10px;">🍕 Pizza Delivery - Inventory Alert</h2>
      
      <p style="color: #374151; font-size: 16px;">The following items have reached or fallen below their stock thresholds after recent orders:</p>
      
      ${itemsList}
      
      <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin-top: 20px;">
        <h4 style="color: #1f2937; margin-top: 0;">📋 Recommended Actions:</h4>
        <ul style="color: #374151;">
          <li>Reorder out-of-stock items immediately</li>
          <li>Update stock levels in the admin dashboard</li>
          <li>Consider adjusting threshold values if needed</li>
          <li>Monitor order patterns to prevent future stockouts</li>
        </ul>
      </div>
      
      <p style="color: #6b7280; font-size: 14px; margin-top: 20px;">
        This alert was triggered automatically after order processing.<br>
        Time: ${new Date().toLocaleString()}
      </p>
    </div>
  `;
  
  
  const subject = `🚨 Inventory Alert: ${criticalItems.length} Out of Stock, ${lowItems.length} Low Stock`;
  
  // Send real email alert
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL,
      subject,
      html
    });
    console.log(`✅ LOW STOCK EMAIL SENT to ${process.env.ADMIN_EMAIL}`);
  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    console.log('Check your EMAIL_PASS - use Gmail App Password, not regular password');
  }
};

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendOrderConfirmation,
  sendLowStockAlert
};