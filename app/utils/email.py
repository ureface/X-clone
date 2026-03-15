import smtplib
from pydantic import EmailStr
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from app.core.config import settings

def send_reset_email(email: EmailStr, reset_token: str):
    reset_url = f"http://localhost:3000/reset-password?token={reset_token}"

    msg = MIMEMultipart("alternative")
    msg["Subject"] = "Reset password"
    msg["From"] = "resetpassword@localhost.random"
    msg["To"] = email

    text = f"""\

Hello!

If wanna reset ure password, forward link:
    {reset_url}

Link was life for 1 hour.
"""
    html = f"""\
<html>
    <body>
    <p>Hello!<br>
        If u wanna reset password, redirect on link under:<br>
        <a href="{reset_url}">Reset password</a><br>
        <small>Link was life for 1 hour.</small>
    </p>
    </body>
</html>
"""


    msg.attach(MIMEText(text, "plain", "utf-8"))
    msg.attach(MIMEText(html, "html", "utf-8"))

    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
            server.send_message(msg)
        print(f"Mail was delivering on {email}")
    except Exception as e:
        print(f"Error delivered on {email}: {e}")
    print(f"Reset link: {reset_url}")
