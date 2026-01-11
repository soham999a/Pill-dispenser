import React from 'react';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import './History.css';

export default function History() {
    const logs = [
        { id: 1, date: 'Jan 14, 2026', time: '08:00 AM', medicine: 'Aspirin', slot: 1, status: 'Success', trigger: 'Scheduled' },
        { id: 2, date: 'Jan 13, 2026', time: '08:00 PM', medicine: 'Aspirin', slot: 1, status: 'Success', trigger: 'Scheduled' },
        { id: 3, date: 'Jan 13, 2026', time: '01:00 PM', medicine: 'Vitamin D', slot: 2, status: 'Success', trigger: 'Manual (Web)' },
        { id: 4, date: 'Jan 13, 2026', time: '08:00 AM', medicine: 'Aspirin', slot: 1, status: 'Failed', trigger: 'Scheduled' },
    ];

    return (
        <div>
            <div className="u-flex u-justify-between u-items-center u-mb-4">
                <div>
                    <h1 className="u-text-2xl u-font-bold u-text-primary">Dispense History</h1>
                    <p className="u-text-gray">Log of all medicine dispensing events</p>
                </div>
                <Button variant="outline">Export Logs</Button>
            </div>

            <div className="history-container">
                <table className="history-table">
                    <thead>
                        <tr>
                            <th>Date & Time</th>
                            <th>Medicine</th>
                            <th>Slot</th>
                            <th>Triggered By</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.map(log => (
                            <tr key={log.id}>
                                <td>
                                    <div className="u-font-medium">{log.date}</div>
                                    <div className="u-text-sm u-text-gray">{log.time}</div>
                                </td>
                                <td>{log.medicine}</td>
                                <td>
                                    <Badge variant="neutral">Slot {log.slot}</Badge>
                                </td>
                                <td>{log.trigger}</td>
                                <td>
                                    <div className="history-status">
                                        {log.status === 'Success' && <CheckCircle size={16} className="u-text-green" />}
                                        {log.status === 'Failed' && <XCircle size={16} className="u-text-red" />}
                                        <span className={log.status === 'Success' ? 'u-text-green' : 'u-text-red'}>
                                            {log.status}
                                        </span>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
