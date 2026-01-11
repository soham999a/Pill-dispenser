import React, { useState } from 'react';
import { Settings, Battery, Signal, Eye, Edit2 } from 'lucide-react';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import './Device.css';

export default function DeviceDetails() {
    // Mock data
    const [device] = useState({
        name: 'Living Room Dispenser',
        battery: 85,
        signal: 'Strong',
        sensors: {
            ir: true, // true = pill detected
            lid: 'Closed'
        },
        slots: [
            { id: 1, medicine: 'Aspirin', dosage: '10mg', remaining: 15 },
            { id: 2, medicine: 'Vitamin D', dosage: '1000IU', remaining: 28 }
        ]
    });

    return (
        <div>
            <div className="u-flex u-justify-between u-items-center u-mb-4">
                <div>
                    <h1 className="u-text-2xl u-font-bold u-text-primary">Device Details</h1>
                    <p className="u-text-gray">Manage your dispenser configuration</p>
                </div>
                <Button variant="outline" size="sm">
                    <Settings size={16} /> Configure
                </Button>
            </div>

            <div className="device-grid">
                <Card>
                    <CardHeader title="General Info" />

                    <div className="u-flex u-flex-col u-gap-4">
                        <div className="u-flex u-justify-between u-items-center">
                            <span className="u-text-gray">Device Name</span>
                            <span className="u-font-medium">{device.name}</span>
                        </div>

                        <div className="u-flex u-justify-between u-items-center">
                            <span className="u-text-gray">Connectivity</span>
                            <div className="u-flex u-items-center u-gap-2">
                                <Signal size={16} className="u-text-green" />
                                <span>{device.signal}</span>
                            </div>
                        </div>

                        <div className="u-flex u-justify-between u-items-center">
                            <span className="u-text-gray">Battery Level</span>
                            <div className="u-flex u-items-center u-gap-2">
                                <Battery size={16} className="u-text-green" />
                                <span>{device.battery}%</span>
                            </div>
                        </div>
                    </div>

                    <div className="u-mt-6">
                        <h4 className="u-font-medium u-mb-2">Sensor Status</h4>
                        <div className="sensor-row">
                            <span className="u-text-sm u-text-gray">IR Sensor (Pill Detection)</span>
                            <Badge variant={device.sensors.ir ? 'success' : 'warning'}>
                                {device.sensors.ir ? 'Detected' : 'Empty'}
                            </Badge>
                        </div>
                        <div className="sensor-row">
                            <span className="u-text-sm u-text-gray">Lid Status</span>
                            <Badge variant="neutral">{device.sensors.lid}</Badge>
                        </div>
                    </div>
                </Card>

                <Card>
                    <CardHeader title="Medicine Slots" />

                    {device.slots.map(slot => (
                        <div key={slot.id} className="slot-card">
                            <div className="slot-header">
                                <Badge variant="info">Slot {slot.id}</Badge>
                                <Button variant="outline" size="sm" className="u-p-1">
                                    <Edit2 size={12} />
                                </Button>
                            </div>

                            <div className="u-mb-2">
                                <span className="u-block u-text-lg u-font-bold">{slot.medicine}</span>
                                <span className="u-text-sm u-text-gray">{slot.dosage}</span>
                            </div>

                            <div className="u-mt-2 u-flex u-justify-between u-text-sm">
                                <span className="u-text-gray">Est. Remaining:</span>
                                <span className="u-font-medium">{slot.remaining} pills</span>
                            </div>
                        </div>
                    ))}

                    <Button variant="primary" fullWidth className="u-mt-2">
                        Refill Slots
                    </Button>
                </Card>
            </div>
        </div>
    );
}
