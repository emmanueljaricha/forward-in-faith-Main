<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Audit Log Report</title>
    <style>
        @page { margin: 15mm; size: landscape; }
        body { font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 9px; color: #1e293b; }
        .header { text-align: center; margin-bottom: 15px; border-bottom: 2px solid #4f46e5; padding-bottom: 8px; }
        .header h1 { font-size: 16px; margin: 0 0 3px; color: #4f46e5; }
        .header p { font-size: 10px; margin: 0; color: #64748b; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #f1f5f9; text-align: left; padding: 5px 6px; font-size: 8px; text-transform: uppercase;
             letter-spacing: 0.5px; color: #475569; border-bottom: 2px solid #e2e8f0; }
        td { padding: 4px 6px; border-bottom: 1px solid #f1f5f9; font-size: 8px; word-break: break-all; }
        tr:nth-child(even) td { background: #f8fafc; }
        .footer { margin-top: 10px; text-align: center; font-size: 7px; color: #94a3b8; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Forward in Faith — Audit Log Report</h1>
        <p>Generated: {{ now()->format('Y-m-d H:i') }} | Total Entries: {{ $entries->count() }}</p>
    </div>
    <table>
        <thead>
            <tr>
                <th style="width:12%">Date/Time</th>
                <th style="width:10%">User</th>
                <th style="width:10%">IP Address</th>
                <th style="width:10%">Table</th>
                <th style="width:10%">Action</th>
                <th style="width:8%">Record ID</th>
                <th style="width:20%">Old Values</th>
                <th style="width:20%">New Values</th>
            </tr>
        </thead>
        <tbody>
            @foreach($entries as $entry)
            <tr>
                <td>{{ $entry->created_at }}</td>
                <td>{{ $entry->user_name }}</td>
                <td>{{ $entry->ip_address }}</td>
                <td>{{ $entry->table_name }}</td>
                <td>{{ $entry->action }}</td>
                <td>{{ $entry->record_id }}</td>
                <td>{{ \Illuminate\Support\Str::limit($entry->old_values, 80) }}</td>
                <td>{{ \Illuminate\Support\Str::limit($entry->new_values, 80) }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
    <div class="footer">Forward in Faith Ministries International — Confidential</div>
</body>
</html>
