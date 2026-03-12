<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Members Report</title>
    <style>
        @page { margin: 15mm; }
        body { font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 10px; color: #1e293b; }
        .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #4f46e5; padding-bottom: 10px; }
        .header h1 { font-size: 18px; margin: 0 0 4px; color: #4f46e5; }
        .header p { font-size: 11px; margin: 0; color: #64748b; }
        .filters { margin-bottom: 12px; font-size: 9px; color: #64748b; }
        .filters span { font-weight: bold; color: #334155; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th { background: #f1f5f9; text-align: left; padding: 6px 8px; font-size: 9px; text-transform: uppercase;
             letter-spacing: 0.5px; color: #475569; border-bottom: 2px solid #e2e8f0; }
        td { padding: 5px 8px; border-bottom: 1px solid #f1f5f9; font-size: 9px; }
        tr:nth-child(even) td { background: #f8fafc; }
        .footer { margin-top: 15px; text-align: center; font-size: 8px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 6px; }
        .badge { display: inline-block; padding: 1px 6px; border-radius: 8px; font-size: 8px; font-weight: 600; }
        .badge-active { background: #dcfce7; color: #166534; }
        .badge-inactive { background: #f1f5f9; color: #475569; }
        .total-row { font-weight: bold; background: #f1f5f9; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Forward in Faith — Members Report</h1>
        <p>Generated: {{ $generated_at }}</p>
    </div>

    @if(!empty($filters))
    <div class="filters">
        Applied Filters:
        @foreach($filters as $key => $value)
            @if($value)
                <span>{{ ucfirst(str_replace('_', ' ', $key)) }}:</span> {{ $value }} &nbsp;|&nbsp;
            @endif
        @endforeach
    </div>
    @endif

    <table>
        <thead>
            <tr>
                <th>Name</th>
                <th>Surname</th>
                <th>Email</th>
                <th>Cell</th>
                <th>Join Date</th>
                <th>Type</th>
                <th>Status</th>
                <th>Church Title</th>
                <th>Assembly</th>
            </tr>
        </thead>
        <tbody>
            @foreach($members as $member)
            <tr>
                <td>{{ $member->name }}</td>
                <td>{{ $member->surname }}</td>
                <td>{{ $member->email }}</td>
                <td>{{ $member->cell }}</td>
                <td>{{ $member->join_date }}</td>
                <td>{{ $member->membership_type }}</td>
                <td>
                    <span class="badge {{ $member->status_level === 'Active' ? 'badge-active' : 'badge-inactive' }}">
                        {{ $member->status_level }}
                    </span>
                </td>
                <td>{{ $member->church_title }}</td>
                <td>{{ $member->assembly }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="total-row" style="padding: 6px 8px; margin-top: 2px; font-size: 10px;">
        Total Members: {{ $members->count() }}
    </div>

    <div class="footer">
        Forward in Faith Ministries International — Confidential Report
    </div>
</body>
</html>
