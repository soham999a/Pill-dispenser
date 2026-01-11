import React, { useState } from 'react';
import { Plus, Trash2, Clock, Calendar as CalendarIcon } from 'lucide-react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import './Schedule.css';

export default function Schedule() {
    const [schedules, setSchedules] = useState([
        { id: 1, time: '08:00', slot: 1, medicine: 'Aspirin', frequency: 'Daily', active: true },
        { id: 2, time: '13:00', slot: 2, medicine: 'Vitamin D', frequency: 'Daily', active: true },
        { id: 3, time: '20:00', slot: 1, medicine: 'Aspirin', frequency: 'Daily', active: false },
    ]);

    const toggleSchedule = (id) => {
        setSchedules(schedules.map(sch =>
            sch.id === id ? { ...sch, active: !sch.active } : sch
        ));
    };

    return (
        <div>
            <div className="u-flex u-justify-between u-items-center u-mb-4">
                <div>
                    <h1 className="u-text-2xl u-font-bold u-text-primary">Schedule</h1>
                    <p className="u-text-gray">Manage timing for medicine dispensing</p>
                </div>
                <Button variant="primary">
                    <Plus size={18} /> Add Schedule
                </Button>
            </div>

            <div className="schedule-list">
                {schedules.map(schedule => (
                    <div key={schedule.id} className="schedule-item">
                        <div className="u-flex u-items-center u-gap-6">
                            <div className="time-display">{schedule.time}</div>

                            <div className="schedule-details">
                                <div className="u-flex u-items-center u-gap-2">
                                    <span className="u-font-bold">{schedule.medicine}</span>
                                    <Badge variant="info">Slot {schedule.slot}</Badge>
                                </div>
                                <div className="schedule-meta">
                                    <div className="u-flex u-items-center u-gap-1">
                                        <CalendarIcon size={14} />
                                        <span>{schedule.frequency}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="u-flex u-items-center u-gap-6">
                            <label className="toggle-switch">
                                <input
                                    type="checkbox"
                                    checked={schedule.active}
                                    onChange={() => toggleSchedule(schedule.id)}
                                />
                                <span className="slider"></span>
                            </label>

                            <Button variant="outline" size="sm" className="u-text-red">
                                <Trash2 size={16} />
                            </Button>
                        </div>
                    </div>
                ))}
            </div>

            {schedules.length === 0 && (
                <div className="u-text-center u-p-4 u-text-gray">
                    No schedules set. Click "Add Schedule" to begin.
                </div>
            )}
        </div>
    );
}
