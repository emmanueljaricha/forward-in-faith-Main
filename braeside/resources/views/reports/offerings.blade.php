<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Offering Report</title>
    <style>
        @page { margin: 15mm; }
        body { font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 10px; color: #1e293b; }
        .header { text-align: center; margin-bottom: 15px; border-bottom: 2px solid #4f46e5; padding-bottom: 8px; }
        .header h1 { font-size: 16px; margin: 0 0 3px; color: #4f46e5; }
        .header p { font-size: 10px; margin: 0; color: #64748b; }
        .summary { margin-bottom: 12px; font-size: 10px; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #f1f5f9; text-align: left; padding: 5px 8px; font-size: 9px; text-transform: uppercase; color: #475569; border-bottom: 2px solid #e2e8f0; }
        td { padding: 5px 8px; border-bottom: 1px solid #f1f5f9; font-size: 9px; }
        tr:nth-child(even) td { background: #f8fafc; }
        .total-row { font-weight: bold; background: #f1f5f9; border-top: 2px solid #e2e8f0; }
        .footer { margin-top: 10px; text-align: center; font-size: 7px; color: #94a3b8; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Forward in Faith — Offering Report</h1>
        <p>Generated: {{ $generated_at }} | Period: {{ $filters['from'] ?? '' }} to {{ $filters['to'] ?? '' }}</p>
    </div>
    <div class="summary"><strong>Total Offerings:</strong> ZAR {{ number_format($total, 2) }} | <strong>Count:</strong> {{ $offerings->count() }}</div>
    <table>
        <thead><tr><th>Date</th><th style="text-align:right">Amount Received</th><th>Assembly</th></tr></thead>
        <tbody>
            @foreach($offerings as $o)
            <tr><td>{{ $o->date }}</td><td style="text-align:right">{{ number_format($o->amount_received, 2) }}</td><td>{{ $o->assembly ?? '' }}</td></tr>
            @endforeach
            <tr class="total-row"><td>TOTAL</td><td style="text-align:right">ZAR {{ number_format($total, 2) }}</td><td></td></tr>
        </tbody>
    </table>
    <div class="footer">Forward in Faith Ministries International — Confidential</div>
</body>
</html>
