import smtplib
from pydantic import EmailStr
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from app.core.config import settings

def send_email_change_verification(new_email: EmailStr, reset_token: str):
    verify_url = f"http://localhost:3000/email-verify?token={reset_token}"

    msg = MIMEMultipart("alternative")
    msg["Subject"] = "Verify email"
    msg["From"] = "verifyemail@localhost.random"
    msg["To"] = new_email

    text = f"""\

Hello!

 If you want to use this email for X-clone app, open the link below:
    {verify_url}

The link is active for 10 minutes.
"""
    html = f"""\
<html>
    <body>
    <p>Hello!<br>
        If you want to use this email for X-clone app, open the link below:<br>
        <a href="{verify_url}">Verify email</a><br>
        <small>The link is active for 10 minutes.</small>
    </p>
    </body>
</html>
"""

    msg.attach(MIMEText(text, "plain", "utf-8"))
    msg.attach(MIMEText(html, "html", "utf-8"))

    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
            server.send_message(msg)
        print(f"Mail was sent to {new_email}")
        print(f"Verify link: {verify_url}")
    except Exception as e:
        print(f"Error sending to {new_email}: {e}")




def send_reset_email(email: EmailStr, reset_token: str):
    reset_url = f"http://localhost:3000/reset-password?token={reset_token}"

    msg = MIMEMultipart("alternative")
    msg["Subject"] = "Reset password"
    msg["From"] = "resetpassword@localhost.random"
    msg["To"] = email

    text = f"""\

Hello!

If you want to reset your password, open the link:
    {reset_url}

The link is active for 1 hour.
"""
    html = f"""\
<html>
    <body>
    <p>Hello!<br>
        If you want to reset your password for your X-clone account, open the link below:<br>
        <a href="{reset_url}">Reset password</a><br>
        <small>The link is active for 1 hour.</small>
    </p>
    </body>
</html>
"""


    msg.attach(MIMEText(text, "plain", "utf-8"))
    msg.attach(MIMEText(html, "html", "utf-8"))

    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
            server.send_message(msg)
        print(f"Mail was sent to {email}")
    except Exception as e:
        print(f"Error sending to {email}: {e}")
    print(f"Reset link: {reset_url}")
