<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Tithe Report</title>
    <style>
        @page { margin: 15mm; }
        body { font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 10px; color: #1e293b; }
        .header { text-align: center; margin-bottom: 15px; border-bottom: 2px solid #4f46e5; padding-bottom: 8px; }
        .header h1 { font-size: 16px; margin: 0 0 3px; color: #4f46e5; }
        .header p { font-size: 10px; margin: 0; color: #64748b; }
        .summary { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; margin-bottom: 15px; }
        .summary h3 { margin: 0 0 8px; font-size: 11px; color: #475569; }
        .summary-grid { display: flex; gap: 20px; }
        .summary-item { text-align: center; }
        .summary-item .value { font-size: 16px; font-weight: bold; color: #1e293b; }
        .summary-item .label { font-size: 8px; color: #64748b; text-transform: uppercase; }
        .filters { margin-bottom: 10px; font-size: 9px; color: #64748b; }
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
        <h1>Forward in Faith — Tithe Report</h1>
        <p>Generated: {{ $generated_at }} | Period: {{ $filters['from'] ?? '' }} to {{ $filters['to'] ?? '' }}</p>
    </div>
    <div class="summary">
        <table style="width:auto; border:none;">
            <tr>
                <td style="border:none; padding:4px 20px 4px 0; font-size:10px;"><strong>Total Amount:</strong> ZAR {{ number_format($total, 2) }}</td>
                <td style="border:none; padding:4px 20px 4px 0; font-size:10px;"><strong>Payments:</strong> {{ $tithes->count() }}</td>
                <td style="border:none; padding:4px 0; font-size:10px;"><strong>Average:</strong> ZAR {{ $tithes->count() > 0 ? number_format($total / $tithes->count(), 2) : '0.00' }}</td>
            </tr>
        </table>
    </div>
    <table>
        <thead>
            <tr><th>Member</th><th>Date Paid</th><th style="text-align:right">Amount</th><th>Payment Mode</th><th>Receipt No</th><th>Assembly</th></tr>
        </thead>
        <tbody>
            @foreach($tithes as $t)
            <tr>
                <td>{{ $t->firstname ?? '' }} {{ $t->surname ?? '' }}</td>
                <td>{{ $t->date_paid }}</td>
                <td style="text-align:right">{{ number_format($t->amount, 2) }}</td>
                <td>{{ $t->payment_mode ?? '' }}</td>
                <td>{{ $t->receipt ?? '' }}</td>
                <td>{{ $t->assembly ?? '' }}</td>
            </tr>
            @endforeach
            <tr class="total-row">
                <td colspan="2">TOTAL</td>
                <td style="text-align:right">ZAR {{ number_format($total, 2) }}</td>
                <td colspan="3"></td>
            </tr>
        </tbody>
    </table>
    <div class="footer">Forward in Faith Ministries International — Confidential</div>
</body>
</html>
