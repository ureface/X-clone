import smtplib
from app.celery_app import celery_app
from pydantic import EmailStr
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from celery.exceptions import MaxRetriesExceededError
from app.core.config import settings


def debug_log(message: str) -> None:
    """Print emails, codes and token links only when DEBUG=true."""
    if settings.DEBUG:
        print(f"[DEBUG] {message}", flush=True)


@celery_app.task(
    name="send_registration_code",
    bind=True,
    max_retries=3
)
def send_registration_code(self, email: str, code: str):
    debug_log(f"Registration code for {email}: {code}")

    msg = MIMEMultipart("alternative")
    msg["Subject"] = "Your verification code"
    msg["From"] = "verifyemail@localhost.random"
    msg["To"] = email

    text = f"Your X-clone verification code: {code}\n\nIt is valid for 10 minutes."
    html = f"""\
<html><body>
<p>Your X-clone verification code:</p>
<h2 style="letter-spacing:4px">{code}</h2>
<small>Valid for 10 minutes. If this wasn't you, ignore this email.</small>
</body></html>"""

    msg.attach(MIMEText(text, "plain", "utf-8"))
    msg.attach(MIMEText(html, "html", "utf-8"))

    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as server:
            server.send_message(msg)
        print("Verification code email sent")
        debug_log(f"Code sent to {email}")

    except (smtplib.SMTPException, OSError) as exc:
        try:
            raise self.retry(exc=exc, countdown=10)
        except MaxRetriesExceededError:
            print(f"Failed to send code after {self.max_retries} retries")
            debug_log(f"{email}: {exc}")


@celery_app.task(
    name="send_email_change_verification",
    bind=True,
    max_retries=3
)
def send_email_change_verification(self, new_email: EmailStr, reset_token: str):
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
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as server:
            server.send_message(msg)
        print("Email change verification sent")
        debug_log(f"Sent to {new_email}, verify link: {verify_url}")
    except (smtplib.SMTPException, OSError) as exc:
        try:
            raise self.retry(exc=exc, countdown=10)
        except MaxRetriesExceededError:
            print("Error sending email change verification")
            debug_log(f"{new_email}: {exc}")


@celery_app.task(
    name="send_reset_email",
    bind=True,
    max_retries=3
)
def send_reset_email(self, email: EmailStr, reset_token: str):
    reset_url = f"http://localhost:3000/reset-password?token={reset_token}"

    msg = MIMEMultipart("alternative")
    msg["Subject"] = "Reset password"
    msg["From"] = "resetpassword@localhost.random"
    msg["To"] = email

    text = f"""\

Hello!

If you want to reset your password, open the link:
    {reset_url}

The link is active for 10 min.
"""
    html = f"""\
<html>
    <body>
    <p>Hello!<br>
        If you want to reset your password for your X-clone account, open the link below:<br>
        <a href="{reset_url}">Reset password</a><br>
        <small>The link is active for 10 min.</small>
    </p>
    </body>
</html>
"""

    msg.attach(MIMEText(text, "plain", "utf-8"))
    msg.attach(MIMEText(html, "html", "utf-8"))

    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as server:
            server.send_message(msg)
        print("Password reset email sent")
        debug_log(f"Sent to {email}, reset link: {reset_url}")

    except (smtplib.SMTPException, OSError) as exc:
        try:
            raise self.retry(exc=exc, countdown=10)
        except MaxRetriesExceededError:
            print("Error sending password reset email")
            debug_log(f"{email}: {exc}")
