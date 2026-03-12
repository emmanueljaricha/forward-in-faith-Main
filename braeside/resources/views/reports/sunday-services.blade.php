<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Sunday Services Report</title>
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
        .footer { margin-top: 10px; text-align: center; font-size: 7px; color: #94a3b8; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Forward in Faith — Sunday Services Report</h1>
        <p>Generated: {{ $generated_at }} | Period: {{ $filters['from'] ?? '' }} to {{ $filters['to'] ?? '' }}</p>
    </div>
    <div class="summary">
        <strong>Total Services:</strong> {{ $services->count() }} |
        <strong>Avg Attendance:</strong> {{ $services->count() > 0 ? round($services->avg('attendance'), 0) : 0 }} |
        <strong>Total New Believers:</strong> {{ $services->sum('new_believers') }}
    </div>
    <table>
        <thead>
            <tr><th>Date</th><th>Speaker</th><th>Topic</th><th>Attendance</th><th>New Believers</th><th>Visitors</th><th style="text-align:right">Tithes</th><th style="text-align:right">Offering</th></tr>
        </thead>
        <tbody>
            @foreach($services as $s)
            <tr>
                <td>{{ $s->date }}</td>
                <td>{{ $s->speaker ?? '' }}</td>
                <td>{{ $s->topic ?? '' }}</td>
                <td>{{ $s->attendance ?? 0 }}</td>
                <td>{{ $s->new_believers ?? 0 }}</td>
                <td>{{ $s->visitors ?? 0 }}</td>
                <td style="text-align:right">{{ number_format($s->tithes ?? 0, 2) }}</td>
                <td style="text-align:right">{{ number_format($s->offering ?? 0, 2) }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
    <div class="footer">Forward in Faith Ministries International — Confidential</div>
</body>
</html>
