import React, { useState } from 'react';
import { AlertTriangle, WifiOff, Bell, Check } from 'lucide-react';
import Button from '../../components/ui/Button';
import './Alerts.css';

export default function Alerts() {
    const [alerts, setAlerts] = useState([
        { id: 1, type: 'Missed Dose', severity: 'high', message: 'Morning dose (Aspirin) was not taken.', time: 'Today, 09:00 AM', icon: AlertTriangle },
        { id: 2, type: 'Device Offline', severity: 'medium', message: 'Dispenser disconnected from WiFi.', time: 'Yesterday, 04:30 PM', icon: WifiOff },
        { id: 3, type: 'Refill Reminder', severity: 'low', message: 'Slot 2 (Vitamin D) is running low.', time: 'Jan 12, 10:00 AM', icon: Bell },
    ]);

    const dismissAlert = (id) => {
        setAlerts(alerts.filter(a => a.id !== id));
    };

    return (
        <div>
            <div className="u-flex u-justify-between u-items-center u-mb-4">
                <div>
                    <h1 className="u-text-2xl u-font-bold u-text-primary">Alerts & Notifications</h1>
                    <p className="u-text-gray">Stay updated with critical events</p>
                </div>
                <Button variant="outline">Clear All</Button>
            </div>

            <div className="alerts-list">
                {alerts.length === 0 ? (
                    <div className="u-text-center u-p-6 u-text-gray bg-white rounded-lg border border-gray-200">
                        <Check size={48} className="u-text-green u-mx-auto u-mb-2" />
                        <p>All caught up! No new alerts.</p>
                    </div>
                ) : (
                    alerts.map(alert => {
                        const Icon = alert.icon;
                        return (
                            <div key={alert.id} className={`alert-item severity-${alert.severity}`}>
                                <div className="alert-icon">
                                    <Icon size={20} />
                                </div>
                                <div className="alert-content">
                                    <div className="u-flex u-justify-between u-items-start">
                                        <h3 className="alert-title">{alert.type}</h3>
                                        <span className="alert-time">{alert.time}</span>
                                    </div>
                                    <p className="alert-message">{alert.message}</p>
                                    <Button variant="outline" size="sm" onClick={() => dismissAlert(alert.id)}>
                                        Dismiss
                                    </Button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
