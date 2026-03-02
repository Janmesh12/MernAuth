export const emailVerifyTemplate = `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 20px auto; background: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0 0 10px rgba(0,0,0,0.1); }
        .header { text-align: center; border-bottom: 1px solid #eeeeee; padding-bottom: 10px; margin-bottom: 20px; }
        .header h1 { color: #333333; margin: 0; }
        .content { color: #555555; line-height: 1.6; }
        .otp { display: inline-block; padding: 10px 20px; margin: 20px 0; font-size: 24px; font-weight: bold; background: #f0f8ff; color: #0066cc; border-radius: 4px; border: 1px dashed #0066cc; letter-spacing: 2px; }
        .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #999999; border-top: 1px solid #eeeeee; padding-top: 10px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Verify Your Email</h1>
        </div>
        <div class="content">
            <p>Hello,</p>
            <p>You recently registered an account with the email <strong>{{email}}</strong>. To complete your registration and verify your email address, please use the following One-Time Password (OTP):</p>
            <div style="text-align: center;">
                <div class="otp">{{OTP}}</div>
            </div>
            <p>If you didn't request this verification, you can safely ignore this email.</p>
        </div>
        <div class="footer">
            <p>&copy; ${new Date().getFullYear()} MERN Auth. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
`;

export const passwordResetTemplate = `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 20px auto; background: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0 0 10px rgba(0,0,0,0.1); }
        .header { text-align: center; border-bottom: 1px solid #eeeeee; padding-bottom: 10px; margin-bottom: 20px; }
        .header h1 { color: #333333; margin: 0; }
        .content { color: #555555; line-height: 1.6; }
        .otp { display: inline-block; padding: 10px 20px; margin: 20px 0; font-size: 24px; font-weight: bold; background: #fff0f0; color: #cc0000; border-radius: 4px; border: 1px dashed #cc0000; letter-spacing: 2px; }
        .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #999999; border-top: 1px solid #eeeeee; padding-top: 10px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Reset Your Password</h1>
        </div>
        <div class="content">
            <p>Hello,</p>
            <p>We received a request to reset the password for the account associated with <strong>{{email}}</strong>.</p>
            <p>Please use the following One-Time Password (OTP) to reset your password:</p>
            <div style="text-align: center;">
                <div class="otp">{{OTP}}</div>
            </div>
            <p>If you did not request a password reset, please ignore this email or contact support if you have concerns.</p>
        </div>
        <div class="footer">
            <p>&copy; ${new Date().getFullYear()} MERN Auth. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
`;
