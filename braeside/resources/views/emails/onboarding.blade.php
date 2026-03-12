<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $subject ?? 'Message from FIF' }}</title>
    <style>
        body { margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        .container { max-width: 560px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #4f46e5, #6366f1); padding: 28px 32px; text-align: center; }
        .header h1 { color: #ffffff; font-size: 20px; margin: 0; font-weight: 600; }
        .header p { color: rgba(255,255,255,0.8); font-size: 13px; margin: 6px 0 0; }
        .body { padding: 32px; color: #334155; font-size: 15px; line-height: 1.7; }
        .body p { margin: 0 0 16px; }
        .greeting { font-size: 17px; font-weight: 600; color: #1e293b; margin-bottom: 20px; }
        .footer { padding: 20px 32px; background: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center; }
        .footer p { color: #94a3b8; font-size: 12px; margin: 0; line-height: 1.6; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Forward in Faith</h1>
            <p>Church Family</p>
        </div>
        <div class="body">
            <p class="greeting">Dear {{ $memberName }},</p>
            {!! nl2br(e($body)) !!}
        </div>
        <div class="footer">
            <p>
                Forward in Faith Church &bull; South Africa<br>
                If you no longer wish to receive these messages, please contact the church office.
            </p>
        </div>
    </div>
</body>
</html>
