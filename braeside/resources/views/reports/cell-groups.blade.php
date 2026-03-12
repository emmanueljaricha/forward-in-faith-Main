<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Cell Group Report</title>
    <style>
        @page { margin: 15mm; }
        body { font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 10px; color: #1e293b; }
        .header { text-align: center; margin-bottom: 15px; border-bottom: 2px solid #4f46e5; padding-bottom: 8px; }
        .header h1 { font-size: 16px; margin: 0 0 3px; color: #4f46e5; }
        .header p { font-size: 10px; margin: 0; color: #64748b; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #f1f5f9; text-align: left; padding: 5px 8px; font-size: 9px; text-transform: uppercase; color: #475569; border-bottom: 2px solid #e2e8f0; }
        td { padding: 5px 8px; border-bottom: 1px solid #f1f5f9; font-size: 9px; }
        tr:nth-child(even) td { background: #f8fafc; }
        .inactive { background: #fef2f2 !important; color: #991b1b; }
        .badge-inactive { background: #fecaca; color: #991b1b; padding: 1px 6px; border-radius: 8px; font-size: 8px; font-weight: 600; }
        .badge-active { background: #dcfce7; color: #166534; padding: 1px 6px; border-radius: 8px; font-size: 8px; font-weight: 600; }
        .footer { margin-top: 10px; text-align: center; font-size: 7px; color: #94a3b8; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Forward in Faith — Cell Group Report</h1>
        <p>Generated: {{ $generated_at }} | Period: {{ $filters['from'] ?? '' }} to {{ $filters['to'] ?? '' }}</p>
    </div>
    <table>
        <thead>
            <tr><th>Group Name</th><th>Meetings</th><th>Avg Attendance</th><th>New Believers</th><th>Visitors</th><th>Status</th></tr>
        </thead>
        <tbody>
            @foreach($groups as $g)
            <tr class="{{ $g->meeting_count == 0 ? 'inactive' : '' }}">
                <td>{{ $g->group_name }}</td>
                <td>{{ $g->meeting_count }}</td>
                <td>{{ round($g->avg_attendance ?? 0, 1) }}</td>
                <td>{{ $g->total_new_believers }}</td>
                <td>{{ $g->total_visitors }}</td>
                <td><span class="{{ $g->meeting_count == 0 ? 'badge-inactive' : 'badge-active' }}">{{ $g->meeting_count == 0 ? 'INACTIVE' : 'Active' }}</span></td>
            </tr>
            @endforeach
        </tbody>
    </table>
    <div class="footer">Forward in Faith Ministries International — Confidential</div>
</body>
</html>
